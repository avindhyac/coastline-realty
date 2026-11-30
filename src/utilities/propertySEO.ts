import type { Property } from '@/payload-types'

import { absoluteURL, createPageMetadata } from './seo'

const propertyPath = (property: Property) => `/properties/${encodeURIComponent(property.slug || property.id)}`
const propertyImage = (property: Property) => {
  const image = property.featuredImage
  return image && typeof image === 'object' ? image.sizes?.og?.url || image.url || undefined : undefined
}

export function propertyDescription(property: Property): string {
  const text = property.description || `${property.propertyType} for ${property.listingType.toLowerCase()} in ${property.city}, Sri Lanka. Enquire with Coastline Realty for property details and viewings.`
  const normalized = text.replace(/\s+/g, ' ').trim()
  return normalized.length > 160 ? `${normalized.slice(0, 157).trimEnd()}…` : normalized
}

export function propertyMetadata(property: Property) {
  return createPageMetadata({
    title: `${property.title} | ${property.city}`,
    description: propertyDescription(property),
    path: propertyPath(property),
    image: propertyImage(property),
  })
}

export function propertyStructuredData(property: Property) {
  const url = absoluteURL(propertyPath(property))
  const image = propertyImage(property)
  const available = !property.isOccupied && ['Active', 'Under Offer'].includes(property.listingStatus)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateListing',
        '@id': `${url}#listing`,
        url,
        name: property.title,
        description: property.description || propertyDescription(property),
        datePosted: property.dateListed,
        dateModified: property.updatedAt,
        ...(image ? { image: absoluteURL(image) } : {}),
        publisher: { '@id': absoluteURL('/#organization') },
        mainEntity: {
          '@type': 'Place',
          name: property.title,
          address: {
            '@type': 'PostalAddress',
            addressLocality: property.city,
            addressRegion: property.province || property.district || undefined,
            addressCountry: 'LK',
          },
        },
        offers: {
          '@type': 'Offer',
          url,
          price: property.listedPriceTotal,
          priceCurrency: 'LKR',
          availability: `https://schema.org/${available ? 'InStock' : 'OutOfStock'}`,
          businessFunction: `http://purl.org/goodrelations/v1#${property.listingType === 'Sale' ? 'Sell' : 'LeaseOut'}`,
          ...(property.listingType !== 'Sale' ? {
            priceSpecification: {
              '@type': 'UnitPriceSpecification',
              price: property.listedPriceTotal,
              priceCurrency: 'LKR',
              referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
            },
          } : {}),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteURL('/') },
          { '@type': 'ListItem', position: 2, name: 'Properties', item: absoluteURL('/properties') },
          { '@type': 'ListItem', position: 3, name: property.title, item: url },
        ],
      },
    ],
  }
}
