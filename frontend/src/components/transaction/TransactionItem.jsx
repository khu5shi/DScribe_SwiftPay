import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { maskCardNumber } from '../../utils/cardUtils';
import { formatTimestamp } from '../../utils/dateUtils';
import { formatCardTypeLabel, formatCurrency } from '../../utils/formatters';
import { StatusBadge } from './StatusBadge';

/**
 * Single transaction history row rendered as a semantic link.
 * @param {{ transaction: import('../../types/payment').Transaction }} props
 */
export function TransactionItem({ transaction }) {
  return (
    <li>
      <Link
        to={`/history/${transaction.id}`}
        className="flex min-h-11 flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-[#635BFF]/40 hover:shadow sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-semibold text-slate-900">
              {formatCurrency(transaction.amountMinor, transaction.currency)}
            </span>
            <StatusBadge status={transaction.status} />
          </div>
          <p className="truncate font-mono text-xs text-slate-500">ID: {transaction.id}</p>
          <p className="text-xs text-slate-600">
            {formatCardTypeLabel(transaction.cardType)} {maskCardNumber(transaction.last4)} •{' '}
            {formatTimestamp(transaction.createdAt)}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#635BFF] sm:justify-end">
          <span>View details</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </div>
      </Link>
    </li>
  );
}
