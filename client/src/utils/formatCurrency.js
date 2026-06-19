// ── Format currency based on selected currency & locale ───────────────────────
const LOCALES = {
  USD: 'en-US', BDT: 'bn-BD', CNY: 'zh-CN',
  EUR: 'de-DE', GBP: 'en-GB', AED: 'ar-AE',
  SAR: 'ar-SA', INR: 'hi-IN', JPY: 'ja-JP',
};

export const formatCurrency = (amount, currency = 'USD', options = {}) => {
  if (amount == null || isNaN(amount)) return '—';
  const locale = LOCALES[currency] || 'en-US';
  return new Intl.NumberFormat(locale, {
    style:    'currency',
    currency,
    minimumFractionDigits: currency === 'JPY' ? 0 : 2,
    maximumFractionDigits: currency === 'JPY' ? 0 : 2,
    ...options,
  }).format(amount);
};

export const formatCompact = (num) => {
  if (num == null) return '—';
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(num);
};

export const formatNumber = (num, decimals = 0) => {
  if (num == null) return '—';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: decimals }).format(num);
};

// ── Convert amount from USD to display currency using rates ───────────────────
export const convertFromUSD = (amountUSD, toCurrency, rates) => {
  if (!rates || !rates[toCurrency]) return amountUSD;
  return amountUSD * rates[toCurrency];
};

export default formatCurrency;
