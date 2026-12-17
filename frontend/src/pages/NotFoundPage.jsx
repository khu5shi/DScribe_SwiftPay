import { Link } from 'react-router-dom';

/**
 * 404 fallback page for unknown routes.
 */
export function NotFoundPage() {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"
    >
      <h1 id="not-found-heading" tabIndex={-1} className="text-2xl font-semibold text-[#172554]">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        The page you requested does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#635BFF] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#5249e5]"
      >
        Go to checkout
      </Link>
    </section>
  );
}
