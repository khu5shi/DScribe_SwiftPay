import { create } from 'zustand';
import { MESSAGES } from '../constants/messages';
import {
  GATEWAY_ABORT_TIMEOUT_MS,
  MAX_PAYMENT_ATTEMPTS,
  PAYMENT_STATUSES,
  SLOW_REQUEST_THRESHOLD_MS,
} from '../constants/payment';
import { processPayment } from '../services/mockGateway';
import { loadTransactions, upsertTransaction } from '../services/transactionService';
import { getLast4 } from '../utils/cardUtils';
import { generateTransactionId } from '../utils/id';
import {
  validateAmount,
  validateCardNumber,
  validateCardholderName,
  validateCvv,
  validateExpiry,
} from '../utils/validators';

let activeController = null;
let activeAbortReason = null; // 'timeout' | 'offline' | null
let activeAbortTimer = null;
let activeSlowTimer = null;
let activeAttemptToken = 0;

function clearActiveTimers() {
  if (activeAbortTimer !== null) {
    clearTimeout(activeAbortTimer);
    activeAbortTimer = null;
  }
  if (activeSlowTimer !== null) {
    clearTimeout(activeSlowTimer);
    activeSlowTimer = null;
  }
}

function isPayloadValid(payload) {
  if (!payload) return false;
  if (validateCardholderName(payload.cardholderName)) return false;
  if (validateCardNumber(payload.cardNumber)) return false;
  if (validateExpiry(payload.expiry)) return false;
  if (validateCvv(payload.cvv, payload.cardType)) return false;
  if (typeof payload.amountMinor !== 'number' || payload.amountMinor <= 0) return false;
  if (validateAmount(String(payload.amountMinor / 100))) return false;
  return true;
}

function buildTransactionRecord(payload, status, attempts, failureReason, existingCreatedAt) {
  const nowIso = new Date().toISOString();
  return {
    id: payload.transactionId,
    amountMinor: payload.amountMinor,
    currency: payload.currency,
    status,
    attempts,
    cardType: payload.cardType,
    last4: getLast4(payload.cardNumber),
    cardholderName: payload.cardholderName,
    failureReason: failureReason ?? null,
    createdAt: existingCreatedAt ?? nowIso,
    updatedAt: nowIso,
  };
}

const initialLoad =
  typeof window !== 'undefined'
    ? loadTransactions()
    : { transactions: [], storageError: false, hasFreshProcessing: false };

