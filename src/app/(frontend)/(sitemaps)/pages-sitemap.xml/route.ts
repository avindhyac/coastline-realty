import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { absoluteURL } from '@/utilities/seo'

const getPagesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const results = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 0,
      pagination: false,
      where: {
        _status: {
          equals: 'published',
        },
      },
      select: {
        slug: true,
        updatedAt: true,
      },
    })

    const dateFallback = new Date().toISOString()

    const staticPaths = ['/', '/services', '/contact', '/properties', '/properties?mode=rent', '/properties?mode=lease', '/posts']
    const defaultSitemap = staticPaths.map((path) => ({ loc: absoluteURL(path) }))

    const sitemap = results.docs
      ? results.docs
          .filter((page) => Boolean(page?.slug) && !['home', 'search', 'services', 'contact', 'properties', 'posts'].includes(page.slug || ''))
          .map((page) => {
            return {
              loc: absoluteURL(`/${encodeURIComponent(page.slug || '')}`),
              lastmod: page.updatedAt || dateFallback,
            }
          })
      : []

    return [...defaultSitemap, ...sitemap]
  },
  ['pages-sitemap'],
  {
    tags: ['pages-sitemap'],
    revalidate: 3600,
  },
)

export async function GET() {
  const sitemap = await getPagesSitemap()

  return getServerSideSitemap(sitemap)
}
