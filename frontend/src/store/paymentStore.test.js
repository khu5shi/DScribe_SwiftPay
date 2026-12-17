import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PAYMENT_STATUSES, TRANSACTION_STORAGE_KEY } from '../constants/payment';
import { usePaymentStore } from './paymentStore';

const validPayload = {
  cardholderName: 'Aarav Sharma',
  cardNumber: '4242424242424242',
  expiry: '12/28',
  cvv: '123',
  amountMinor: 150050,
  currency: 'INR',
  cardType: 'visa',
};

describe('paymentStore', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.localStorage.clear();
    usePaymentStore.getState()._resetForTests();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('aborts at 6s on slow gateway and sets isSlowRequest at 3s', async () => {
    const promise = usePaymentStore.getState().submitPayment(validPayload, { randomFn: () => 0.95 });

    expect(usePaymentStore.getState().status).toBe(PAYMENT_STATUSES.PROCESSING);
    expect(usePaymentStore.getState().isSlowRequest).toBe(false);

    await vi.advanceTimersByTimeAsync(3000);
    expect(usePaymentStore.getState().isSlowRequest).toBe(true);

    await vi.advanceTimersByTimeAsync(3000);
    await promise;

    const state = usePaymentStore.getState();
    expect(state.status).toBe(PAYMENT_STATUSES.TIMEOUT);
    expect(state.attemptCount).toBe(1);
    expect(state.isSlowRequest).toBe(false);
    expect(state.inMemoryPayload).not.toBeNull();
  });

  it('enforces 3-attempt limit, reuses one transaction ID, and clears payload on 3rd failure', async () => {
    // Attempt 1 -> fail
    const p1 = usePaymentStore.getState().submitPayment(validPayload, { randomFn: () => 0.7 });
    await vi.advanceTimersByTimeAsync(2000);
    await p1;

    const txId = usePaymentStore.getState().currentTransactionId;
    expect(txId).toBeTruthy();
    expect(usePaymentStore.getState().attemptCount).toBe(1);
    expect(usePaymentStore.getState().status).toBe(PAYMENT_STATUSES.FAILED);

    // Attempt 2 -> fail
    const p2 = usePaymentStore.getState().retryPayment({ randomFn: () => 0.7 });
    await vi.advanceTimersByTimeAsync(2000);
    await p2;
    expect(usePaymentStore.getState().attemptCount).toBe(2);
    expect(usePaymentStore.getState().history).toHaveLength(1);

    // Attempt 3 -> fail, payload cleared, further retry ignored
    const p3 = usePaymentStore.getState().retryPayment({ randomFn: () => 0.7 });
    await vi.advanceTimersByTimeAsync(2000);
    await p3;

    const state = usePaymentStore.getState();
    expect(state.attemptCount).toBe(3);
    expect(state.inMemoryPayload).toBeNull();
    expect(state.history).toHaveLength(1);
    expect(state.history[0].id).toBe(txId);
    expect(state.history[0].attempts).toBe(3);

    // 4th attempt should be ignored
    await usePaymentStore.getState().retryPayment({ randomFn: () => 0.1 });
    expect(usePaymentStore.getState().attemptCount).toBe(3);
  });

  it('ignores double-submit while processing and clears payload on success', async () => {
    const p1 = usePaymentStore.getState().submitPayment(validPayload, { randomFn: () => 0.1 });
    const p2 = usePaymentStore.getState().submitPayment(validPayload, { randomFn: () => 0.1 });

    await vi.advanceTimersByTimeAsync(2000);
    await Promise.all([p1, p2]);

    const state = usePaymentStore.getState();
    expect(state.status).toBe(PAYMENT_STATUSES.SUCCESS);
    expect(state.history).toHaveLength(1);
    expect(state.inMemoryPayload).toBeNull();

    const stored = window.localStorage.getItem(TRANSACTION_STORAGE_KEY);
    expect(stored).not.toContain('123');
    expect(stored).not.toContain('4242424242424242');
  });

  it('marks payment as failed with network message when connection is lost mid-flight', async () => {
    const p1 = usePaymentStore.getState().submitPayment(validPayload, { randomFn: () => 0.9 });
    await vi.advanceTimersByTimeAsync(1000);
    usePaymentStore.getState().handleConnectionLost();
    await p1;

    const state = usePaymentStore.getState();
    expect(state.status).toBe(PAYMENT_STATUSES.FAILED);
    expect(state.errorMessage).toMatch(/connection was lost/i);
    expect(state.attemptCount).toBe(1);
  });

  it('still completes payment and sets storageWarning when localStorage throws', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    const p1 = usePaymentStore.getState().submitPayment(validPayload, { randomFn: () => 0.1 });
    await vi.advanceTimersByTimeAsync(2000);
    await p1;

    const state = usePaymentStore.getState();
    expect(state.status).toBe(PAYMENT_STATUSES.SUCCESS);
    expect(state.storageWarning).toBe(true);
  });
});
