import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Property } from '@/payload-types'
import { generateMeta } from '@/utilities/generateMeta'
import { propertyMetadata, propertyStructuredData } from '@/utilities/propertySEO'
import { absoluteURL, createPageMetadata, serializeJsonLd } from '@/utilities/seo'

const property = {
  id: 1,
  slug: 'coastal-villa',
  title: 'Coastal Villa',
  propertyType: 'Villa',
  listingType: 'Rent',
  listingStatus: 'Active',
  city: 'Matara',
  listedPriceTotal: 250_000,
  isOccupied: false,
  dateListed: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
} as Property

afterEach(() => vi.unstubAllEnvs())

describe('SEO metadata and structured data', () => {
  it('resolves local and externally hosted images without double-prefixing URLs', () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://coastline.test/')
    expect(absoluteURL('/properties')).toBe('https://coastline.test/properties')
    expect(absoluteURL('https://blob.test/image.jpg')).toBe('https://blob.test/image.jpg')
  })

  it('generates branded metadata, canonical URLs and social cards', () => {
    const meta = createPageMetadata({ title: 'Contact', path: '/contact' })
    expect(meta.title).toBe('Contact | Coastline Realty')
    expect(meta.alternates?.canonical).toBe(absoluteURL('/contact'))
    expect(meta.openGraph).toMatchObject({ siteName: 'Coastline Realty', url: absoluteURL('/contact') })
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image' })
  })

  it('can prevent indexing search results without blocking link discovery', () => {
    expect(createPageMetadata({ title: 'Search', path: '/search', noIndex: true }).robots)
      .toEqual({ index: false, follow: true })
  })

  it('generates distinct CMS page and post canonicals without duplicate branding', async () => {
    const doc = { slug: 'market-guide', title: 'Market Guide', meta: { title: 'Market Guide | Coastline Realty' } }
    expect((await generateMeta({ doc })).alternates?.canonical).toBe(absoluteURL('/market-guide'))
    const post = await generateMeta({ doc, collection: 'posts' })
    expect(post.alternates?.canonical).toBe(absoluteURL('/posts/market-guide'))
    expect(post.title).toBe('Market Guide | Coastline Realty')
  })

  it('provides property-specific titles, descriptions and canonicals', () => {
    const meta = propertyMetadata({ ...property, description: 'A'.repeat(200) })
    expect(meta.title).toBe('Coastal Villa | Matara | Coastline Realty')
    expect(meta.description?.length).toBeLessThanOrEqual(160)
    expect(meta.alternates?.canonical).toBe(absoluteURL('/properties/coastal-villa'))
  })

  it('represents monthly rental pricing and occupied availability accurately', () => {
    const data = propertyStructuredData({ ...property, isOccupied: true })
    expect(data['@graph'][0]).toMatchObject({
      '@type': 'RealEstateListing',
      offers: {
        price: 250_000,
        priceCurrency: 'LKR',
        availability: 'https://schema.org/OutOfStock',
        priceSpecification: { referenceQuantity: { value: 1, unitCode: 'MON' } },
      },
    })
    expect(data['@graph'][1]).toMatchObject({ '@type': 'BreadcrumbList' })
  })

  it('does not attach monthly pricing to sales', () => {
    const listing = propertyStructuredData({ ...property, listingType: 'Sale' })['@graph'][0]
    expect(listing).toMatchObject({ offers: { availability: 'https://schema.org/InStock' } })
    expect(listing).not.toHaveProperty('offers.priceSpecification')
  })

  it('escapes script delimiters in CMS-provided JSON-LD content', () => {
    const content = { name: '</script><script>alert(1)</script>' }
    const serialized = serializeJsonLd(content)
    expect(serialized).not.toContain('<')
    expect(JSON.parse(serialized)).toEqual(content)
  })
})
