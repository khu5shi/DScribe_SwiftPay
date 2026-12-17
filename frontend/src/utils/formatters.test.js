import { describe, it, expect } from 'vitest';
import { formatCurrency, toMinorUnits } from './formatters';
import { isOlderThan } from './dateUtils';

describe('formatters and dateUtils', () => {
  it('converts decimal strings to integer minor units without float drift', () => {
    expect(toMinorUnits('19.99')).toBe(1999);
    expect(toMinorUnits('100.5')).toBe(10050);
    expect(toMinorUnits('1000000')).toBe(100000000);
  });

  it('formats INR and USD with Intl.NumberFormat', () => {
    const inr = formatCurrency(150050, 'INR');
    const usd = formatCurrency(150050, 'USD');
    expect(inr).toContain('1,500.50');
    expect(usd).toContain('$1,500.50');
  });

  it('detects stale timestamps accurately', () => {
    const now = Date.UTC(2026, 0, 1, 12, 0, 15);
    const oldTs = new Date(Date.UTC(2026, 0, 1, 12, 0, 0)).toISOString();
    const freshTs = new Date(Date.UTC(2026, 0, 1, 12, 0, 10)).toISOString();
    expect(isOlderThan(oldTs, 10000, now)).toBe(true);
    expect(isOlderThan(freshTs, 10000, now)).toBe(false);
  });
});
