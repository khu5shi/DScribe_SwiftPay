import { CARD_CONFIG, CARD_TYPES } from '../constants/payment';

/**
 * Strips all non-digit characters from a string.
 * @param {string} value
 * @returns {string}
 */
export function stripNonDigits(value) {
  return String(value ?? '').replace(/\D/g, '');
}

/**
 * Detects card network as soon as the prefix uniquely identifies it.
 * @param {string} cardNumber
 * @returns {import('../types/payment').CardType}
 */
export function detectCardType(cardNumber) {
  const digits = stripNonDigits(cardNumber);
  if (!digits) return CARD_TYPES.UNKNOWN;

  if (digits.startsWith('4')) {
    return CARD_TYPES.VISA;
  }

  if (digits.startsWith('34') || digits.startsWith('37')) {
    return CARD_TYPES.AMEX;
  }

  if (digits.length >= 2) {
    const firstTwo = Number(digits.slice(0, 2));
    if (firstTwo >= 51 && firstTwo <= 55) {
      return CARD_TYPES.MASTERCARD;
    }
  }

  if (digits.length >= 4) {
    const firstFour = Number(digits.slice(0, 4));
    if (firstFour >= 2221 && firstFour <= 2720) {
      return CARD_TYPES.MASTERCARD;
    }
  }

  return CARD_TYPES.UNKNOWN;
}

/**
 * Checks whether the digit count is valid for the detected card type.
 * @param {string} digits
 * @param {import('../types/payment').CardType} cardType
 * @returns {boolean}
 */
export function isValidCardLength(digits, cardType) {
  const config = CARD_CONFIG[cardType];
  if (!config || config.validLengths.length === 0) return false;
  return config.validLengths.includes(digits.length);
}

/**
 * Validates a digit-only card number using the Luhn algorithm.
 * @param {string} cardNumber
 * @returns {boolean}
 */
export function passesLuhn(cardNumber) {
  const digits = stripNonDigits(cardNumber);
  if (digits.length === 0) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/**
 * Formats card digits in groups of four (including Amex, per assignment).
 * @param {string} value
 * @returns {string}
 */
export function formatCardNumber(value) {
  const rawDigits = stripNonDigits(value);
  const cardType = detectCardType(rawDigits);
  const maxLength = CARD_CONFIG[cardType]?.maxLength ?? 19;
  const digits = rawDigits.slice(0, maxLength);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

/**
 * Formats a card number input while preserving the caret position across spaces.
 * @param {string} rawValue
 * @param {number | null} selectionStart
 * @returns {{ formatted: string, caretPosition: number }}
 */
export function applyCardNumberInput(rawValue, selectionStart) {
  const caret = typeof selectionStart === 'number' ? selectionStart : rawValue.length;
  const digitsBeforeCaret = stripNonDigits(rawValue.slice(0, caret)).length;
  const formatted = formatCardNumber(rawValue);

  if (digitsBeforeCaret === 0) {
    return { formatted, caretPosition: 0 };
  }

  let seenDigits = 0;
  let caretPosition = formatted.length;
  for (let i = 0; i < formatted.length; i += 1) {
    if (/\d/.test(formatted[i])) {
      seenDigits += 1;
      if (seenDigits === digitsBeforeCaret) {
        caretPosition = i + 1;
        break;
      }
    }
  }

  return { formatted, caretPosition };
}

/**
 * Handles Backspace when the caret is immediately after a formatting space.
 * Removes the digit before the space and returns the updated value and caret.
 * @param {string} formattedValue
 * @param {number} selectionStart
 * @returns {{ formatted: string, caretPosition: number } | null}
 */
export function handleCardBackspace(formattedValue, selectionStart) {
  if (selectionStart <= 1 || formattedValue[selectionStart - 1] !== ' ') {
    return null;
  }

  const nextRaw =
    formattedValue.slice(0, selectionStart - 2) + formattedValue.slice(selectionStart);
  return applyCardNumberInput(nextRaw, selectionStart - 2);
}

/**
 * Extracts the last 4 digits of a card number.
 * @param {string} cardNumber
 * @returns {string}
 */
export function getLast4(cardNumber) {
  const digits = stripNonDigits(cardNumber);
  return digits.slice(-4);
}

/**
 * Masks a card number using its last 4 digits.
 * @param {string} last4
 * @returns {string}
 */
export function maskCardNumber(last4) {
  const safeLast4 = stripNonDigits(last4).slice(-4).padStart(4, '•');
  return `•••• •••• •••• ${safeLast4}`;
}
