import { MESSAGES } from '../constants/messages';
import {
  PAYMENT_STATUSES,
  STALE_PROCESSING_THRESHOLD_MS,
  TRANSACTION_STORAGE_KEY,
} from '../constants/payment';
import { isOlderThan } from '../utils/dateUtils';

const VALID_STATUSES = new Set(Object.values(PAYMENT_STATUSES));

function isValidTransactionShape(record) {
  if (!record || typeof record !== 'object') return false;
  if (typeof record.id !== 'string' || !record.id) return false;
  if (typeof record.amountMinor !== 'number' || !Number.isFinite(record.amountMinor)) return false;
  if (record.currency !== 'INR' && record.currency !== 'USD') return false;
  if (!VALID_STATUSES.has(record.status)) return false;
  if (typeof record.attempts !== 'number' || record.attempts < 1) return false;
  if (typeof record.last4 !== 'string') return false;
  if (typeof record.cardholderName !== 'string') return false;
  if (typeof record.createdAt !== 'string' || typeof record.updatedAt !== 'string') return false;
  return true;
}

/**
 * Strips any sensitive fields so CVV and full card number are never persisted.
 * @param {import('../types/payment').Transaction} record
 * @returns {import('../types/payment').Transaction}
 */
function sanitizeTransaction(record) {
  return {
    id: record.id,
    amountMinor: record.amountMinor,
    currency: record.currency,
    status: record.status,
    attempts: record.attempts,
    cardType: record.cardType,
    last4: record.last4,
    cardholderName: record.cardholderName,
    failureReason: record.failureReason ?? null,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function sortByNewest(list) {
  return [...list].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

function readRawList() {
  try {
    const raw = window.localStorage.getItem(TRANSACTION_STORAGE_KEY);
    if (!raw) return { items: [], storageError: false };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { items: [], storageError: false };
    const validItems = parsed.filter(isValidTransactionShape).map(sanitizeTransaction);
    return { items: sortByNewest(validItems), storageError: false };
  } catch {
    return { items: [], storageError: isStorageBlocked() };
  }
}

function isStorageBlocked() {
  try {
    const probeKey = `${TRANSACTION_STORAGE_KEY}_probe`;
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return false;
  } catch {
    return true;
  }
}

function writeList(items) {
  try {
    const safeItems = sortByNewest(items).map(sanitizeTransaction);
    window.localStorage.setItem(TRANSACTION_STORAGE_KEY, JSON.stringify(safeItems));
    return { items: safeItems, storageError: false };
  } catch {
    return { items: sortByNewest(items).map(sanitizeTransaction), storageError: true };
  }
}

/**
 * Loads transactions from localStorage, skipping corrupt entries and marking
 * stale (>10s) processing records as interrupted timeouts.
 * @param {number} [nowMs=Date.now()]
 * @returns {{ transactions: import('../types/payment').Transaction[], storageError: boolean, hasFreshProcessing: boolean }}
 */
export function loadTransactions(nowMs = Date.now()) {
  const { items, storageError } = readRawList();
  let changed = false;
  let hasFreshProcessing = false;

  const reconciled = items.map((tx) => {
    if (tx.status !== PAYMENT_STATUSES.PROCESSING) {
      return tx;
    }

    if (isOlderThan(tx.updatedAt, STALE_PROCESSING_THRESHOLD_MS, nowMs)) {
      changed = true;
      return {
        ...tx,
        status: PAYMENT_STATUSES.TIMEOUT,
        failureReason: MESSAGES.TIMEOUT.INTERRUPTED,
        updatedAt: new Date(nowMs).toISOString(),
      };
    }

    hasFreshProcessing = true;
    return tx;
  });

  if (changed) {
    const written = writeList(reconciled);
    return {
      transactions: written.items,
      storageError: storageError || written.storageError,
      hasFreshProcessing,
    };
  }

  return { transactions: reconciled, storageError, hasFreshProcessing };
}

/**
 * Read-merge-writes a single transaction by ID so multi-tab updates do not overwrite each other.
 * @param {import('../types/payment').Transaction} record
 * @returns {{ transactions: import('../types/payment').Transaction[], storageError: boolean }}
 */
export function upsertTransaction(record) {
  const { items, storageError: readError } = readRawList();
  const safeRecord = sanitizeTransaction(record);
  const existingIndex = items.findIndex((item) => item.id === safeRecord.id);

  let nextItems;
  if (existingIndex >= 0) {
    nextItems = [...items];
    nextItems[existingIndex] = {
      ...safeRecord,
      createdAt: items[existingIndex].createdAt,
    };
  } else {
    nextItems = [safeRecord, ...items];
  }

  const written = writeList(nextItems);
  return {
    transactions: written.items,
    storageError: readError || written.storageError,
  };
}

/**
 * Looks up a single transaction by ID.
 * @param {string} id
 * @returns {import('../types/payment').Transaction | null}
 */
export function getTransactionById(id) {
  const { transactions } = loadTransactions();
  return transactions.find((tx) => tx.id === id) ?? null;
}
