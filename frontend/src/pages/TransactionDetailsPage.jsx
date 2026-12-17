import { SearchX } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { TransactionDetails } from '../components/transaction/TransactionDetails';
import { usePaymentStore } from '../store/paymentStore';

/**
 * Single transaction details page with not-found fallback for unknown IDs.
 */
export function TransactionDetailsPage() {
  const { id } = useParams();
  const history = usePaymentStore((s) => s.history);
  const currentTransactionId = usePaymentStore((s) => s.currentTransactionId);
  const hasInMemoryPayload = usePaymentStore((s) => Boolean(s.inMemoryPayload));

  const transaction = history.find((tx) => tx.id === id) ?? null;
  const canRetryInSession =
    Boolean(transaction) && transaction.id === currentTransactionId && hasInMemoryPayload;

  return (
    <section aria-labelledby="details-heading">
      <div className="mb-6">
        <h1 id="details-heading" tabIndex={-1} className="text-2xl font-semibold text-[#172554]">
          Transaction Details
        </h1>
      </div>

      {transaction ? (
        <TransactionDetails
          transaction={transaction}
          canRetryInSession={canRetryInSession}
        />
      ) : (
        <EmptyState
          icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
          title="Transaction not found"
          description={`No saved transaction matches ID "${id}".`}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/history"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
              >
                Back to history
              </Link>
              <Link
                to="/"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#635BFF] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#5249e5]"
              >
                Go to checkout
              </Link>
            </div>
          }
        />
      )}
    </section>
  );
}
