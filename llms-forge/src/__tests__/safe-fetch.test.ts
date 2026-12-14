// @vitest-environment node
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import {
  assertSafeUrl,
  isPublicAddress,
  parseTargetUrl,
  ResponseTooLargeError,
  safeFetch,
  UnsafeUrlError,
} from '@/lib/safe-fetch'

describe('isPublicAddress', () => {
  it.each([
    '8.8.8.8',
    '1.1.1.1',
    '93.184.216.34',
    '2606:4700:4700::1111',
    '2001:4860:4860::8888',
  ])('allows public address %s', (ip) => {
    expect(isPublicAddress(ip)).toBe(true)
  })

  it.each([
    '127.0.0.1',
    '127.1.2.3',
    '10.0.0.1',
    '172.16.0.1',
    '172.31.255.255',
    '192.168.1.1',
    '169.254.169.254', // cloud metadata
    '100.64.0.1',
    '0.0.0.0',
    '224.0.0.1',
    '255.255.255.255',
    '198.18.0.1',
    '::1',
    '::',
    'fe80::1',
    'fd00::1',
    'fc00::1',
    'ff02::1',
    '::ffff:127.0.0.1', // IPv4-mapped loopback
    '::ffff:7f00:1', // same, hex form
    '::ffff:169.254.169.254',
    '64:ff9b::a9fe:a9fe', // NAT64 of 169.254.169.254
    '2002:7f00:1::', // 6to4 embedding 127.0.0.1
    'not-an-ip',
  ])('blocks %s', (ip) => {
    expect(isPublicAddress(ip)).toBe(false)
  })

  it('allows a NAT64 address that embeds a public IPv4', () => {
    expect(isPublicAddress('64:ff9b::808:808')).toBe(true)
  })
})

describe('assertSafeUrl', () => {
  it.each([
    'https://example.com/llms.txt',
    'http://docs.example.com',
    'https://example.com:8443/x',
    'https://8.8.8.8/',
  ])('accepts %s', (url) => {
    expect(assertSafeUrl(url)).toBeInstanceOf(URL)
  })

  it.each([
    ['file:///etc/passwd', /http and https/],
    ['ftp://example.com', /http and https/],
    ['gopher://example.com', /http and https/],
    ['https://user:pass@example.com', /credentials/],
    ['https://example.com:22/', /Port 22/],
    ['http://127.0.0.1/', /Private/],
    ['http://[::1]/', /Private/],
    ['http://169.254.169.254/latest/meta-data/', /Private/],
    ['http://0x7f000001/', /Private/], // hex IPv4, normalized by URL to 127.0.0.1
    ['http://2130706433/', /Private/], // decimal IPv4
    ['http://localhost/', /Internal/],
    ['http://LOCALHOST./', /Internal/],
    ['http://api.localhost/', /Internal/],
    ['http://metadata.google.internal/', /Internal/],
    ['http://printer.local/', /Internal/],
    ['http://intranet/', /Internal/],
    ['not a url', /Invalid URL/],
  ])('rejects %s', (url, message) => {
    expect(() => assertSafeUrl(url)).toThrow(UnsafeUrlError)
    expect(() => assertSafeUrl(url)).toThrow(message)
  })
})

describe('parseTargetUrl', () => {
  it('adds https:// to bare domains and keeps the normalized input', () => {
    const parsed = parseTargetUrl('  docs.example.com/guide ')
    expect(parsed.error).toBeUndefined()
    expect(parsed.input).toBe('https://docs.example.com/guide')
    expect(parsed.url?.hostname).toBe('docs.example.com')
  })

  it.each([
    [undefined, 'URL is required'],
    ['', 'URL is required'],
    [42, 'URL is required'],
    ['localhost', 'Internal host names are not allowed'],
    ['localhost:3000', 'Port 3000 is not allowed'],
    ['http://10.1.2.3', 'Private and reserved addresses are not allowed'],
    [`https://example.com/${'a'.repeat(2100)}`, 'URL is too long'],
  ])('returns an error for %j', (raw, error) => {
    expect(parseTargetUrl(raw).error).toBe(error)
  })
})

describe('safeFetch (strict mode)', () => {
  it('refuses literal private addresses before connecting', async () => {
    await expect(safeFetch('http://127.0.0.1:8080/llms.txt')).rejects.toThrow(UnsafeUrlError)
    await expect(safeFetch('http://[::1]/')).rejects.toThrow(UnsafeUrlError)
  })

  it('refuses host names that resolve to loopback', async () => {
    await expect(safeFetch('http://localhost/llms.txt')).rejects.toThrow(UnsafeUrlError)
  })
})

