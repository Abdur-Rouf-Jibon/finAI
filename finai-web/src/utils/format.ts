export const formatCurrency = (
  amount: number,
  currency = 'USD',
  options: Intl.NumberFormatOptions = {},
) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options,
  }).format(amount);

export const formatDate = (date: string | number | Date, options?: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', options ?? { month: 'short', day: 'numeric' }).format(
    new Date(date),
  );

export const formatPercentage = (value: number, fractionDigits = 0) =>
  `${value.toFixed(fractionDigits)}%`;

export const formatNumber = (value: number, fractionDigits = 0) =>
  new Intl.NumberFormat('en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
