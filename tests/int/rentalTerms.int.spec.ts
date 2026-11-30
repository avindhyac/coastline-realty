import { describe, expect, it } from 'vitest'

import { calculateRentalTerms } from '@/utilities/calculateRentalTerms'

const terms = {
  listedPriceTotal: 250_000,
  advanceRentMonths: 6,
  securityDepositMonths: 3,
  reservationFee: 100_000,
}

describe('rental financial terms', () => {
  it('uses the listed price as monthly rent for the offer-letter calculations', () => {
    expect(calculateRentalTerms(terms)).toEqual({
      advanceRentAmount: 1_500_000,
      securityDepositAmount: 750_000,
      payableOnSigning: 2_150_000,
    })
  })

  it('leaves unknown terms blank instead of treating them as zero', () => {
    expect(calculateRentalTerms({})).toEqual({
      advanceRentAmount: null,
      securityDepositAmount: null,
      payableOnSigning: null,
    })
    for (const key of Object.keys(terms)) {
      expect(calculateRentalTerms({ ...terms, [key]: null }).payableOnSigning).toBeNull()
    }
  })

  it('calculates each amount independently when only one month term is known', () => {
    expect(calculateRentalTerms({ listedPriceTotal: 250_000, advanceRentMonths: 6 })).toEqual({
      advanceRentAmount: 1_500_000,
      securityDepositAmount: null,
      payableOnSigning: null,
    })
  })

  it('accepts explicitly waived fees and deposits', () => {
    expect(calculateRentalTerms({
      ...terms,
      securityDepositMonths: 0,
      reservationFee: 0,
    })).toEqual({
      advanceRentAmount: 1_500_000,
      securityDepositAmount: 0,
      payableOnSigning: 1_500_000,
    })
  })

  it('rejects a reservation fee exceeding advance plus deposit', () => {
    expect(() => calculateRentalTerms({ ...terms, reservationFee: 2_250_001 }))
      .toThrow('Reservation fee cannot exceed advance rent plus security deposit.')
  })

  it('allows a reservation fee equal to advance plus deposit', () => {
    expect(calculateRentalTerms({ ...terms, reservationFee: 2_250_000 }).payableOnSigning).toBe(0)
  })

  it('rounds currency calculations to two decimal places', () => {
    expect(calculateRentalTerms({
      listedPriceTotal: 100.1,
      advanceRentMonths: 3,
      securityDepositMonths: 1,
      reservationFee: 0,
    })).toEqual({
      advanceRentAmount: 300.3,
      securityDepositAmount: 100.1,
      payableOnSigning: 400.4,
    })
  })
})
