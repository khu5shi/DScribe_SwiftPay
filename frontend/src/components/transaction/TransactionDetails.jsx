import { ArrowLeft, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MAX_PAYMENT_ATTEMPTS, PAYMENT_STATUSES } from '../../constants/payment';
import { maskCardNumber } from '../../utils/cardUtils';
import { formatTimestamp } from '../../utils/dateUtils';
import { formatCardTypeLabel, formatCurrency } from '../../utils/formatters';
import { StatusBadge } from './StatusBadge';

/**
 * Detailed view of a single transaction record.
 */
export function TransactionDetails({ transaction, canRetryInSession }) {
  const isRetryableOutcome =
    transaction.status === PAYMENT_STATUSES.FAILED ||
    transaction.status === PAYMENT_STATUSES.TIMEOUT;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">Amount</p>
            <p className="mt-1 text-2xl font-semibold text-[#172554]">
              {formatCurrency(transaction.amountMinor, transaction.currency)}
            </p>
          </div>
          <StatusBadge status={transaction.status} />
        </div>

        <dl className="mt-5 divide-y divide-slate-100 text-sm">
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-slate-600">Transaction ID</dt>
            <dd className="break-all font-mono text-xs text-slate-900">{transaction.id}</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-slate-600">Cardholder</dt>
            <dd className="font-medium text-slate-900">{transaction.cardholderName}</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-slate-600">Card</dt>
            <dd className="font-mono text-xs text-slate-900">
              {formatCardTypeLabel(transaction.cardType)} {maskCardNumber(transaction.last4)}
            </dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-slate-600">Attempts</dt>
            <dd className="text-slate-900">
              {transaction.attempts} of {MAX_PAYMENT_ATTEMPTS}
            </dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-slate-600">Created</dt>
            <dd className="text-slate-900">{formatTimestamp(transaction.createdAt)}</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-slate-600">Last updated</dt>
            <dd className="text-slate-900">{formatTimestamp(transaction.updatedAt)}</dd>
          </div>
          {transaction.failureReason ? (
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-slate-600">Failure reason</dt>
              <dd className="font-medium text-red-700">{transaction.failureReason}</dd>
            </div>
          ) : null}
        </dl>
      </div>

      {isRetryableOutcome && !canRetryInSession ? (
        <div
          role="note"
          className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-sm"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#635BFF]" aria-hidden="true" />
          <p>
            Retry is not offered here because full card details and CVV are kept only in memory
            for the active session and are never saved to storage. You can start a{' '}
            <Link to="/" className="font-medium text-[#635BFF] hover:underline">
              new payment
            </Link>{' '}
            at any time.
          </p>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Link
          to="/history"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to history</span>
        </Link>
        <Link
          to="/"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#635BFF] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#5249e5]"
        >
          Go to checkout
        </Link>
      </div>
    </div>
  );
}
