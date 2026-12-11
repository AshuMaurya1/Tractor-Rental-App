export const getRentalDayCount = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return 0;
  }

  return Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
};

export const isDateRangeOverlapping = (startA, endA, startB, endB) => {
  const aStart = new Date(startA).getTime();
  const aEnd = new Date(endA).getTime();
  const bStart = new Date(startB).getTime();
  const bEnd = new Date(endB).getTime();

  if ([aStart, aEnd, bStart, bEnd].some((value) => Number.isNaN(value))) {
    return false;
  }

  return aStart < bEnd && bStart < aEnd;
};

export const calculateBookingBreakdown = (
  tractor = {},
  rentalDayCount = 1,
  includeDriver = false,
  rentalImplements = [],
  options = {}
) => {
  const {
    billingModel = 'daily',
    acreage = 1,
    hours = 1,
    insurance = false,
    comboDiscountPercent = 0,
    deliveryOption = 'self_pickup',
    commissionRate = 0,
    taxRate = 0,
  } = options;

  const days = Math.max(1, Number(rentalDayCount) || 1);
  const driverDaily = Number(tractor.driverChargePerDay ?? 500);
  const driverAmount = includeDriver
    ? billingModel === 'hourly'
      ? Math.round((driverDaily / 8) * Math.max(1, Number(hours) || 1))
      : billingModel === 'acreage'
      ? Math.round(150 * Math.max(1, Number(acreage) || 1))
      : driverDaily * days
    : 0;

  let baseAmount = 0;
  const dailyRate = Number(tractor.pricePerDay || tractor.rentalPrice || 0);
  if (billingModel === 'acreage') {
    const ratePerAcre = Number(tractor.ratePerAcre) || 850;
    baseAmount = ratePerAcre * Math.max(1, Number(acreage) || 1);
  } else if (billingModel === 'hourly') {
    const ratePerHour = Number(tractor.ratePerHour) || Math.round(dailyRate / 8) || 550;
    baseAmount = ratePerHour * Math.max(1, Number(hours) || 1);
  } else if (billingModel === 'weekly') {
    const weeks = Math.max(1, Math.ceil(days / 7));
    const weeklyRate = Number(tractor.weeklyPrice) || Math.round(dailyRate * 7 * 0.9);
    baseAmount = weeklyRate * weeks;
  } else if (billingModel === 'monthly') {
    const months = Math.max(1, Math.ceil(days / 30));
    const monthlyRate = Number(tractor.monthlyPrice) || Math.round(dailyRate * 30 * 0.8);
    baseAmount = monthlyRate * months;
  } else {
    baseAmount = dailyRate * days;
  }

  let rawImplementCost = Array.isArray(rentalImplements)
    ? rentalImplements.reduce((sum, item) => {
        if (typeof item === 'object' && item !== null) {
          return sum + (Number(item.price || item.amount || 350) || 350);
        }
        return sum + 350;
      }, 0) * (billingModel === 'daily' ? days : 1)
    : 0;

  const discountAmount = comboDiscountPercent > 0 ? Math.round(rawImplementCost * (comboDiscountPercent / 100)) : 0;
  const implementsAmount = Math.max(0, rawImplementCost - discountAmount);

  const deliveryAmount =
    deliveryOption && deliveryOption !== 'self_pickup'
      ? Number(tractor.deliveryCharge || 0) * (deliveryOption === 'pickup_return_service' ? 2 : 1)
      : 0;

  const insuranceAmount = insurance ? (billingModel === 'daily' ? 99 * days : 99) : 0;
  const securityDeposit = Number(tractor.securityDeposit || 0);

  const subtotal = Math.round(baseAmount + driverAmount + implementsAmount + deliveryAmount + insuranceAmount);
  const platformCommission = commissionRate > 0 ? Math.round(subtotal * (Number(commissionRate) / 100)) : 0;
  const taxAmount = taxRate > 0 ? Math.round(subtotal * (Number(taxRate) / 100)) : 0;
  const totalAmount = Math.round(subtotal + securityDeposit + taxAmount);

  return {
    days,
    baseAmount: Math.round(baseAmount),
    driverAmount: Math.round(driverAmount),
    deliveryAmount: Math.round(deliveryAmount),
    implementsAmount: Math.round(implementsAmount),
    discountAmount: Math.round(discountAmount),
    insuranceAmount: Math.round(insuranceAmount),
    securityDeposit: Math.round(securityDeposit),
    platformCommission,
    taxAmount,
    totalAmount,
  };
};

// Preserves original signature and return value for existing unit tests & callers
export const calculateBookingPrice = (
  tractor = {},
  rentalDayCount = 1,
  includeDriver = false,
  rentalImplements = [],
  options = {},
) => {
  return calculateBookingBreakdown(tractor, rentalDayCount, includeDriver, rentalImplements, options).totalAmount;
};

export const calculateCancellationRefund = ({ totalAmount = 0, cancelledAt, startDate }) => {
  const amount = Number(totalAmount || 0);
  if (!amount || !cancelledAt || !startDate) {
    return { refundAmount: 0, refundRate: 0, status: 'no_refund', daysRemaining: 0 };
  }

  const cancellationTime = new Date(cancelledAt).getTime();
  const bookingStart = new Date(startDate).getTime();
  const differenceInDays = Math.max(0, Math.ceil((bookingStart - cancellationTime) / (1000 * 60 * 60 * 24)));

  let refundRate = 0;
  if (differenceInDays >= 7) refundRate = 1.0;
  else if (differenceInDays >= 2) refundRate = 0.8;
  else if (differenceInDays >= 1) refundRate = 0.5;

  const refundAmount = Math.round(amount * refundRate);

  let status = 'no_refund';
  if (refundAmount > 0 && refundRate >= 0.9) status = 'full_refund';
  else if (refundAmount > 0) status = 'partial_refund';

  return {
    refundAmount,
    refundRate,
    status,
    daysRemaining: differenceInDays,
  };
};
