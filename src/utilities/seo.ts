import type { Metadata } from 'next'

import { getServerSideURL } from './getURL'

export const siteName = 'Coastline Realty'
export const siteDescription = 'Buy, rent or lease homes, villas, apartments and land in Sri Lanka with Coastline Realty. Local guidance for coastal, urban and investment property.'
export const defaultSocialImage = '/media/aerial-video-poster.jpg'

export function absoluteURL(path: string): string {
  return new URL(path, `${getServerSideURL().replace(/\/$/, '')}/`).toString()
}

export function createPageMetadata({ title, description = siteDescription, path, image = defaultSocialImage, noIndex = false }: {
  title: string
  description?: string
  path: string
  image?: string
  noIndex?: boolean
}): Metadata {
  const brandedTitle = title.includes(siteName) ? title : `${title} | ${siteName}`
  return {
    title: brandedTitle,
    description,
    alternates: { canonical: absoluteURL(path) },
    openGraph: {
      type: 'website',
      locale: 'en_LK',
      siteName,
      title: brandedTitle,
      description,
      url: absoluteURL(path),
      images: [{ url: absoluteURL(image), alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: brandedTitle,
      description,
      images: [absoluteURL(image)],
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  }
}

// Escape HTML delimiters so CMS content cannot terminate a JSON-LD script.
export const serializeJsonLd = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c')
