export const PAYMENT_STATUSES = Object.freeze({
  IDLE: 'idle',
  PROCESSING: 'processing',
  SUCCESS: 'success',
  FAILED: 'failed',
  TIMEOUT: 'timeout',
});

export const CARD_TYPES = Object.freeze({
  VISA: 'visa',
  MASTERCARD: 'mastercard',
  AMEX: 'amex',
  UNKNOWN: 'unknown',
});

export const CARD_CONFIG = Object.freeze({
  [CARD_TYPES.VISA]: {
    label: 'Visa',
    cvvLength: 3,
    validLengths: [13, 16, 19],
    maxLength: 19,
  },
  [CARD_TYPES.MASTERCARD]: {
    label: 'Mastercard',
    cvvLength: 3,
    validLengths: [16],
    maxLength: 16,
  },
  [CARD_TYPES.AMEX]: {
    label: 'Amex',
    cvvLength: 4,
    validLengths: [15],
    maxLength: 15,
  },
  [CARD_TYPES.UNKNOWN]: {
    label: 'Card',
    cvvLength: 3,
    validLengths: [],
    maxLength: 19,
  },
});

export const CURRENCIES = Object.freeze({
  INR: {
    code: 'INR',
    locale: 'en-IN',
    label: 'INR (₹)',
    symbol: '₹',
  },
  USD: {
    code: 'USD',
    locale: 'en-US',
    label: 'USD ($)',
    symbol: '$',
  },
});

export const GATEWAY_RESPONSE_DELAY_MS = 2000;
export const GATEWAY_TIMEOUT_RESPONSE_MS = 8000;
export const GATEWAY_ABORT_TIMEOUT_MS = 6000;
export const SLOW_REQUEST_THRESHOLD_MS = 3000;
export const STALE_PROCESSING_THRESHOLD_MS = 10000;
export const MAX_PAYMENT_ATTEMPTS = 3;

export const GATEWAY_PROBABILITIES = Object.freeze({
  SUCCESS: 0.6,
  FAILED: 0.25,
  TIMEOUT: 0.15,
});

export const FAILURE_REASONS = Object.freeze([
  'Please try another card; insufficient funds.',
  'Please contact your bank; card declined by issuer.',
  'Please try a smaller amount; daily transaction limit exceeded.',
  'Please verify your card details; security check failed.',
]);

export const CARDHOLDER_LIMITS = Object.freeze({
  MIN_LENGTH: 2,
  MAX_LENGTH: 50,
});

export const EXPIRY_LIMITS = Object.freeze({
  MAX_YEARS_AHEAD: 20,
});

export const AMOUNT_LIMITS = Object.freeze({
  MIN: 0,
  MAX: 1000000,
  MAX_DECIMALS: 2,
  MINOR_UNIT_FACTOR: 100,
});

export const TRANSACTION_STORAGE_KEY = 'payflow_transactions_v1';
