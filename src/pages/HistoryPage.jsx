/**
 * Transaction history list page.
 */
export function HistoryPage() {
  return (
    <section aria-labelledby="history-heading">
      <h1 id="history-heading" tabIndex={-1} className="text-2xl font-semibold text-[#172554]">
        Transaction History
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        View recent payment attempts and their outcomes.
      </p>
    </section>
  );
}
