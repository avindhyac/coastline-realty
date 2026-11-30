import { describe, expect, it } from 'vitest'

import { propertyListingSort, propertyListingWhere } from '@/utilities/propertyListingQuery'

describe('property listing queries', () => {
  it('keeps sale listings restricted to active and under offer', () => {
    expect(propertyListingWhere('Sale')).toEqual({
      and: [
        { listingType: { equals: 'Sale' } },
        { listingStatus: { in: ['Active', 'Under Offer'] } },
      ],
    })
    expect(propertyListingSort('Sale')).toBe('-featured,featuredSortOrder,-createdAt')
  })

  it.each(['Rent', 'Lease'] as const)('includes all published %s listings regardless of status', (listingType) => {
    expect(propertyListingWhere(listingType)).toEqual({
      and: [{ listingType: { equals: listingType } }],
    })
  })

  it.each(['Rent', 'Lease'] as const)('sorts occupied %s listings after available listings, before pin priority', (listingType) => {
    expect(propertyListingSort(listingType)).toBe('isOccupied,-featured,featuredSortOrder,-createdAt')
  })
})
