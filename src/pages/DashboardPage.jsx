/**
 * Checkout dashboard page hosting the payment form, card preview, and status screens.
 */
export function DashboardPage() {
  return (
    <section aria-labelledby="dashboard-heading">
      <h1 id="dashboard-heading" tabIndex={-1} className="text-2xl font-semibold text-[#172554]">
        Checkout
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Complete your payment securely using a test card.
      </p>
    </section>
  );
}
