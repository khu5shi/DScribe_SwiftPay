import { DiSwift } from 'react-icons/di';
import { CreditCard, History, ShieldCheck } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { usePaymentStore } from '../../store/paymentStore';

/**
 * Full-height desktop sidebar with SwiftPay brand mark, navigation, test card reference, and privacy note.
 */
export function Sidebar() {
  const historyCount = usePaymentStore((s) => s.history.length);

  const navLinkClass = ({ isActive }) =>
    `flex min-h-11 items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-50 text-[#635BFF]'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <aside
      aria-label="Workspace sidebar"
      className="hidden lg:flex lg:w-60 lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-slate-200 lg:bg-white lg:p-4"
    >
      <div className="space-y-5">
        <Link
          to="/"
          className="flex h-10 items-center gap-2.5 px-2 text-base font-semibold tracking-tight text-[#172554]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#635BFF] text-white">
            <DiSwift className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>SwiftPay</span>
        </Link>

        <div>
          <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Payments
          </p>
          <nav aria-label="Sidebar navigation" className="mt-1.5 space-y-1">
            <NavLink to="/" end className={navLinkClass}>
              <span className="flex items-center gap-2.5">
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>Checkout</span>
              </span>
            </NavLink>
            <NavLink to="/history" className={navLinkClass}>
              <span className="flex items-center gap-2.5">
                <History className="h-4 w-4" aria-hidden="true" />
                <span>Transactions</span>
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                {historyCount}
              </span>
            </NavLink>
          </nav>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Test Cards
          </p>
          <dl className="mt-2 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">Visa</dt>
              <dd className="font-mono text-[11px] text-slate-800">4242 •••• 4242</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">MC</dt>
              <dd className="font-mono text-[11px] text-slate-800">5555 •••• 4444</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">Amex</dt>
              <dd className="font-mono text-[11px] text-slate-800">3782 •••• 005</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#0F7A4F]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>In-memory security</span>
        </div>
        <p className="mt-1 text-[11px] leading-snug text-slate-500">
          Card numbers and CVV are never persisted to storage.
        </p>
      </div>
    </aside>
  );
}
