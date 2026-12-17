import { Outlet } from 'react-router-dom';
import { Header } from './Header';

/**
 * Shared application shell with header and main content container.
 */
export function AppLayout() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <Outlet />
      </main>
    </div>
  );
}
