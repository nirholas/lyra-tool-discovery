import { ImageResponse } from 'next/og'
import { SITE_NAME } from '@/lib/site'

export const alt = `${SITE_NAME}: extract documentation for AI agents`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Rendered once at build time.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: '#000',
          backgroundImage: 'radial-gradient(circle at 85% 15%, #262626 0%, #000 55%)',
          color: '#fafafa',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <svg width="64" height="64" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="14" fill="#fafafa" />
            <path d="M36 8 14 36h16l-4 20 22-28H32z" fill="#000" />
          </svg>
          <div style={{ fontSize: 40, fontWeight: 700 }}>{SITE_NAME}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
            Documentation, ready for AI agents
          </div>
          <div style={{ fontSize: 32, color: '#a3a3a3' }}>
            Turn any site&apos;s llms.txt into clean markdown for Claude, ChatGPT and MCP.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 24, color: '#737373' }}>
          <span>llms.txt</span>
          <span>·</span>
          <span>llms-full.txt</span>
          <span>·</span>
          <span>markdown · JSON · YAML</span>
        </div>
      </div>
    ),
    size
  )
}
