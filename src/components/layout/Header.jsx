import { NavLink, Link } from 'react-router-dom';
import { CreditCard, History } from 'lucide-react';

/**
 * Top navigation header with brand mark and route links.
 */
export function Header() {
  const linkClass = ({ isActive }) =>
    `inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-50 text-[#635BFF]'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2.5 text-base font-semibold text-[#172554]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#635BFF] text-white">
            <CreditCard className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>PayFlow</span>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-2">
          <NavLink to="/" end className={linkClass}>
            <CreditCard className="h-4 w-4" aria-hidden="true" />
            <span>Pay</span>
          </NavLink>
          <NavLink to="/history" className={linkClass}>
            <History className="h-4 w-4" aria-hidden="true" />
            <span>History</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
