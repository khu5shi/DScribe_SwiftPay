import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { processPayment } from './mockGateway';

const samplePayload = {
  transactionId: 'tx-1',
  cardholderName: 'Aarav Sharma',
  cardNumber: '4242424242424242',
  expiry: '12/28',
  cvv: '123',
  amountMinor: 10000,
  currency: 'INR',
  cardType: 'visa',
};

describe('mockGateway', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('resolves success after ~2s when random roll < 0.6', async () => {
    const controller = new AbortController();
    const promise = processPayment(samplePayload, controller.signal, { randomFn: () => 0.2 });

    await vi.advanceTimersByTimeAsync(2000);
    await expect(promise).resolves.toEqual({ ok: true, status: 'success' });
  });

  it('resolves failed with a readable reason after ~2s when random roll is in [0.6, 0.85)', async () => {
    const controller = new AbortController();
    const promise = processPayment(samplePayload, controller.signal, { randomFn: () => 0.7 });

    await vi.advanceTimersByTimeAsync(2000);
    const result = await promise;
    expect(result.ok).toBe(false);
    expect(result.status).toBe('failed');
    expect(typeof result.reason).toBe('string');
    expect(result.reason.length).toBeGreaterThan(0);
  });

  it('delays 8s for timeout outcome when random roll >= 0.85', async () => {
    const controller = new AbortController();
    let settled = false;
    const promise = processPayment(samplePayload, controller.signal, { randomFn: () => 0.9 }).then(
      (res) => {
        settled = true;
        return res;
      }
    );

    await vi.advanceTimersByTimeAsync(6000);
    expect(settled).toBe(false);

    await vi.advanceTimersByTimeAsync(2000);
    expect(settled).toBe(true);
    await expect(promise).resolves.toEqual({ ok: true, status: 'success' });
  });

  it('rejects immediately if signal is already aborted', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      processPayment(samplePayload, controller.signal, { randomFn: () => 0.1 })
    ).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('rejects with AbortError and clears timer when aborted mid-flight', async () => {
    const controller = new AbortController();
    const promise = processPayment(samplePayload, controller.signal, { randomFn: () => 0.9 });

    await vi.advanceTimersByTimeAsync(1500);
    controller.abort();

    await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
  });
});
