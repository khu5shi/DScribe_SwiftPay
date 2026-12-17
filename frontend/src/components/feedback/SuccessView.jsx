import { CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MESSAGES } from '../../constants/messages';
import { MAX_PAYMENT_ATTEMPTS } from '../../constants/payment';
import { maskCardNumber } from '../../utils/cardUtils';
import { formatTimestamp } from '../../utils/dateUtils';
import { formatCardTypeLabel, formatCurrency } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

/**
 * Payment success receipt view.
 */
export function SuccessView({
  headingRef,
  transaction,
  subtitleMessage = MESSAGES.SUCCESS.SUBTITLE,
  onNewPayment,
}) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-[#16A36A]">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>

        <Badge variant="success">Payment confirmed</Badge>

        <h2
          ref={headingRef}
          tabIndex={-1}
          className="mt-3 text-xl font-semibold text-[#172554]"
        >
          Payment successful
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">{subtitleMessage}</p>
      </div>

      {transaction ? (
        <dl className="mt-6 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm">
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-slate-600">Amount paid</dt>
            <dd className="font-semibold text-slate-900">
              {formatCurrency(transaction.amountMinor, transaction.currency)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-slate-600">Transaction ID</dt>
            <dd className="truncate font-mono text-xs text-slate-800">{transaction.id}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-slate-600">Card</dt>
            <dd className="font-mono text-xs text-slate-800">
              {formatCardTypeLabel(transaction.cardType)} {maskCardNumber(transaction.last4)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-slate-600">Time</dt>
            <dd className="text-slate-800">{formatTimestamp(transaction.updatedAt)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-slate-600">Attempts</dt>
            <dd className="text-slate-800">
              {transaction.attempts} of {MAX_PAYMENT_ATTEMPTS}
            </dd>
          </div>
        </dl>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button onClick={onNewPayment} fullWidth>
          New payment
        </Button>
        {transaction ? (
          <Link
            to={`/history/${transaction.id}`}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
          >
            View details
          </Link>
        ) : null}
      </div>
    </div>
  );
}
