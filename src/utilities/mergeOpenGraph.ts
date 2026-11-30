import type { Metadata } from 'next'
import { absoluteURL, defaultSocialImage, siteDescription, siteName } from './seo'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description: siteDescription,
  locale: 'en_LK',
  images: [
    {
      url: absoluteURL(defaultSocialImage),
      alt: 'Coastline Realty — Sri Lanka real estate',
    },
  ],
  siteName,
  title: siteName,
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
