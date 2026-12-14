'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-md text-center" role="alert">
        <h1 className="text-3xl font-bold text-white mb-3">Something went wrong</h1>
        <p className="text-neutral-400 mb-2">An unexpected error stopped this page from loading.</p>
        {error.digest && (
          <p className="font-mono text-xs text-neutral-600 mb-6">Reference: {error.digest}</p>
        )}
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={reset}
            className="px-5 py-2.5 rounded-lg bg-white text-black font-medium hover:bg-neutral-200 transition-colors focus:outline-none focus:ring-2 focus:ring-white/40"
          >
            Try again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-lg border border-neutral-700 text-neutral-300 hover:text-white hover:border-neutral-500 transition-colors focus:outline-none focus:ring-2 focus:ring-white/20"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}
