const supportedCurrencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NGN', 'KES'];

export const normalizeCurrency = (value?: string) => {
  if (!value) return 'USD';
  const upper = value.toUpperCase();
  return supportedCurrencies.includes(upper) ? upper : 'USD';
};

export const parseAmount = (value: string) => {
  const sanitized = value.replace(/[^\d.-]/g, '');
  const parsed = Number.parseFloat(sanitized);
  if (Number.isNaN(parsed)) {
    throw new Error('Invalid currency value');
  }
  return parsed;
};