export const usePaymentStore = create((set, get) => {
  const executeGatewayAttempt = async (payload, attemptNumber, existingCreatedAt, gatewayOptions) => {
    clearActiveTimers();
    if (activeController) {
      activeController.abort();
    }

    const controller = new AbortController();
    activeController = controller;
    activeAbortReason = null;
    activeAttemptToken += 1;
    const attemptToken = activeAttemptToken;

    activeSlowTimer = setTimeout(() => {
      if (attemptToken === activeAttemptToken) {
        set({ isSlowRequest: true });
      }
    }, SLOW_REQUEST_THRESHOLD_MS);

    activeAbortTimer = setTimeout(() => {
      activeAbortReason = 'timeout';
      controller.abort();
    }, GATEWAY_ABORT_TIMEOUT_MS);

    try {
      const result = await processPayment(payload, controller.signal, gatewayOptions);

      // Ignore stale responses if a newer attempt has started
      if (attemptToken !== activeAttemptToken) return;

      clearActiveTimers();
      activeController = null;

      if (result.ok) {
        const record = buildTransactionRecord(
          payload,
          PAYMENT_STATUSES.SUCCESS,
          attemptNumber,
          null,
          existingCreatedAt
        );
        const { transactions, storageError } = upsertTransaction(record);
        set({
          status: PAYMENT_STATUSES.SUCCESS,
          errorMessage: null,
          isSlowRequest: false,
          inMemoryPayload: null,
          history: transactions,
          storageWarning: storageError,
        });
        return;
      }

      const friendlyReason = result.reason || MESSAGES.FAILED.DEFAULT_REASON;
      const record = buildTransactionRecord(
        payload,
        PAYMENT_STATUSES.FAILED,
        attemptNumber,
        friendlyReason,
        existingCreatedAt
      );
      const { transactions, storageError } = upsertTransaction(record);
      const exhausted = attemptNumber >= MAX_PAYMENT_ATTEMPTS;

      set({
        status: PAYMENT_STATUSES.FAILED,
        errorMessage: friendlyReason,
        isSlowRequest: false,
        inMemoryPayload: exhausted ? null : get().inMemoryPayload,
        history: transactions,
        storageWarning: storageError,
      });
    } catch (error) {
      if (attemptToken !== activeAttemptToken) return;

      clearActiveTimers();
      activeController = null;

      const isAbort = error?.name === 'AbortError';
      const exhausted = attemptNumber >= MAX_PAYMENT_ATTEMPTS;

      if (isAbort && activeAbortReason === 'timeout') {
        const timeoutMsg = MESSAGES.TIMEOUT.DEFAULT;
        const record = buildTransactionRecord(
          payload,
          PAYMENT_STATUSES.TIMEOUT,
          attemptNumber,
          timeoutMsg,
          existingCreatedAt
        );
        const { transactions, storageError } = upsertTransaction(record);
        set({
          status: PAYMENT_STATUSES.TIMEOUT,
          errorMessage: timeoutMsg,
          isSlowRequest: false,
          inMemoryPayload: exhausted ? null : get().inMemoryPayload,
          history: transactions,
          storageWarning: storageError,
        });
        return;
      }

      const networkMsg =
        isAbort && activeAbortReason === 'offline'
          ? MESSAGES.FAILED.CONNECTION_LOST
          : MESSAGES.FAILED.NETWORK;

      const record = buildTransactionRecord(
        payload,
        PAYMENT_STATUSES.FAILED,
        attemptNumber,
        networkMsg,
        existingCreatedAt
      );
      const { transactions, storageError } = upsertTransaction(record);
      set({
        status: PAYMENT_STATUSES.FAILED,
        errorMessage: networkMsg,
        isSlowRequest: false,
        inMemoryPayload: exhausted ? null : get().inMemoryPayload,
        history: transactions,
        storageWarning: storageError,
      });
    }
  };

  return {
    status: PAYMENT_STATUSES.IDLE,
    currentTransactionId: null,
    attemptCount: 0,
    errorMessage: null,
    isSlowRequest: false,
    storageWarning: initialLoad.storageError,
    hasFreshProcessing: initialLoad.hasFreshProcessing,
    history: initialLoad.transactions,
    inMemoryPayload: null,

    /**
     * Starts a new payment from idle state.
     * @param {Omit<import('../types/payment').PaymentPayload, 'transactionId'>} rawPayload
     * @param {{ randomFn?: () => number }} [gatewayOptions]
     */
    submitPayment: async (rawPayload, gatewayOptions) => {
      const state = get();
      if (state.status !== PAYMENT_STATUSES.IDLE) return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      if (!isPayloadValid(rawPayload)) {
        set({
          status: PAYMENT_STATUSES.FAILED,
          errorMessage: MESSAGES.FAILED.INVALID_PAYLOAD,
        });
        return;
      }

      const transactionId = generateTransactionId();
      /** @type {import('../types/payment').PaymentPayload} */
      const payload = { ...rawPayload, transactionId };
      const processingRecord = buildTransactionRecord(
        payload,
        PAYMENT_STATUSES.PROCESSING,
        1,
        null
      );
      const { transactions, storageError } = upsertTransaction(processingRecord);

      set({
        status: PAYMENT_STATUSES.PROCESSING,
        currentTransactionId: transactionId,
        attemptCount: 1,
        errorMessage: null,
        isSlowRequest: false,
        inMemoryPayload: payload,
        history: transactions,
        storageWarning: storageError,
      });

      await executeGatewayAttempt(payload, 1, processingRecord.createdAt, gatewayOptions);
    },

    /**
     * Retries a failed or timed-out payment using the same transaction ID.
     * @param {{ randomFn?: () => number }} [gatewayOptions]
     */
    retryPayment: async (gatewayOptions) => {
      const state = get();
      const canRetryStatus =
        state.status === PAYMENT_STATUSES.FAILED || state.status === PAYMENT_STATUSES.TIMEOUT;

      if (!canRetryStatus) return;
      if (state.attemptCount >= MAX_PAYMENT_ATTEMPTS) return;
      if (!state.inMemoryPayload) return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

      const nextAttempt = state.attemptCount + 1;
      const existing = state.history.find((tx) => tx.id === state.inMemoryPayload.transactionId);
      const processingRecord = buildTransactionRecord(
        state.inMemoryPayload,
        PAYMENT_STATUSES.PROCESSING,
        nextAttempt,
        null,
        existing?.createdAt
      );
      const { transactions, storageError } = upsertTransaction(processingRecord);

      set({
        status: PAYMENT_STATUSES.PROCESSING,
        attemptCount: nextAttempt,
        errorMessage: null,
        isSlowRequest: false,
        history: transactions,
        storageWarning: storageError,
      });

      await executeGatewayAttempt(
        state.inMemoryPayload,
        nextAttempt,
        processingRecord.createdAt,
        gatewayOptions
      );
    },

    /**
     * Resets checkout back to idle for a brand new payment.
     */
    newPayment: () => {
      const state = get();
      if (state.status === PAYMENT_STATUSES.PROCESSING) return;

      clearActiveTimers();
      set({
        status: PAYMENT_STATUSES.IDLE,
        currentTransactionId: null,
        attemptCount: 0,
        errorMessage: null,
        isSlowRequest: false,
        inMemoryPayload: null,
      });
    },

    /**
     * Aborts an in-flight payment if network connectivity drops during processing.
     */
    handleConnectionLost: () => {
      if (get().status !== PAYMENT_STATUSES.PROCESSING || !activeController) return;
      activeAbortReason = 'offline';
      activeController.abort();
    },

    /**
     * Reloads and reconciles history from localStorage (used on storage events / recheck).
     */
    syncFromStorage: () => {
      const loaded = loadTransactions();
      set({
        history: loaded.transactions,
        storageWarning: loaded.storageError,
        hasFreshProcessing: loaded.hasFreshProcessing,
      });
    },

    /**
     * Resets store state for unit tests.
     */
    _resetForTests: () => {
      clearActiveTimers();
      if (activeController) {
        activeController.abort();
        activeController = null;
      }
      activeAbortReason = null;
      activeAttemptToken += 1;
      set({
        status: PAYMENT_STATUSES.IDLE,
        currentTransactionId: null,
        attemptCount: 0,
        errorMessage: null,
        isSlowRequest: false,
        storageWarning: false,
        hasFreshProcessing: false,
        history: [],
        inMemoryPayload: null,
      });
    },
  };
});