describe('safeFetch against a local server', () => {
  let server: Server
  let base: string

  beforeAll(async () => {
    server = createServer((req, res) => {
      const url = new URL(req.url ?? '/', 'http://x')
      switch (url.pathname) {
        case '/llms.txt':
          res.setHeader('content-type', 'text/plain')
          res.end(`# Docs\nUA=${req.headers['user-agent']}`)
          return
        case '/redirect':
          res.writeHead(302, { location: '/llms.txt' })
          res.end()
          return
        case '/loop':
          res.writeHead(301, { location: '/loop' })
          res.end()
          return
        case '/to-file':
          res.writeHead(302, { location: 'file:///etc/passwd' })
          res.end()
          return
        case '/to-creds':
          res.writeHead(307, { location: 'https://admin:secret@example.com/' })
          res.end()
          return
        case '/big-declared':
          res.writeHead(200, { 'content-length': String(64 * 1024) })
          res.end('x'.repeat(64 * 1024))
          return
        case '/big-chunked':
          res.writeHead(200, { 'content-type': 'text/plain' })
          for (let i = 0; i < 64; i++) res.write('y'.repeat(1024))
          res.end()
          return
        case '/slow':
          setTimeout(() => res.end('late'), 2_000)
          return
        case '/empty':
          res.writeHead(204)
          res.end()
          return
        default:
          res.writeHead(404)
          res.end('not found')
      }
    })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  })

  afterAll(async () => {
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
  })

  // The test server lives on loopback, so these run in intranet mode. The
  // strict-mode address checks are covered above and in safe-fetch-dns.test.ts.
  const original = process.env.LLMS_FORGE_ALLOW_PRIVATE_NETWORK
  beforeAll(() => {
    process.env.LLMS_FORGE_ALLOW_PRIVATE_NETWORK = 'true'
  })
  afterEach(() => {
    process.env.LLMS_FORGE_ALLOW_PRIVATE_NETWORK = 'true'
  })
  afterAll(() => {
    if (original === undefined) delete process.env.LLMS_FORGE_ALLOW_PRIVATE_NETWORK
    else process.env.LLMS_FORGE_ALLOW_PRIVATE_NETWORK = original
  })

  it('fetches text and sends the llms-forge user agent', async () => {
    const res = await safeFetch(`${base}/llms.txt`)
    expect(res.ok).toBe(true)
    expect(res.headers.get('content-type')).toBe('text/plain')
    const text = await res.text()
    expect(text).toContain('# Docs')
    expect(text).toContain('UA=llms-forge/1.0')
  })

  it('follows redirects and reports the final URL', async () => {
    const res = await safeFetch(`${base}/redirect`)
    expect(res.status).toBe(200)
    expect(res.finalUrl).toBe(`${base}/llms.txt`)
  })

  it('stops redirect loops', async () => {
    await expect(safeFetch(`${base}/loop`)).rejects.toThrow(/Too many redirects/)
  })

  it('checks every redirect hop', async () => {
    await expect(safeFetch(`${base}/to-file`)).rejects.toThrow(UnsafeUrlError)
    await expect(safeFetch(`${base}/to-creds`)).rejects.toThrow(/credentials/)
  })

  it('rejects bodies whose declared length is over the cap', async () => {
    await expect(safeFetch(`${base}/big-declared`, { maxBytes: 1024 })).rejects.toThrow(ResponseTooLargeError)
  })

  it('stops reading streamed bodies once they pass the cap', async () => {
    const res = await safeFetch(`${base}/big-chunked`, { maxBytes: 4096 })
    await expect(res.text()).rejects.toThrow(ResponseTooLargeError)
  })

  it('times out slow servers', async () => {
    await expect(safeFetch(`${base}/slow`, { timeoutMs: 200 })).rejects.toThrow()
  })

  it('honours a caller abort signal', async () => {
    const controller = new AbortController()
    const pending = safeFetch(`${base}/slow`, { signal: controller.signal })
    controller.abort()
    await expect(pending).rejects.toThrow()
  })

  it('handles HEAD requests and no-content responses', async () => {
    const head = await safeFetch(`${base}/llms.txt`, { method: 'HEAD' })
    expect(head.ok).toBe(true)
    expect(await head.text()).toBe('')
    const empty = await safeFetch(`${base}/empty`)
    expect(empty.status).toBe(204)
  })

  it('passes non-2xx responses through', async () => {
    const res = await safeFetch(`${base}/missing`)
    expect(res.status).toBe(404)
    expect(res.ok).toBe(false)
  })
})
