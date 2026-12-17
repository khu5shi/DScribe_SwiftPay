import { describe, it, expect, beforeEach } from 'vitest';
import { TRANSACTION_STORAGE_KEY } from '../constants/payment';
import { loadTransactions, upsertTransaction } from './transactionService';

describe('transactionService', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('skips corrupted JSON and wrong-shaped records without crashing', () => {
    window.localStorage.setItem(TRANSACTION_STORAGE_KEY, '{not-valid-json');
    expect(loadTransactions().transactions).toEqual([]);

    window.localStorage.setItem(
      TRANSACTION_STORAGE_KEY,
      JSON.stringify([
        { bad: true },
        {
          id: 'tx-valid',
          amountMinor: 5000,
          currency: 'INR',
          status: 'success',
          attempts: 1,
          cardType: 'visa',
          last4: '4242',
          cardholderName: 'Aarav',
          failureReason: null,
          createdAt: '2026-12-17T10:00:00.000Z',
          updatedAt: '2026-12-17T10:00:02.000Z',
        },
      ])
    );
    const { transactions } = loadTransactions();
    expect(transactions).toHaveLength(1);
    expect(transactions[0].id).toBe('tx-valid');
  });

  it('reconciles stale (>10s) processing records as interrupted timeout and leaves newer ones', () => {
    const now = Date.UTC(2026, 11, 17, 12, 0, 20);
    window.localStorage.setItem(
      TRANSACTION_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'tx-stale',
          amountMinor: 1000,
          currency: 'USD',
          status: 'processing',
          attempts: 1,
          cardType: 'visa',
          last4: '4242',
          cardholderName: 'Aarav',
          failureReason: null,
          createdAt: new Date(now - 15000).toISOString(),
          updatedAt: new Date(now - 15000).toISOString(),
        },
        {
          id: 'tx-fresh',
          amountMinor: 2000,
          currency: 'USD',
          status: 'processing',
          attempts: 1,
          cardType: 'visa',
          last4: '4242',
          cardholderName: 'Aarav',
          failureReason: null,
          createdAt: new Date(now - 3000).toISOString(),
          updatedAt: new Date(now - 3000).toISOString(),
        },
      ])
    );

    const { transactions, hasFreshProcessing } = loadTransactions(now);
    const stale = transactions.find((t) => t.id === 'tx-stale');
    const fresh = transactions.find((t) => t.id === 'tx-fresh');

    expect(stale.status).toBe('timeout');
    expect(stale.failureReason).toMatch(/interrupted/i);
    expect(fresh.status).toBe('processing');
    expect(hasFreshProcessing).toBe(true);
  });

  it('never persists cvv or full cardNumber in localStorage', () => {
    upsertTransaction({
      id: 'tx-1',
      amountMinor: 10000,
      currency: 'INR',
      status: 'success',
      attempts: 1,
      cardType: 'visa',
      last4: '4242',
      cardholderName: 'Aarav',
      cvv: '999',
      cardNumber: '4242424242424242',
      failureReason: null,
      createdAt: '2026-12-17T10:00:00.000Z',
      updatedAt: '2026-12-17T10:00:02.000Z',
    });

    const raw = window.localStorage.getItem(TRANSACTION_STORAGE_KEY);
    expect(raw).not.toContain('999');
    expect(raw).not.toContain('4242424242424242');
  });
});
