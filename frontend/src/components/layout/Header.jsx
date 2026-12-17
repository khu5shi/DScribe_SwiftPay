import { DiSwift } from 'react-icons/di';
import { CreditCard, History } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';

function getPageLabel(pathname) {
  if (pathname === '/') return 'Checkout';
  if (pathname === '/history') return 'Transactions';
  if (pathname.startsWith('/history/')) return 'Transaction Details';
  return 'Not Found';
}

/**
 * Top bar: current page title + merchant profile on desktop, SwiftPay brand + nav on mobile.
 */
export function Header() {
  const { pathname } = useLocation();
  const pageLabel = getPageLabel(pathname);

  const mobileLinkClass = ({ isActive }) =>
    `inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-50 text-[#635BFF]'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="shrink-0 border-b border-slate-200 bg-white">
      <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Mobile brand + Desktop page title */}
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#172554] lg:hidden"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#635BFF] text-white">
              <DiSwift className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>SwiftPay</span>
          </Link>

          <span className="hidden text-sm font-semibold text-[#172554] lg:inline">
            {pageLabel}
          </span>
        </div>

        {/* Mobile-only navigation (desktop uses Sidebar) */}
        <nav aria-label="Primary navigation" className="flex items-center gap-1 lg:hidden">
          <NavLink to="/" end className={mobileLinkClass}>
            <CreditCard className="h-4 w-4" aria-hidden="true" />
            <span>Pay</span>
          </NavLink>
          <NavLink to="/history" className={mobileLinkClass}>
            <History className="h-4 w-4" aria-hidden="true" />
            <span>History</span>
          </NavLink>
        </nav>

        {/* Desktop environment pill + merchant profile */}
        <div className="hidden items-center gap-3 lg:flex">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
            Sandbox Mode
          </span>

          <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1 pr-3 pl-1.5">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#172554] text-xs font-semibold text-white"
            >
              AC
            </span>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-slate-800">Acme Corp</p>
              <p className="font-mono text-[10px] text-slate-500">m_test_01</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
