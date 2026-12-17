import { Receipt } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../common/EmptyState';
import { TransactionItem } from './TransactionItem';

/**
 * List of persisted transactions or an empty state linking to checkout.
 * @param {{ transactions: import('../../types/payment').Transaction[] }} props
 */
export function TransactionHistory({ transactions }) {
  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={<Receipt className="h-6 w-6" aria-hidden="true" />}
        title="No transactions yet"
        description="Your simulated payment attempts will appear here once you submit a payment."
        action={
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#635BFF] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#5249e5]"
          >
            Make a payment
          </Link>
        }
      />
    );
  }

  return (
    <ul className="space-y-3" aria-label="Transaction history list">
      {transactions.map((tx) => (
        <TransactionItem key={tx.id} transaction={tx} />
      ))}
    </ul>
  );
}
