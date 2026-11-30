import type { Where } from 'payload'

import type { Property } from '@/payload-types'

export function propertyListingWhere(listingType: Property['listingType']): Where {
  return {
    and: [
      { listingType: { equals: listingType } },
      ...(listingType === 'Sale' ? [{ listingStatus: { in: ['Active', 'Under Offer'] } }] : []),
    ],
  }
}

export function propertyListingSort(listingType: Property['listingType']): string {
  const pinnedSort = '-featured,featuredSortOrder,-createdAt'
  return listingType === 'Sale' ? pinnedSort : `isOccupied,${pinnedSort}`
}
