/**
 * Outbound HTTP for user-supplied URLs.
 *
 * Every API route fetches URLs that visitors type in, so a plain fetch() would
 * let anyone make this server request internal addresses (localhost, private
 * networks, cloud metadata at 169.254.169.254). safeFetch blocks that:
 *
 * - Only http(s) on standard ports; no credentials in the URL.
 * - Literal IP hosts are checked before connecting.
 * - Host names are checked at connect time, inside the socket's DNS lookup,
 *   so the address that is checked is the address that is used (no DNS
 *   rebinding window between a check and the request).
 * - Redirects are followed by hand, and every hop is checked again.
 * - Each request has a timeout, and response bodies have a size cap.
 *
 * Self-hosters who need to reach an intranet can set
 * LLMS_FORGE_ALLOW_PRIVATE_NETWORK=true.
 */
import { lookup as dnsLookup, type LookupAddress, type LookupOptions } from 'node:dns'
import { BlockList, isIP } from 'node:net'
import { Agent, fetch as undiciFetch } from 'undici'

export const USER_AGENT = 'llms-forge/1.0 (+https://llm.energy; documentation extractor)'

const DEFAULT_TIMEOUT_MS = 15_000
// llms-full.txt files can be huge (tens of MB); bigger ones fall back to llms.txt.
const configuredMaxMb = Number(process.env.LLMS_FORGE_MAX_FETCH_MB)
const DEFAULT_MAX_BYTES = (Number.isFinite(configuredMaxMb) && configuredMaxMb > 0 ? configuredMaxMb : 10) * 1024 * 1024
const MAX_REDIRECTS = 5
const ALLOWED_PORTS = new Set(['', '80', '443', '8080', '8443'])
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308])
const NULL_BODY_STATUSES = new Set([101, 204, 205, 304])

/** The URL or an address it resolves to is not allowed. */
export class UnsafeUrlError extends Error {
  readonly code = 'UNSAFE_URL'
  constructor(message: string) {
    super(message)
    this.name = 'UnsafeUrlError'
  }
}

/** The response body is larger than the allowed maximum. */
export class ResponseTooLargeError extends Error {
  readonly code = 'RESPONSE_TOO_LARGE'
  constructor(readonly maxBytes: number) {
    super(`Response is larger than ${Math.round(maxBytes / 1024 / 1024)} MB`)
    this.name = 'ResponseTooLargeError'
  }
}

// Special-purpose ranges (RFC 6890 and the IANA registries). Anything here is
// not a public internet host.
const blocked = new BlockList()
for (const [net, prefix] of [
  ['0.0.0.0', 8], // "this" network
  ['10.0.0.0', 8], // private
  ['100.64.0.0', 10], // carrier-grade NAT
  ['127.0.0.0', 8], // loopback
  ['169.254.0.0', 16], // link-local, cloud metadata
  ['172.16.0.0', 12], // private
  ['192.0.0.0', 24], // IETF protocol assignments
  ['192.0.2.0', 24], // TEST-NET-1
  ['192.88.99.0', 24], // 6to4 relay anycast
  ['192.168.0.0', 16], // private
  ['198.18.0.0', 15], // benchmarking
  ['198.51.100.0', 24], // TEST-NET-2
  ['203.0.113.0', 24], // TEST-NET-3
  ['224.0.0.0', 4], // multicast
  ['240.0.0.0', 4], // reserved, broadcast
] as const) {
  blocked.addSubnet(net, prefix, 'ipv4')
}
for (const [net, prefix] of [
  ['::', 128], // unspecified
  ['::1', 128], // loopback
  ['64:ff9b:1::', 48], // local-use NAT64
  ['100::', 64], // discard
  ['2001::', 23], // IETF protocol assignments (Teredo, ORCHID, ...)
  ['2001:db8::', 32], // documentation
  ['2002::', 16], // 6to4 (embeds arbitrary IPv4)
  ['fc00::', 7], // unique local
  ['fe80::', 10], // link-local
  ['fec0::', 10], // site-local (deprecated)
  ['ff00::', 8], // multicast
] as const) {
  blocked.addSubnet(net, prefix, 'ipv6')
}

/** Returns the IPv4 address embedded in an IPv4-mapped/compatible or NAT64 IPv6 address. */
function embeddedIpv4(ip: string): string | null {
  const lower = ip.toLowerCase()
  const dotted = lower.match(/^(?:::ffff:|::|64:ff9b::)(\d+\.\d+\.\d+\.\d+)$/)
  if (dotted) return dotted[1]
  const hex = lower.match(/^(?:::ffff:|64:ff9b::)([0-9a-f]{1,4}):([0-9a-f]{1,4})$/)
  if (hex) {
    const hi = parseInt(hex[1], 16)
    const lo = parseInt(hex[2], 16)
    return `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`
  }
  return null
}

/** True if the address is a routable public unicast address. */
export function isPublicAddress(ip: string): boolean {
  const family = isIP(ip)
  if (family === 4) return !blocked.check(ip, 'ipv4')
  if (family === 6) {
    const v4 = embeddedIpv4(ip)
    if (v4) return isPublicAddress(v4)
    if (ip.toLowerCase().startsWith('::ffff:')) return false
    return !blocked.check(ip, 'ipv6')
  }
  return false
}

function privateNetworkAllowed(): boolean {
  return process.env.LLMS_FORGE_ALLOW_PRIVATE_NETWORK === 'true'
}

/**
 * Checks the parts of a URL that can be checked without DNS.
 * Throws UnsafeUrlError; returns the parsed URL.
 */
