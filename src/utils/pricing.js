export const PLATFORM_FEE_RATE = 0.08;

export function calculateBookingPricing({ pricePerDay, securityDeposit, daysCount }) {
  const days = Math.max(0, Number(daysCount || 0));
  const daily = Number(pricePerDay || 0);
  const deposit = Number(securityDeposit || 0);

  const rentalCost = Number((daily * days).toFixed(2));
  const platformFee = days > 0 ? Number((rentalCost * PLATFORM_FEE_RATE).toFixed(2)) : 0;
  const totalPayment = Number((rentalCost + deposit + platformFee).toFixed(2));
  const lenderEarnings = Number((rentalCost * (1 - 0.05)).toFixed(2));

  return {
    daysCount: days,
    dailyRate: daily,
    rentalCost,
    securityDeposit: days > 0 ? deposit : 0,
    platformFee,
    totalPayment,
    lenderEarnings,
  };
}
