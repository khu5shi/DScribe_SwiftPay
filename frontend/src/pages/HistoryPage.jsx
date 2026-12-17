import { TransactionHistory } from '../components/transaction/TransactionHistory';
import { usePaymentStore } from '../store/paymentStore';

/**
 * Transaction history list page.
 */
export function HistoryPage() {
  const history = usePaymentStore((s) => s.history);

  return (
    <section aria-labelledby="history-heading">
      <div className="mb-6">
        <h1 id="history-heading" tabIndex={-1} className="text-2xl font-semibold text-[#172554]">
          Transaction History
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Recent payment attempts saved in this browser.
        </p>
      </div>

      <TransactionHistory transactions={history} />
    </section>
  );
}
