/**
 * @typedef {'idle' | 'processing' | 'success' | 'failed' | 'timeout'} PaymentStatus
 */

/**
 * @typedef {'visa' | 'mastercard' | 'amex' | 'unknown'} CardType
 */

/**
 * @typedef {'INR' | 'USD'} CurrencyCode
 */

/**
 * @typedef {Object} PaymentPayload
 * @property {string} transactionId
 * @property {string} cardholderName
 * @property {string} cardNumber
 * @property {string} expiry
 * @property {string} cvv
 * @property {number} amountMinor
 * @property {CurrencyCode} currency
 * @property {CardType} cardType
 */

/**
 * @typedef {Object} Transaction
 * @property {string} id
 * @property {number} amountMinor
 * @property {CurrencyCode} currency
 * @property {PaymentStatus} status
 * @property {number} attempts
 * @property {CardType} cardType
 * @property {string} last4
 * @property {string} cardholderName
 * @property {string | null} failureReason
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} GatewayResult
 * @property {boolean} ok
 * @property {'success' | 'failed'} status
 * @property {string} [reason]
 */

export {};
