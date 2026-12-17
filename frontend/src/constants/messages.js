export const MESSAGES = Object.freeze({
  OFFLINE_BANNER: Object.freeze({
    title: 'Please check your internet connection.',
    description: 'Please reconnect before submitting or retrying a payment.',
  }),
  STORAGE_WARNING:
    'Please note that browser storage is blocked or full; transaction history will not be saved.',
  OFFLINE_FORM_HINT: 'Please reconnect to the internet to submit this payment.',
  PROCESSING: Object.freeze({
    NORMAL: 'Please wait while we confirm your payment with the gateway.',
    SLOW: 'Please wait; this request is taking longer than usual.',
    LIVE_NORMAL: (attempt, max) =>
      `Please wait; processing payment attempt ${attempt} of ${max}.`,
    LIVE_SLOW: 'Please wait; payment is taking longer than usual.',
  }),
  SUCCESS: Object.freeze({
    SUBTITLE: 'Please keep your transaction ID for your records.',
    LIVE: 'Please note that your payment was successful.',
  }),
  FAILED: Object.freeze({
    DEFAULT_REASON: 'Please try again or use a different card.',
    EXHAUSTED: 'Please start a new payment; maximum retry attempts have been reached.',
    NETWORK: 'Please check your network and try again; a technical error occurred.',
    CONNECTION_LOST: 'Please check your network; connection was lost during processing.',
    INVALID_PAYLOAD: 'Please check your payment details and try again.',
  }),
  TIMEOUT: Object.freeze({
    DEFAULT: 'Please try again; the payment request timed out after 6 seconds.',
    EXHAUSTED: 'Please start a new payment; maximum retry attempts have been reached.',
    INTERRUPTED:
      'Please start a new payment; the previous attempt was interrupted before confirmation.',
  }),
  VALIDATION: Object.freeze({
    NAME_REQUIRED: 'Please enter the cardholder name.',
    NAME_MIN: (min) => `Please enter at least ${min} characters for the cardholder name.`,
    NAME_MAX: (max) => `Please keep the cardholder name within ${max} characters.`,
    NAME_CHARS: 'Please use letters, spaces, dots, apostrophes, or hyphens only.',
    CARD_REQUIRED: 'Please enter a card number.',
    CARD_UNSUPPORTED: 'Please enter a valid Visa, Mastercard, or Amex card number.',
    CARD_LENGTH: (label, expected) =>
      `Please enter a ${expected}-digit ${label} card number.`,
    CARD_LUHN: 'Please check the card digits; the number failed validation.',
    EXPIRY_REQUIRED: 'Please enter the expiry date.',
    EXPIRY_FORMAT: 'Please enter the expiry date in MM/YY format.',
    EXPIRY_MONTH: 'Please enter an expiry month between 01 and 12.',
    EXPIRY_PAST: 'Please use a card that has not expired.',
    EXPIRY_TOO_FAR: (years) =>
      `Please enter an expiry date within ${years} years from today.`,
    CVV_REQUIRED: 'Please enter the CVV.',
    CVV_LENGTH: (label, len) => `Please enter a ${len}-digit ${label}.`,
    AMOUNT_REQUIRED: 'Please enter an amount.',
    AMOUNT_INVALID: 'Please enter a valid amount.',
    AMOUNT_DECIMALS: (max) => `Please enter an amount with at most ${max} decimal places.`,
    AMOUNT_POSITIVE: 'Please enter an amount greater than 0.',
    AMOUNT_MAX: 'Please enter an amount of 1,000,000 or less.',
  }),
});

export const PLACEHOLDERS = Object.freeze({
  CARDHOLDER_NAME: 'Full name on card',
  CARD_NUMBER: '0000 0000 0000 0000',
  EXPIRY: 'MM/YY',
  CVV_DEFAULT: '•••',
  CVV_AMEX: '••••',
  AMOUNT: '0.00',
});
