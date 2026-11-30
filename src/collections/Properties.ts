import type { CollectionBeforeChangeHook, CollectionConfig, NumberField } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'
import { calculateRentalTerms } from '@/utilities/calculateRentalTerms'
import { slugField, ValidationError } from 'payload'

const calculatePropertyFields: CollectionBeforeChangeHook = async ({ data, operation, req, originalDoc }) => {
  const extent = Number(data.extentPerches || originalDoc?.extentPerches || 0)
  const listedPrice = Number(data.listedPriceTotal || originalDoc?.listedPriceTotal || 0)
  const soldPrice = Number(data.soldPriceTotal || originalDoc?.soldPriceTotal || 0)
  const commissionRate = Number(data.commissionRatePct || originalDoc?.commissionRatePct || 0)

  if (operation === 'create' && !data.propertyId) {
    const { totalDocs } = await req.payload.count({ collection: 'properties', overrideAccess: true })
    data.propertySequence = totalDocs + 1
    data.propertyId = `CR-${new Date().getFullYear()}-${String(totalDocs + 1).padStart(4, '0')}`
  }

  if (extent > 0 && listedPrice > 0) data.pricePerPerchListed = listedPrice / extent
  if (extent > 0 && soldPrice > 0) data.pricePerPerchSold = soldPrice / extent
  if (listedPrice > 0 && soldPrice > 0) {
    data.negotiationMarginPct = ((listedPrice - soldPrice) / listedPrice) * 100
  }
  if (soldPrice > 0 && commissionRate > 0) data.commissionAmount = (soldPrice * commissionRate) / 100

  const listedDate = data.dateListed || originalDoc?.dateListed
  const exitDate = data.dateSoldWithdrawn || originalDoc?.dateSoldWithdrawn
  if (listedDate && exitDate) {
    const start = new Date(listedDate).getTime()
    const end = new Date(exitDate).getTime()
    data.daysOnMarket = Math.max(0, Math.ceil((end - start) / 86400000))
  }

  const rentalTerms = { ...originalDoc, ...data }
  if (rentalTerms.listingType === 'Rent' || rentalTerms.listingType === 'Lease') {
    try {
      Object.assign(data, calculateRentalTerms(rentalTerms))
    } catch (error) {
      if (!(error instanceof RangeError)) throw error
      throw new ValidationError({
        errors: [{ path: 'reservationFee', message: error.message }],
      })
    }
  } else {
    data.advanceRentAmount = null
    data.securityDepositAmount = null
    data.payableOnSigning = null
  }

  return data
}

