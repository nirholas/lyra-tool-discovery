'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 pt-24 pb-16">
      <div className="max-w-md text-center" role="alert">
        <h1 className="text-3xl font-bold text-white mb-3">Something went wrong</h1>
        <p className="text-muted-foreground mb-2">An unexpected error stopped this page from loading.</p>
        {error.digest && <p className="font-mono text-xs text-white/40">Reference: {error.digest}</p>}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
          <Button onClick={reset}>Try again</Button>
          <Link href="/">
            <Button variant="outline">Back to home</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
