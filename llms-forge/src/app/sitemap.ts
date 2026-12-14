import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number }[] = [
    { path: '', priority: 1 },
    { path: '/extract', priority: 0.8 },
    { path: '/batch', priority: 0.7 },
    { path: '/directory', priority: 0.8 },
    { path: '/generator', priority: 0.7 },
    { path: '/docs/index.html', priority: 0.6 },
  ]
  return pages.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: 'weekly',
    priority,
  }))
}