export const Properties: CollectionConfig = {
  slug: 'properties',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['propertyId', 'title', 'listingType', 'propertyType', 'city', 'listingStatus'],
    group: 'Real Estate',
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'properties',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'properties',
        req,
      }),
    useAsTitle: 'title',
  },
  defaultPopulate: {
    title: true,
    slug: true,
    propertyId: true,
    listingType: true,
    propertyType: true,
    listingStatus: true,
    isOccupied: true,
    city: true,
    listedPriceTotal: true,
    extentPerches: true,
    bedrooms: true,
    bathrooms: true,
    featuredImage: true,
    featured: true,
    featuredSortOrder: true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Listing',
          fields: [
            { name: 'title', type: 'text', required: true },
            {
              type: 'row',
              fields: [
                { name: 'propertyId', type: 'text', admin: { readOnly: true, width: '50%' }, unique: true },
                { name: 'propertySequence', type: 'number', admin: { hidden: true, readOnly: true } },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'listingType', type: 'select', options: ['Sale', 'Rent', 'Lease'], required: true, admin: { width: '33%' } },
                { name: 'propertyType', type: 'select', options: ['Bare Land', 'House', 'Villa', 'Apartment', 'Commercial', 'Agricultural', 'Warehouse', 'Mixed-Use'], required: true, admin: { width: '34%' } },
                { name: 'listingStatus', label: 'Status', type: 'select', defaultValue: 'Active', options: ['Active', 'Under Offer', 'Sold', 'Withdrawn', 'Expired'], required: true, admin: { width: '33%' } },
              ],
            },
            {
              name: 'isOccupied',
              label: 'Occupied',
              type: 'checkbox',
              defaultValue: false,
              index: true,
              admin: {
                condition: (data) => data.listingType === 'Rent' || data.listingType === 'Lease',
                description: 'Occupied rentals remain visible, after available properties in search results.',
              },
            },
            { name: 'subType', type: 'text' },
            {
              type: 'row',
              fields: [
                {
                  name: 'featured',
                  label: 'Pin to top of category',
                  type: 'checkbox',
                  defaultValue: false,
                  admin: { description: 'Featured properties appear before regular listings within their Buy/Rent/Lease category.', width: '50%' },
                },
                {
                  name: 'featuredSortOrder',
                  label: 'Pinned order',
                  type: 'number',
                  defaultValue: 0,
                  admin: { description: 'Lower numbers appear first among pinned properties.', width: '50%' },
                },
              ],
            },
            { name: 'description', type: 'textarea' },
          ],
        },
        {
          label: 'Location',
          fields: [
            { name: 'address', type: 'text', required: true },
            { name: 'city', type: 'text', required: true },
            {
              type: 'row',
              fields: [
                { name: 'gnDivision', type: 'text', admin: { width: '25%' } },
                { name: 'dsDivision', type: 'text', admin: { width: '25%' } },
                { name: 'district', type: 'text', admin: { width: '25%' } },
                { name: 'province', type: 'text', admin: { width: '25%' } },
              ],
            },
            { name: 'googleMapsLink', type: 'text' },
            {
              name: 'googleMapsEmbedUrl',
              label: 'Google Maps Embed URL',
              type: 'text',
              admin: {
                description:
                  'Paste the src URL from Google Maps > Share > Embed a map. Example: https://www.google.com/maps/embed?pb=...',
              },
            },
          ],
        },
        {
          label: 'Details & Media',
          fields: [
            { name: 'featuredImage', type: 'upload', relationTo: 'media' },
            { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
            {
              type: 'row',
              fields: [
                { name: 'extentPerches', type: 'number', required: true, min: 0, admin: { width: '25%' } },
                { name: 'bedrooms', type: 'number', min: 0, admin: { width: '25%' } },
                { name: 'bathrooms', type: 'number', min: 0, admin: { width: '25%' } },
                { name: 'frontageFt', type: 'number', min: 0, admin: { width: '25%' } },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'seaView', type: 'checkbox', admin: { width: '25%' } },
                { name: 'pool', type: 'checkbox', admin: { width: '25%' } },
                { name: 'distanceToBeachM', type: 'number', min: 0, admin: { width: '25%' } },
                { name: 'furnishedStatus', type: 'select', options: ['Furnished', 'Unfurnished', 'Partially Furnished'], admin: { width: '25%' } },
              ],
            },
          ],
        },
        {
          label: 'Pricing & Internal',
          fields: [
            {
              name: 'listedPriceTotal',
              type: 'number',
              required: true,
              min: 0,
              admin: { description: 'Asking price for sales; monthly rent for Rent/Lease listings (LKR).' },
            },
            {
              type: 'row',
              admin: {
                condition: (data) => data.listingType === 'Rent' || data.listingType === 'Lease',
              },
              fields: [
                {
                  name: 'reservationFee',
                  label: 'Reservation Fee (LKR)',
                  type: 'number',
                  min: 0,
                  access: { read: ({ req }) => Boolean(req.user) },
                  admin: {
                    width: '50%',
                    description: 'Internal only: non-refundable fee deducted on signing. Leave blank if unknown; enter 0 for no fee.',
                  },
                },
              ],
            },
            {
              type: 'row',
              admin: {
                condition: (data) => data.listingType === 'Rent' || data.listingType === 'Lease',
              },
              fields: [
                { name: 'advanceRentMonths', label: 'Advance Rent (Months)' },
                { name: 'securityDepositMonths', label: 'Security Deposit (Months)' },
              ].map(({ name, label }): NumberField => ({
                name,
                label,
                type: 'number',
                min: 0,
                access: { read: ({ req }) => Boolean(req.user) },
                validate: (value) => value == null || (Number.isInteger(value) && value >= 0)
                  || 'Enter a non-negative whole number of months.',
                admin: {
                  width: '50%',
                  step: 1,
                  description: 'Internal only: leave blank if unknown; enter 0 if not required.',
                },
              })),
            },
            {
              type: 'row',
              admin: {
                condition: (data) => data.listingType === 'Rent' || data.listingType === 'Lease',
              },
              fields: [
                { name: 'advanceRentAmount', label: 'Advance Rent Amount (LKR)', description: 'Monthly rent × advance months.' },
                { name: 'securityDepositAmount', label: 'Security Deposit Amount (LKR)', description: 'Monthly rent × deposit months.' },
                { name: 'payableOnSigning', label: 'Payable on Signing (LKR)', description: 'Advance plus deposit, less reservation fee. Blank until all terms are entered.' },
              ].map(({ name, label, description }): NumberField => ({
                name,
                label,
                type: 'number',
                access: {
                  read: ({ req }) => Boolean(req.user),
                  create: () => false,
                  update: () => false,
                },
                admin: {
                  width: '33%',
                  readOnly: true,
                  description: `Internal only. Calculated on save: ${description}`,
                },
              })),
            },
            { name: 'pricePerPerchListed', type: 'number', admin: { readOnly: true } },
            { name: 'soldPriceTotal', type: 'number', min: 0 },
            { name: 'pricePerPerchSold', type: 'number', admin: { readOnly: true } },
            { name: 'negotiationMarginPct', type: 'number', admin: { readOnly: true } },
            { name: 'dateListed', type: 'date', required: true, defaultValue: () => new Date().toISOString() },
            { name: 'dateSoldWithdrawn', type: 'date' },
            { name: 'daysOnMarket', type: 'number', admin: { readOnly: true } },
            { name: 'listingAgentName', type: 'text' },
            { name: 'source', type: 'select', options: ['Owner-direct', 'Referral', 'Another Agency', 'Portal'] },
            { name: 'commissionRatePct', type: 'number', min: 0 },
            { name: 'commissionAmount', type: 'number', admin: { readOnly: true } },
            { name: 'internalNotes', type: 'textarea', admin: { position: 'sidebar' } },
          ],
        },
        {
          label: 'Legal',
          fields: [
            { name: 'titleType', type: 'select', options: ['Freehold', 'Leasehold'] },
            { name: 'deedLotNumber', type: 'text' },
            { name: 'surveyPlanNumber', type: 'text' },
            { name: 'governmentValuation', type: 'number', min: 0 },
          ],
        },
      ],
    },
    { name: 'publishedAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' }, position: 'sidebar' } },
    slugField(),
  ],
  hooks: {
    beforeChange: [calculatePropertyFields],
  },
  versions: {
    drafts: true,
    maxPerDoc: 20,
  },
}
