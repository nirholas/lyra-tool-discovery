import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata('/batch', 'Batch extraction', 'Extract llms.txt documentation from up to 10 sites at once and download every result as markdown, JSON or YAML.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
