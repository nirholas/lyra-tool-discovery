// @vitest-environment node
import { NextRequest } from 'next/server'
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { attachmentDisposition, parseExportFormat, requireAdmin } from '@/lib/api-guard'
import { getRateLimiter } from '@/lib/rate-limiter'

const INTERNAL_TARGETS = [
  'http://127.0.0.1',
  'localhost:3001',
  'http://169.254.169.254/latest/meta-data',
  'http://[::1]',
  'http://10.0.0.1',
  'http://metadata.google.internal',
]

function get(path: string, headers: Record<string, string> = {}) {
  return new NextRequest(`http://test.local${path}`, { headers: { 'x-forwarded-for': '203.0.113.9', ...headers } })
}

function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`http://test.local${path}`, {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.9', ...headers },
  })
}

// Loading the route modules (and Next's server runtime) the first time is slow
// on a cold cache; do it once up front instead of inside the first test.
beforeAll(async () => {
  await Promise.all([
    import('@/app/api/split/route'),
    import('@/app/api/discover/route'),
    import('@/app/api/download/route'),
    import('@/app/api/validate/route'),
    import('@/app/api/extract/route'),
    import('@/app/api/batch/route'),
    import('@/app/api/sites/suggest/route'),
    import('@/app/api/cache/route'),
  ])
}, 60_000)

// Every request in this file is refused before any network access: the
// targets are internal, so the routes answer from input validation alone.
beforeEach(() => {
  getRateLimiter().clear()
})

afterEach(() => {
  delete process.env.ADMIN_KEY
})

