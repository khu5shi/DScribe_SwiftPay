import { useParams, Link } from 'react-router-dom';

/**
 * Single transaction details page.
 */
export function TransactionDetailsPage() {
  const { id } = useParams();

  return (
    <section aria-labelledby="details-heading">
      <h1 id="details-heading" tabIndex={-1} className="text-2xl font-semibold text-[#172554]">
        Transaction Details
      </h1>
      <p className="mt-2 text-sm text-slate-600">Transaction ID: {id}</p>
      <Link
        to="/history"
        className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-[#635BFF] hover:underline"
      >
        Back to history
      </Link>
    </section>
  );
}
