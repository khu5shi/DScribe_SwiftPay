import { MESSAGES } from '../constants/messages';
import {
  AMOUNT_LIMITS,
  CARDHOLDER_LIMITS,
  CARD_CONFIG,
  CARD_TYPES,
  EXPIRY_LIMITS,
} from '../constants/payment';
import {
  detectCardType,
  isValidCardLength,
  passesLuhn,
  stripNonDigits,
} from './cardUtils';

const NAME_ALLOWED_REGEX = /^[\p{L}\p{M} .'\-’]+$/u;
const HAS_LETTER_REGEX = /\p{L}/u;
const EXPIRY_FORMAT_REGEX = /^(\d{2})\/(\d{2})$/;
const AMOUNT_FORMAT_REGEX = /^(?:\d+|\d*\.\d+)$/;

/**
 * Validates cardholder name: 2-50 trimmed chars, letters from any language,
 * spaces, dots, apostrophes, and hyphens; rejects digits and whitespace-only.
 * @param {string} value
 * @returns {string} Error message or empty string when valid.
 */
export function validateCardholderName(value) {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) {
    return MESSAGES.VALIDATION.NAME_REQUIRED;
  }
  if (trimmed.length < CARDHOLDER_LIMITS.MIN_LENGTH) {
    return MESSAGES.VALIDATION.NAME_MIN(CARDHOLDER_LIMITS.MIN_LENGTH);
  }
  if (trimmed.length > CARDHOLDER_LIMITS.MAX_LENGTH) {
    return MESSAGES.VALIDATION.NAME_MAX(CARDHOLDER_LIMITS.MAX_LENGTH);
  }
  if (!NAME_ALLOWED_REGEX.test(trimmed) || !HAS_LETTER_REGEX.test(trimmed)) {
    return MESSAGES.VALIDATION.NAME_CHARS;
  }
  return '';
}

/**
 * Validates card number: supported brand, valid length, and Luhn check.
 * @param {string} value
 * @returns {string}
 */
export function validateCardNumber(value) {
  const digits = stripNonDigits(value);
  if (!digits) {
    return MESSAGES.VALIDATION.CARD_REQUIRED;
  }

  const cardType = detectCardType(digits);
  if (cardType === CARD_TYPES.UNKNOWN) {
    return MESSAGES.VALIDATION.CARD_UNSUPPORTED;
  }

  if (!isValidCardLength(digits, cardType)) {
    const expected = CARD_CONFIG[cardType].validLengths.join(' or ');
    return MESSAGES.VALIDATION.CARD_LENGTH(CARD_CONFIG[cardType].label, expected);
  }

  if (!passesLuhn(digits)) {
    return MESSAGES.VALIDATION.CARD_LUHN;
  }

  return '';
}

/**
 * Normalizes and formats expiry input (supports MM/YY, MM/YYYY paste, and 2-9 auto-prefix).
 * @param {string} rawValue
 * @param {string} [prevValue='']
 * @returns {string}
 */
export function formatExpiryInput(rawValue, prevValue = '') {
  const raw = String(rawValue ?? '');

  // Handle pasted MM/YYYY or M/YYYY
  const yyyyMatch = raw.trim().match(/^(\d{1,2})\s*\/\s*(\d{4})$/);
  if (yyyyMatch) {
    const month = yyyyMatch[1].padStart(2, '0');
    const year = yyyyMatch[2].slice(-2);
    return `${month}/${year}`;
  }

  const digits = stripNonDigits(raw).slice(0, 4);
  if (!digits) return '';

  // Auto-prefix single digit 2-9 -> 02/-09/ when typing forward
  const isDeleting = raw.length < prevValue.length;
  if (digits.length === 1 && !isDeleting && Number(digits) >= 2) {
    return `0${digits}/`;
  }

  if (digits.length === 2 && !isDeleting) {
    return `${digits}/`;
  }

  if (digits.length > 2) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  return digits;
}

/**
 * Handles Backspace when caret is immediately after the slash in MM/YY.
 * @param {string} value
 * @param {number} selectionStart
 * @returns {string | null}
 */
export function handleExpiryBackspace(value, selectionStart) {
  if (selectionStart === 3 && value[2] === '/') {
    return value.slice(0, 1) + value.slice(3);
  }
  return null;
}

/**
 * Validates expiry in MM/YY format against current month and 20-year horizon.
 * @param {string} value
 * @param {Date} [now=new Date()]
 * @returns {string}
 */
