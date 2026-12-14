import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata('/directory', 'llms.txt directory', 'Browse sites that publish llms.txt files, filter by category, and suggest new ones.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
