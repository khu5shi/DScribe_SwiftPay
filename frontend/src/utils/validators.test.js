import { describe, it, expect } from 'vitest';
import { CARD_TYPES } from '../constants/payment';
import {
  formatExpiryInput,
  handleExpiryBackspace,
  sanitizeAmountInput,
  validateAmount,
  validateCardholderName,
  validateCardNumber,
  validateCvv,
  validateExpiry,
} from './validators';

describe('validators', () => {
  describe('validateCardholderName', () => {
    it('accepts valid international names, dots, apostrophes, hyphens, and 2-50 chars', () => {
      expect(validateCardholderName('Al')).toBe('');
      expect(validateCardholderName('A'.repeat(50))).toBe('');
      expect(validateCardholderName("  José O'Connor-Smith Jr.  ")).toBe('');
      expect(validateCardholderName('आरव शर्मा')).toBe('');
    });

    it('rejects empty, whitespace-only, too short, too long, digits, and symbol-only', () => {
      expect(validateCardholderName('')).not.toBe('');
      expect(validateCardholderName('   ')).not.toBe('');
      expect(validateCardholderName('A')).not.toBe('');
      expect(validateCardholderName('A'.repeat(51))).not.toBe('');
      expect(validateCardholderName('John2 Doe')).not.toBe('');
      expect(validateCardholderName('...')).not.toBe('');
    });
  });

  describe('validateCardNumber', () => {
    it('accepts valid Visa (13/16/19), Mastercard (16), and Amex (15)', () => {
      expect(validateCardNumber('4242 4242 4242 4242')).toBe('');
      expect(validateCardNumber('5555 5555 5555 4444')).toBe('');
      expect(validateCardNumber('3782 8224 6310 005')).toBe('');
    });

    it('rejects unsupported cards, wrong lengths, and Luhn failures', () => {
      expect(validateCardNumber('')).not.toBe('');
      expect(validateCardNumber('6011 1111 1111 1117')).toContain('Visa, Mastercard, or Amex');
      expect(validateCardNumber('4242 4242 4242')).not.toBe('');
      expect(validateCardNumber('4242 4242 4242 4243')).toContain('failed validation');
    });
  });

  describe('expiry helpers and validateExpiry', () => {
    const fixedNow = new Date(2026, 11, 17); // Dec 2026

    it('formats 2-9 as 02-09 and parses pasted MM/YYYY', () => {
      expect(formatExpiryInput('2', '')).toBe('02/');
      expect(formatExpiryInput('08/2028', '')).toBe('08/28');
      expect(formatExpiryInput('8/2028', '')).toBe('08/28');
      expect(handleExpiryBackspace('08/28', 3)).toBe('028');
    });

    it('accepts current month and up to 20 years ahead; rejects past and >20 years', () => {
      expect(validateExpiry('12/26', fixedNow)).toBe('');
      expect(validateExpiry('11/26', fixedNow)).not.toBe('');
      expect(validateExpiry('12/46', fixedNow)).toBe('');
      expect(validateExpiry('01/47', fixedNow)).not.toBe('');
      expect(validateExpiry('13/28', fixedNow)).not.toBe('');
      expect(validateExpiry('00/28', fixedNow)).not.toBe('');
    });
  });

  describe('validateCvv', () => {
    it('requires 3 digits for Visa/Mastercard and 4 digits for Amex', () => {
      expect(validateCvv('123', CARD_TYPES.VISA)).toBe('');
      expect(validateCvv('1234', CARD_TYPES.VISA)).not.toBe('');
      expect(validateCvv('1234', CARD_TYPES.AMEX)).toBe('');
      expect(validateCvv('123', CARD_TYPES.AMEX)).not.toBe('');
    });
  });

  describe('sanitizeAmountInput and validateAmount', () => {
    it('strips signs, exponents, extra dots, and limits to 2 decimals', () => {
      expect(sanitizeAmountInput('-12e3.45.67')).toBe('123.45');
      expect(sanitizeAmountInput('abc100.5xyz')).toBe('100.5');
    });

    it('validates boundaries (> 0, <= 1,000,000, <= 2 decimals)', () => {
      expect(validateAmount('0')).not.toBe('');
      expect(validateAmount('0.00')).not.toBe('');
      expect(validateAmount('0.01')).toBe('');
      expect(validateAmount('1000000')).toBe('');
      expect(validateAmount('1000000.00')).toBe('');
      expect(validateAmount('1000000.01')).not.toBe('');
      expect(validateAmount('10.123')).not.toBe('');
    });
  });
});
