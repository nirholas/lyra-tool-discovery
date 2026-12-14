import { createHash, timingSafeEqual } from 'node:crypto'
import { getRateLimiter, getClientIp, createRateLimitResponse } from '@/lib/rate-limiter'

/**
 * Counts the request against the caller's rate limit.
 * Returns a 429 response to send back, or null when the request may proceed.
 */
export function checkRateLimit(request: Request): Response | null {
  const rateLimiter = getRateLimiter()
  const result = rateLimiter.checkAndRecord(getClientIp(request))
  return result.allowed ? null : createRateLimitResponse(result, rateLimiter)
}

const EXPORT_FORMATS = ['markdown', 'json', 'yaml'] as const
export type SafeExportFormat = (typeof EXPORT_FORMATS)[number]

/** Returns the format if it is a supported export format, otherwise null. */
export function parseExportFormat(value: unknown): SafeExportFormat | null {
  return typeof value === 'string' && (EXPORT_FORMATS as readonly string[]).includes(value)
    ? (value as SafeExportFormat)
    : null
}

/**
 * Builds a Content-Disposition header value for a download.
 * Strips path separators, quotes and control characters, and adds an RFC 5987
 * filename* so non-ASCII names survive (header values must be Latin-1).
 */
export function attachmentDisposition(filename: string, fallback = 'docs.md'): string {
  const cleaned = filename
    .replace(/[\u0000-\u001f\u007f"\\/:*?<>|]+/g, '-')
    .replace(/^[.\s-]+/, '')
    .trim()
    .slice(0, 120)
  const name = cleaned || fallback
  const ascii = name.replace(/[^\x20-\x7e]/g, '_')
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`
}

/**
 * Guards admin-only endpoints with the x-admin-key header.
 * Admin endpoints are disabled unless ADMIN_KEY is set (at least 16 characters);
 * there is no default key. Returns an error response, or null when authorized.
 */
export function requireAdmin(request: Request): Response | null {
  const expected = process.env.ADMIN_KEY
  if (!expected || expected.length < 16) {
    return Response.json({ error: 'Admin endpoints are disabled. Set ADMIN_KEY (16+ characters) to enable them.' }, { status: 503 })
  }
  const provided = request.headers.get('x-admin-key') ?? ''
  const digest = (value: string) => createHash('sha256').update(value).digest()
  if (!timingSafeEqual(digest(provided), digest(expected))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  return null
}
