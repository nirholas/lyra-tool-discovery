'use client'

// Replaces the root layout when it fails, so it renders its own <html> and
// uses inline styles (globals.css may not have loaded).
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#000', color: '#fafafa', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ textAlign: 'center', padding: 24 }}>
          <h1 style={{ fontSize: 28, marginBottom: 12 }}>Something went wrong</h1>
          <p style={{ color: '#a3a3a3', marginBottom: 24 }}>llm.energy hit an unexpected error.</p>
          <button
            type="button"
            onClick={reset}
            style={{ padding: '10px 20px', borderRadius: 8, border: 0, background: '#fafafa', color: '#000', fontWeight: 600, cursor: 'pointer' }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  )
}
