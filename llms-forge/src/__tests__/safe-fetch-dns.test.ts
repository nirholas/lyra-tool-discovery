// @vitest-environment node
import type { LookupAddress } from 'node:dns'
import { describe, expect, it, vi } from 'vitest'

// Fake resolver: the "rebinding" names resolve to internal addresses.
const records: Record<string, LookupAddress[]> = {
  'rebind.example.com': [{ address: '127.0.0.1', family: 4 }],
  'metadata.example.com': [{ address: '169.254.169.254', family: 4 }],
  'v6-loopback.example.com': [{ address: '::1', family: 6 }],
  'mixed.example.com': [
    { address: '10.0.0.5', family: 4 },
    { address: '93.184.216.34', family: 4 },
  ],
  'public.example.com': [{ address: '93.184.216.34', family: 4 }],
}

vi.mock('node:dns', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:dns')>()
  const lookup = (hostname: string, _options: unknown, callback: (err: Error | null, addresses: LookupAddress[]) => void) => {
    const found = records[hostname]
    if (!found) return callback(Object.assign(new Error(`ENOTFOUND ${hostname}`), { code: 'ENOTFOUND' }), [])
    callback(null, found)
  }
  return { ...actual, default: { ...actual, lookup }, lookup }
})

const { guardedLookup, safeFetch, UnsafeUrlError } = await import('@/lib/safe-fetch')

function resolve(hostname: string, all: boolean) {
  return new Promise<{ err: Error | null; address: unknown; family?: number }>((done) => {
    guardedLookup(hostname, { all }, (err, address, family) => done({ err, address, family }))
  })
}

describe('connect-time DNS guard', () => {
  it.each(['rebind.example.com', 'metadata.example.com', 'v6-loopback.example.com'])(
    'refuses %s, which resolves to an internal address',
    async (host) => {
      const { err } = await resolve(host, true)
      expect(err).toBeInstanceOf(UnsafeUrlError)
    }
  )

  it('drops internal addresses from mixed answers', async () => {
    const { err, address } = await resolve('mixed.example.com', true)
    expect(err).toBeNull()
    expect(address).toEqual([{ address: '93.184.216.34', family: 4 }])
  })

  it('answers single-address lookups', async () => {
    const { err, address, family } = await resolve('public.example.com', false)
    expect(err).toBeNull()
    expect(address).toBe('93.184.216.34')
    expect(family).toBe(4)
  })

  it('passes resolver errors through', async () => {
    const { err } = await resolve('nxdomain.example.com', true)
    expect(err?.message).toMatch(/ENOTFOUND/)
  })

  it('makes safeFetch reject a public-looking name that resolves to loopback', async () => {
    await expect(safeFetch('http://rebind.example.com/llms.txt')).rejects.toThrow(UnsafeUrlError)
    await expect(safeFetch('https://metadata.example.com/latest/meta-data/')).rejects.toThrow(UnsafeUrlError)
  })
})
