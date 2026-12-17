import { describe, it, expect } from 'vitest';
import { CARD_TYPES } from '../constants/payment';
import {
  applyCardNumberInput,
  detectCardType,
  formatCardNumber,
  getLast4,
  handleCardBackspace,
  isValidCardLength,
  maskCardNumber,
  passesLuhn,
} from './cardUtils';

describe('cardUtils', () => {
  describe('detectCardType', () => {
    it('detects Visa as soon as prefix is 4', () => {
      expect(detectCardType('4')).toBe(CARD_TYPES.VISA);
      expect(detectCardType('4242')).toBe(CARD_TYPES.VISA);
    });

    it('detects Mastercard for 51-55 and 2221-2720 ranges', () => {
      expect(detectCardType('51')).toBe(CARD_TYPES.MASTERCARD);
      expect(detectCardType('55')).toBe(CARD_TYPES.MASTERCARD);
      expect(detectCardType('50')).toBe(CARD_TYPES.UNKNOWN);
      expect(detectCardType('56')).toBe(CARD_TYPES.UNKNOWN);

      expect(detectCardType('2221')).toBe(CARD_TYPES.MASTERCARD);
      expect(detectCardType('2720')).toBe(CARD_TYPES.MASTERCARD);
      expect(detectCardType('2220')).toBe(CARD_TYPES.UNKNOWN);
      expect(detectCardType('2721')).toBe(CARD_TYPES.UNKNOWN);
    });

    it('detects Amex for 34 and 37', () => {
      expect(detectCardType('34')).toBe(CARD_TYPES.AMEX);
      expect(detectCardType('37')).toBe(CARD_TYPES.AMEX);
      expect(detectCardType('35')).toBe(CARD_TYPES.UNKNOWN);
    });

    it('returns unknown for empty or unsupported prefixes', () => {
      expect(detectCardType('')).toBe(CARD_TYPES.UNKNOWN);
      expect(detectCardType('6011')).toBe(CARD_TYPES.UNKNOWN);
    });
  });

  describe('isValidCardLength', () => {
    it('validates Visa (13, 16, 19), Mastercard (16), and Amex (15)', () => {
      expect(isValidCardLength('4'.repeat(13), CARD_TYPES.VISA)).toBe(true);
      expect(isValidCardLength('4'.repeat(16), CARD_TYPES.VISA)).toBe(true);
      expect(isValidCardLength('4'.repeat(19), CARD_TYPES.VISA)).toBe(true);
      expect(isValidCardLength('4'.repeat(14), CARD_TYPES.VISA)).toBe(false);

      expect(isValidCardLength('5'.repeat(16), CARD_TYPES.MASTERCARD)).toBe(true);
      expect(isValidCardLength('5'.repeat(15), CARD_TYPES.MASTERCARD)).toBe(false);

      expect(isValidCardLength('3'.repeat(15), CARD_TYPES.AMEX)).toBe(true);
      expect(isValidCardLength('3'.repeat(16), CARD_TYPES.AMEX)).toBe(false);
    });
  });

  describe('passesLuhn', () => {
    it('passes valid Luhn numbers and rejects invalid ones', () => {
      expect(passesLuhn('4242 4242 4242 4242')).toBe(true);
      expect(passesLuhn('378282246310005')).toBe(true);
      expect(passesLuhn('5555555555554444')).toBe(true);
      expect(passesLuhn('4242 4242 4242 4243')).toBe(false);
      expect(passesLuhn('')).toBe(false);
    });
  });

  describe('formatCardNumber and caret helpers', () => {
    it('groups all cards in fours including Amex and handles pasted dashes/spaces', () => {
      expect(formatCardNumber('4242-4242-4242-4242')).toBe('4242 4242 4242 4242');
      expect(formatCardNumber('378282246310005')).toBe('3782 8224 6310 005');
      expect(formatCardNumber('4242424242424242424999')).toBe('4242 4242 4242 4242 424');
    });

    it('preserves caret position when editing in the middle', () => {
      const result = applyCardNumberInput('4212 4242 4242', 3);
      expect(result.formatted).toBe('4212 4242 4242');
      expect(result.caretPosition).toBe(3);
    });

    it('deletes the digit before a space on backspace across a space', () => {
      const result = handleCardBackspace('4242 4242', 5);
      expect(result).toEqual({ formatted: '4244 242', caretPosition: 3 });
      expect(handleCardBackspace('4242 4242', 4)).toBeNull();
    });
  });

  describe('getLast4 and maskCardNumber', () => {
    it('extracts last4 and masks safely', () => {
      expect(getLast4('4242 4242 4242 1234')).toBe('1234');
      expect(maskCardNumber('1234')).toBe('•••• •••• •••• 1234');
    });
  });
});