export function validateExpiry(value, now = new Date()) {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) {
    return MESSAGES.VALIDATION.EXPIRY_REQUIRED;
  }

  const match = trimmed.match(EXPIRY_FORMAT_REGEX);
  if (!match) {
    return MESSAGES.VALIDATION.EXPIRY_FORMAT;
  }

  const month = Number(match[1]);
  const shortYear = Number(match[2]);

  if (month < 1 || month > 12) {
    return MESSAGES.VALIDATION.EXPIRY_MONTH;
  }

  const currentYear = now.getFullYear();
  const currentCentury = Math.floor(currentYear / 100) * 100;
  let fullYear = currentCentury + shortYear;

  // Handle century boundary if current year is near 2099
  if (fullYear < currentYear - 50) {
    fullYear += 100;
  }

  const currentMonth = now.getMonth() + 1;
  const currentTotalMonths = currentYear * 12 + currentMonth;
  const expiryTotalMonths = fullYear * 12 + month;

  if (expiryTotalMonths < currentTotalMonths) {
    return MESSAGES.VALIDATION.EXPIRY_PAST;
  }

  if (expiryTotalMonths > currentTotalMonths + EXPIRY_LIMITS.MAX_YEARS_AHEAD * 12) {
    return MESSAGES.VALIDATION.EXPIRY_TOO_FAR(EXPIRY_LIMITS.MAX_YEARS_AHEAD);
  }

  return '';
}

/**
 * Validates CVV against the detected card type (4 digits for Amex, 3 otherwise).
 * @param {string} value
 * @param {import('../types/payment').CardType} cardType
 * @returns {string}
 */
export function validateCvv(value, cardType) {
  const digits = stripNonDigits(value);
  const requiredLength = CARD_CONFIG[cardType]?.cvvLength ?? 3;

  if (!digits) {
    return MESSAGES.VALIDATION.CVV_REQUIRED;
  }
  if (digits.length !== requiredLength) {
    const label = cardType === CARD_TYPES.AMEX ? 'Amex CVV' : 'CVV';
    return MESSAGES.VALIDATION.CVV_LENGTH(label, requiredLength);
  }
  return '';
}

/**
 * Sanitizes amount input so only digits and at most one decimal point remain.
 * Rejects signs, exponents, and non-numeric characters.
 * @param {string} rawValue
 * @returns {string}
 */
export function sanitizeAmountInput(rawValue) {
  const cleaned = String(rawValue ?? '').replace(/[^\d.]/g, '');
  const firstDot = cleaned.indexOf('.');
  if (firstDot === -1) return cleaned;

  const integerPart = cleaned.slice(0, firstDot);
  const decimalPart = cleaned.slice(firstDot + 1).replace(/\./g, '');
  return `${integerPart}.${decimalPart.slice(0, AMOUNT_LIMITS.MAX_DECIMALS)}`;
}

/**
 * Validates payment amount (> 0, <= 1,000,000, max 2 decimals).
 * @param {string} value
 * @returns {string}
 */
export function validateAmount(value) {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) {
    return MESSAGES.VALIDATION.AMOUNT_REQUIRED;
  }
  if (!AMOUNT_FORMAT_REGEX.test(trimmed)) {
    return MESSAGES.VALIDATION.AMOUNT_INVALID;
  }

  const parts = trimmed.split('.');
  if (parts[1] && parts[1].length > AMOUNT_LIMITS.MAX_DECIMALS) {
    return MESSAGES.VALIDATION.AMOUNT_DECIMALS(AMOUNT_LIMITS.MAX_DECIMALS);
  }

  const numeric = Number(trimmed);
  if (!Number.isFinite(numeric) || numeric <= AMOUNT_LIMITS.MIN) {
    return MESSAGES.VALIDATION.AMOUNT_POSITIVE;
  }
  if (numeric > AMOUNT_LIMITS.MAX) {
    return MESSAGES.VALIDATION.AMOUNT_MAX;
  }
  return '';
}

/**
 * Validates all payment form fields together.
 * @param {{ cardholderName: string, cardNumber: string, expiry: string, cvv: string, amount: string }} values
 * @returns {{ errors: Record<string, string>, isValid: boolean, cardType: import('../types/payment').CardType }}
 */
export function validatePaymentForm(values) {
  const cardType = detectCardType(values.cardNumber);
  const errors = {
    cardholderName: validateCardholderName(values.cardholderName),
    cardNumber: validateCardNumber(values.cardNumber),
    expiry: validateExpiry(values.expiry),
    cvv: validateCvv(values.cvv, cardType),
    amount: validateAmount(values.amount),
  };

  const isValid = Object.values(errors).every((err) => err === '');
  return { errors, isValid, cardType };
}
