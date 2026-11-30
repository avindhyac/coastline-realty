import type { Metadata } from 'next'

import type { Page, Post } from '../payload-types'

import { createPageMetadata } from './seo'

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
  collection?: 'pages' | 'posts'
}): Promise<Metadata> => {
  const { doc, collection = 'pages' } = args
  const image = doc?.meta?.image
  const imageURL = image && typeof image === 'object' ? image.sizes?.og?.url || image.url : undefined
  const slug = doc?.slug ? encodeURIComponent(doc.slug) : ''
  const path = collection === 'posts' ? `/posts/${slug}` : slug && slug !== 'home' ? `/${slug}` : '/'

  return createPageMetadata({
    title: doc?.meta?.title || doc?.title || 'Sri Lanka Real Estate',
    description: doc?.meta?.description || undefined,
    path,
    image: imageURL || undefined,
    noIndex: !doc,
  })
}
