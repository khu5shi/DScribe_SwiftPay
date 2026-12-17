import {
  FAILURE_REASONS,
  GATEWAY_PROBABILITIES,
  GATEWAY_RESPONSE_DELAY_MS,
  GATEWAY_TIMEOUT_RESPONSE_MS,
} from '../constants/payment';

function createAbortError() {
  return new DOMException('The payment request was aborted.', 'AbortError');
}

function getDevForcedOutcome() {
  if (!import.meta.env?.DEV || typeof window === 'undefined') {
    return null;
  }
  const param = new URLSearchParams(window.location.search).get('gateway');
  if (param === 'success' || param === 'failed' || param === 'timeout') {
    return param;
  }
  return null;
}

function pickOutcome(randomFn) {
  const forced = getDevForcedOutcome();
  if (forced) return forced;

  const roll = randomFn();
  if (roll < GATEWAY_PROBABILITIES.SUCCESS) return 'success';
  if (roll < GATEWAY_PROBABILITIES.SUCCESS + GATEWAY_PROBABILITIES.FAILED) return 'failed';
  return 'timeout';
}

/**
 * Simulates a payment gateway request with randomized success (60%),
 * failure (25%), and slow-timeout (15%, 8s) outcomes.
 *
 * @param {import('../types/payment').PaymentPayload} _payload
 * @param {AbortSignal} [signal]
 * @param {{ randomFn?: () => number }} [options]
 * @returns {Promise<import('../types/payment').GatewayResult>}
 */
export function processPayment(_payload, signal, options = {}) {
  const randomFn = options.randomFn ?? Math.random;

  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }

  const outcome = pickOutcome(randomFn);
  const delayMs =
    outcome === 'timeout' ? GATEWAY_TIMEOUT_RESPONSE_MS : GATEWAY_RESPONSE_DELAY_MS;

  return new Promise((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
    };

    const onAbort = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timerId);
      cleanup();
      reject(createAbortError());
    };

    const timerId = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();

      if (outcome === 'failed') {
        const reasonIndex = Math.floor(randomFn() * FAILURE_REASONS.length) % FAILURE_REASONS.length;
        resolve({
          ok: false,
          status: 'failed',
          reason: FAILURE_REASONS[reasonIndex],
        });
        return;
      }

      resolve({ ok: true, status: 'success' });
    }, delayMs);

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}
