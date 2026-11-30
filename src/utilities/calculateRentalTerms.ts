type RentalTerms = {
  listedPriceTotal?: number | null
  advanceRentMonths?: number | null
  securityDepositMonths?: number | null
  reservationFee?: number | null
}

export function calculateRentalTerms({
  listedPriceTotal,
  advanceRentMonths,
  securityDepositMonths,
  reservationFee,
}: RentalTerms) {
  const money = (value: number) => Math.round(value * 100) / 100
  const advanceRentAmount = listedPriceTotal == null || advanceRentMonths == null
    ? null
    : money(listedPriceTotal * advanceRentMonths)
  const securityDepositAmount = listedPriceTotal == null || securityDepositMonths == null
    ? null
    : money(listedPriceTotal * securityDepositMonths)
  const payableOnSigning = advanceRentAmount == null || securityDepositAmount == null || reservationFee == null
    ? null
    : money(advanceRentAmount + securityDepositAmount - reservationFee)

  if (payableOnSigning != null && payableOnSigning < 0) {
    throw new RangeError('Reservation fee cannot exceed advance rent plus security deposit.')
  }

  return { advanceRentAmount, securityDepositAmount, payableOnSigning }
}
