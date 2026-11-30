import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'

import { absoluteURL } from '@/utilities/seo'

const getPropertiesSitemap = unstable_cache(async () => {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'properties',
    overrideAccess: false,
    draft: false,
    depth: 0,
    limit: 0,
    pagination: false,
    where: { _status: { equals: 'published' } },
    select: { slug: true, updatedAt: true },
  })

  return result.docs.filter((property) => property.slug).map((property) => ({
    loc: absoluteURL(`/properties/${encodeURIComponent(property.slug || '')}`),
    lastmod: property.updatedAt,
  }))
}, ['properties-sitemap'], { tags: ['properties-sitemap'], revalidate: 300 })

export async function GET() {
  return getServerSideSitemap(await getPropertiesSitemap())
}
