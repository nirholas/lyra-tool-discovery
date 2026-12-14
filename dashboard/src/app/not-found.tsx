import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 pt-24 pb-16">
      <div className="max-w-md text-center">
        <p className="font-mono text-sm text-muted-foreground mb-4">404</p>
        <h1 className="text-3xl font-bold text-white mb-3">Page not found</h1>
        <p className="text-muted-foreground mb-8">The page you are looking for does not exist or has moved.</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/">
            <Button>Back to home</Button>
          </Link>
          <Link href="/discover">
            <Button variant="outline">Analyze a tool</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
