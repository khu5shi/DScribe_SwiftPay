import { AMOUNT_LIMITS, CARD_CONFIG, CURRENCIES } from '../constants/payment';

/**
 * Converts a validated decimal amount string into integer minor units (paise/cents)
 * without floating-point precision drift.
 * @param {string} amountString
 * @returns {number}
 */
export function toMinorUnits(amountString) {
  const trimmed = String(amountString ?? '').trim();
  if (!trimmed) return 0;
  const [whole = '0', frac = ''] = trimmed.split('.');
  const paddedFrac = frac.padEnd(2, '0').slice(0, 2);
  return Number(whole) * AMOUNT_LIMITS.MINOR_UNIT_FACTOR + Number(paddedFrac);
}

/**
 * Formats integer minor units into a localized currency string.
 * @param {number} amountMinor
 * @param {import('../types/payment').CurrencyCode} currency
 * @returns {string}
 */
export function formatCurrency(amountMinor, currency) {
  const config = CURRENCIES[currency] ?? CURRENCIES.INR;
  const major = (Number(amountMinor) || 0) / AMOUNT_LIMITS.MINOR_UNIT_FACTOR;

  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(major);
}

/**
 * Returns a human-readable label for a card type.
 * @param {import('../types/payment').CardType} cardType
 * @returns {string}
 */
export function formatCardTypeLabel(cardType) {
  return CARD_CONFIG[cardType]?.label ?? 'Card';
}