describe('API routes refuse internal targets', () => {
  it.each(INTERNAL_TARGETS)('GET /api/split?url=%s', async (target) => {
    const { GET } = await import('@/app/api/split/route')
    const res = await GET(get(`/api/split?url=${encodeURIComponent(target)}`))
    expect(res.status).toBe(400)
  })

  it.each(INTERNAL_TARGETS)('GET /api/discover?url=%s', async (target) => {
    const { GET } = await import('@/app/api/discover/route')
    const res = await GET(get(`/api/discover?url=${encodeURIComponent(target)}`))
    expect(res.status).toBe(400)
  })

  it.each(INTERNAL_TARGETS)('GET /api/download?url=%s', async (target) => {
    const { GET } = await import('@/app/api/download/route')
    const res = await GET(get(`/api/download?url=${encodeURIComponent(target)}`))
    expect(res.status).toBe(400)
  })

  it.each(INTERNAL_TARGETS)('GET /api/validate?url=%s', async (target) => {
    const { GET } = await import('@/app/api/validate/route')
    const res = await GET(get(`/api/validate?url=${encodeURIComponent(target)}`))
    expect(res.status).toBe(400)
  })

  it.each(INTERNAL_TARGETS)('POST /api/extract {url: %s}', async (target) => {
    const { POST } = await import('@/app/api/extract/route')
    const res = await POST(post('/api/extract', { url: target }))
    expect(res.status).toBe(400)
  })

  it.each(INTERNAL_TARGETS)('POST /api/download {url: %s}', async (target) => {
    const { POST } = await import('@/app/api/download/route')
    const res = await POST(post('/api/download', { url: target }))
    expect(res.status).toBe(400)
  })

  it('POST /api/batch reports internal targets as invalid', async () => {
    const { POST } = await import('@/app/api/batch/route')
    const res = await POST(post('/api/batch', { urls: INTERNAL_TARGETS.slice(0, 5) }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.invalidUrls).toHaveLength(5)
  })

  it('POST /api/sites/suggest refuses internal targets', async () => {
    const { POST } = await import('@/app/api/sites/suggest/route')
    const res = await POST(post('/api/sites/suggest', { url: 'http://169.254.169.254', name: 'meta' }))
    expect(res.status).toBe(400)
  })
})

describe('input validation', () => {
  it('rejects unknown download formats', async () => {
    const { GET } = await import('@/app/api/download/route')
    const res = await GET(get('/api/download?url=example.com&format=exe'))
    expect(res.status).toBe(400)
  })

  it.each(['/api/split', '/api/discover', '/api/download', '/api/validate'])('%s requires a url', async (path) => {
    const mod = await import(`@/app${path}/route`)
    const res = await mod.GET(get(path))
    expect(res.status).toBe(400)
  })
})

describe('rate limiting', () => {
  it('returns 429 after 30 requests a minute from one client', async () => {
    const { GET } = await import('@/app/api/split/route')
    const statuses: number[] = []
    for (let i = 0; i < 31; i++) {
      statuses.push((await GET(get('/api/split?url=localhost'))).status)
    }
    expect(statuses.slice(0, 30).every((s) => s === 400)).toBe(true)
    expect(statuses[30]).toBe(429)
  })

  it('counts clients separately', async () => {
    const { GET } = await import('@/app/api/split/route')
    for (let i = 0; i < 30; i++) await GET(get('/api/split?url=localhost'))
    const other = await GET(get('/api/split?url=localhost', { 'x-forwarded-for': '198.51.100.7' }))
    expect(other.status).toBe(400)
  })
})

describe('admin endpoints', () => {
  it('are disabled when ADMIN_KEY is unset, with no default key', async () => {
    const { DELETE } = await import('@/app/api/cache/route')
    const res = await DELETE(new NextRequest('http://test.local/api/cache', { method: 'DELETE', headers: { 'x-admin-key': 'llms-forge-admin' } }))
    expect(res.status).toBe(503)
  })

  it('require the configured key', async () => {
    process.env.ADMIN_KEY = 'a'.repeat(32)
    const { DELETE } = await import('@/app/api/cache/route')
    const wrong = await DELETE(new NextRequest('http://test.local/api/cache', { method: 'DELETE', headers: { 'x-admin-key': 'b'.repeat(32) } }))
    expect(wrong.status).toBe(401)
    const right = await DELETE(new NextRequest('http://test.local/api/cache', { method: 'DELETE', headers: { 'x-admin-key': 'a'.repeat(32) } }))
    expect(right.status).toBe(200)
  })

  it('protect the suggestion list', async () => {
    const { GET } = await import('@/app/api/sites/suggest/route')
    expect((await GET(get('/api/sites/suggest'))).status).toBe(503)
    process.env.ADMIN_KEY = 'k'.repeat(20)
    expect((await GET(get('/api/sites/suggest'))).status).toBe(401)
    expect((await GET(get('/api/sites/suggest', { 'x-admin-key': 'k'.repeat(20) }))).status).toBe(200)
  })

  it('reject keys shorter than 16 characters', () => {
    process.env.ADMIN_KEY = 'short'
    const res = requireAdmin(new Request('http://x', { headers: { 'x-admin-key': 'short' } }))
    expect(res?.status).toBe(503)
  })
})

describe('download helpers', () => {
  it('parses only supported export formats', () => {
    expect(parseExportFormat('markdown')).toBe('markdown')
    expect(parseExportFormat('yaml')).toBe('yaml')
    expect(parseExportFormat('json')).toBe('json')
    expect(parseExportFormat('exe')).toBeNull()
    expect(parseExportFormat(undefined)).toBeNull()
  })

  it.each([
    ['docs.md', 'attachment; filename="docs.md"; filename*=UTF-8\'\'docs.md'],
    ['a"b.md', 'attachment; filename="a-b.md"; filename*=UTF-8\'\'a-b.md'],
    ['../../etc/passwd', 'attachment; filename="etc-passwd"; filename*=UTF-8\'\'etc-passwd'],
    ['x\r\nSet-Cookie: a=b', 'attachment; filename="x-Set-Cookie- a=b"; filename*=UTF-8\'\'x-Set-Cookie-%20a%3Db'],
    ['文档.md', 'attachment; filename="__.md"; filename*=UTF-8\'\'%E6%96%87%E6%A1%A3.md'],
    ['', 'attachment; filename="docs.md"; filename*=UTF-8\'\'docs.md'],
  ])('builds a safe Content-Disposition for %j', (name, expected) => {
    const value = attachmentDisposition(name)
    expect(value).toBe(expected)
    expect(() => new Headers({ 'content-disposition': value })).not.toThrow()
  })
})
