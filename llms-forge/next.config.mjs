const isDev = process.env.NODE_ENV !== 'production'

// Next.js inlines its bootstrap scripts, so script-src needs 'unsafe-inline'
// (a nonce would force every page to render dynamically). Dev mode also needs
// 'unsafe-eval' for React Refresh.
const appCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:", // site favicons in the directory
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? ' ws:' : ''}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ')

// The bundled MkDocs Material site loads Google Fonts and inline scripts.
const docsCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join('; ')

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }]),
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // safe-fetch uses undici's Agent for connect-time address checks; load it
  // from node_modules instead of bundling it.
  serverExternalPackages: ['undici'],
  // The MkDocs site in public/docs is built with use_directory_urls: false,
  // because Next.js does not serve index.html for directory URLs.
  async redirects() {
    return [
      { source: '/docs', destination: '/docs/index.html', permanent: false },
      // Older directory-style links: /docs/overview -> /docs/overview.html
      { source: '/docs/:slug((?!.*\\.)(?!index$).+)', destination: '/docs/:slug.html', permanent: true },
    ]
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/((?!docs(?:/|$)).*)', headers: [{ key: 'Content-Security-Policy', value: appCsp }] },
      { source: '/docs/:path*', headers: [{ key: 'Content-Security-Policy', value: docsCsp }] },
      { source: '/docs', headers: [{ key: 'Content-Security-Policy', value: docsCsp }] },
    ]
  },
}

export default nextConfig
