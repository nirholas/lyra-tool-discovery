import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata('/generator', 'llms.txt generator', 'Write a valid llms.txt file for your own site with a guided editor and live preview.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