export function assertSafeUrl(input: string | URL): URL {
  let url: URL
  try {
    url = new URL(input)
  } catch {
    throw new UnsafeUrlError('Invalid URL')
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new UnsafeUrlError('Only http and https URLs are supported')
  }
  if (url.username || url.password) {
    throw new UnsafeUrlError('URLs with credentials are not supported')
  }
  // Intranet mode trusts the operator's network, ports included.
  if (privateNetworkAllowed()) return url
  if (!ALLOWED_PORTS.has(url.port)) {
    throw new UnsafeUrlError(`Port ${url.port} is not allowed`)
  }

  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (isIP(host)) {
    if (!isPublicAddress(host)) throw new UnsafeUrlError('Private and reserved addresses are not allowed')
  } else {
    const name = host.toLowerCase().replace(/\.$/, '')
    if (name === 'localhost' || name.endsWith('.localhost') || name.endsWith('.internal') || name.endsWith('.local') || !name.includes('.')) {
      throw new UnsafeUrlError('Internal host names are not allowed')
    }
  }
  return url
}

type LookupCallback = (err: NodeJS.ErrnoException | null, address: string | LookupAddress[], family?: number) => void

/** dns.lookup replacement used by the socket: drops non-public addresses. */
export function guardedLookup(hostname: string, options: LookupOptions, callback: LookupCallback): void {
  dnsLookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err, [])
    const usable = privateNetworkAllowed() ? addresses : addresses.filter((a) => isPublicAddress(a.address))
    if (usable.length === 0) {
      return callback(new UnsafeUrlError(`${hostname} resolves to a private or reserved address`), [])
    }
    if (options.all) return callback(null, usable)
    callback(null, usable[0].address, usable[0].family)
  })
}

let dispatcher: Agent | null = null
function getDispatcher(): Agent {
  dispatcher ??= new Agent({
    connect: { lookup: guardedLookup as never },
    connections: 64,
    headersTimeout: DEFAULT_TIMEOUT_MS,
    bodyTimeout: DEFAULT_TIMEOUT_MS,
  })
  return dispatcher
}

function capBody(body: ReadableStream<Uint8Array>, maxBytes: number): ReadableStream<Uint8Array> {
  let received = 0
  return body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        received += chunk.byteLength
        if (received > maxBytes) {
          controller.error(new ResponseTooLargeError(maxBytes))
          return
        }
        controller.enqueue(chunk)
      },
    })
  )
}

export interface SafeFetchInit {
  method?: 'GET' | 'HEAD'
  headers?: Record<string, string>
  signal?: AbortSignal
  /** Whole-request timeout including redirects. Default 15 s. */
  timeoutMs?: number
  /** Maximum response body size. Default 10 MiB (LLMS_FORGE_MAX_FETCH_MB). */
  maxBytes?: number
}

/**
 * fetch() for URLs that come from users. Returns a standard Response whose
 * `url` getter is not set; use `finalUrl` on the result for the URL after
 * redirects. Rejects with UnsafeUrlError, ResponseTooLargeError (on read),
 * or the usual network/abort errors.
 */
export async function safeFetch(input: string | URL, init: SafeFetchInit = {}): Promise<Response & { finalUrl: string }> {
  const { method = 'GET', headers = {}, timeoutMs = DEFAULT_TIMEOUT_MS, maxBytes = DEFAULT_MAX_BYTES } = init
  const timeout = AbortSignal.timeout(timeoutMs)
  const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout

  let url = assertSafeUrl(input)
  for (let hop = 0; ; hop++) {
    const response = await undiciFetch(url, {
      method,
      headers: { 'User-Agent': USER_AGENT, ...headers },
      redirect: 'manual',
      signal,
      dispatcher: getDispatcher(),
    }).catch((err: unknown) => {
      // undici wraps connect errors in TypeError('fetch failed', { cause })
      const cause = err instanceof Error ? err.cause : undefined
      throw cause instanceof UnsafeUrlError ? cause : err
    })

    if (REDIRECT_STATUSES.has(response.status)) {
      const location = response.headers.get('location')
      await response.body?.cancel()
      if (!location) throw new Error(`Redirect without a Location header from ${url.host}`)
      if (hop >= MAX_REDIRECTS) throw new Error(`Too many redirects (more than ${MAX_REDIRECTS})`)
      url = assertSafeUrl(new URL(location, url))
      continue
    }

    const declared = Number(response.headers.get('content-length'))
    if (Number.isFinite(declared) && declared > maxBytes) {
      await response.body?.cancel()
      throw new ResponseTooLargeError(maxBytes)
    }

    const body = response.body ? capBody(response.body as ReadableStream<Uint8Array>, maxBytes) : null
    const nullBody = method === 'HEAD' || NULL_BODY_STATUSES.has(response.status)
    if (nullBody) await body?.cancel()
    const result = new Response(nullBody ? null : body, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers as unknown as Headers,
    }) as Response & { finalUrl: string }
    Object.defineProperty(result, 'finalUrl', { value: url.toString() })
    return result
  }
}

/**
 * Normalizes what a visitor typed ("example.com", "https://example.com/docs")
 * into a checked absolute URL. Returns an error message instead of throwing.
 */
export function parseTargetUrl(
  raw: unknown
): { url: URL; input: string; error?: undefined } | { url?: undefined; input?: undefined; error: string } {
  if (typeof raw !== 'string' || !raw.trim()) return { error: 'URL is required' }
  let value = raw.trim()
  if (value.length > 2048) return { error: 'URL is too long' }
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`
  try {
    return { url: assertSafeUrl(value), input: value }
  } catch (err) {
    return { error: err instanceof UnsafeUrlError ? err.message : 'Invalid URL format' }
  }
}
