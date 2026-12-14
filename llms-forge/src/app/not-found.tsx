import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
}

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        <p className="font-mono text-sm text-neutral-500 mb-4">404</p>
        <h1 className="text-3xl font-bold text-white mb-3">Page not found</h1>
        <p className="text-neutral-400 mb-8">
          The page you are looking for does not exist or has moved.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-lg bg-white text-black font-medium hover:bg-neutral-200 transition-colors focus:outline-none focus:ring-2 focus:ring-white/40"
          >
            Back to home
          </Link>
          <Link
            href="/directory"
            className="px-5 py-2.5 rounded-lg border border-neutral-700 text-neutral-300 hover:text-white hover:border-neutral-500 transition-colors focus:outline-none focus:ring-2 focus:ring-white/20"
          >
            Browse the directory
          </Link>
        </div>
      </div>
    </main>
  )
}
