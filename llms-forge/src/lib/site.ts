/** Public origin of the site, used for canonical URLs, the sitemap and social cards. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://llm.energy').replace(/\/$/, '')

export const SITE_NAME = 'llm.energy'
export const SITE_DESCRIPTION =
  'Fetch and organize llms.txt files into downloadable markdown documents ready for Claude, ChatGPT, and other AI assistants.'

const OG_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, alt: `${SITE_NAME}: extract documentation for AI agents` }

/** Metadata for a page: title, description, canonical URL and social cards. */
export function pageMetadata(path: string, title: string, description: string) {
  const fullTitle = `${title} | ${SITE_NAME}`
  return {
    title,
    description,
    alternates: { canonical: path },
    // A page-level openGraph object replaces the root one, so repeat the
    // generated card from app/opengraph-image.tsx.
    openGraph: { type: 'website' as const, siteName: SITE_NAME, url: path, title: fullTitle, description, images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image' as const, title: fullTitle, description, images: [OG_IMAGE.url] },
  }
}
