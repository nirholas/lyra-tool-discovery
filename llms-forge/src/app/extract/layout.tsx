import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata('/extract', 'Extract documentation', "Split a site's llms-full.txt into per-page markdown files, ready for Claude, ChatGPT and other AI assistants.")

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
