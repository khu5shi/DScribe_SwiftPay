import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MESSAGES } from '../../constants/messages';
import { STALE_PROCESSING_THRESHOLD_MS, TRANSACTION_STORAGE_KEY } from '../../constants/payment';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { usePaymentStore } from '../../store/paymentStore';
import { OfflineBanner } from '../feedback/OfflineBanner';
import { Footer } from './Footer';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

/**
 * Enterprise application shell: full-height left sidebar on desktop,
 * with header, main workspace, and footer on the right.
 */
export function AppLayout() {
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);
  const mainRef = useRef(null);

  const handleConnectionLost = usePaymentStore((s) => s.handleConnectionLost);
  const syncFromStorage = usePaymentStore((s) => s.syncFromStorage);
  const storageWarning = usePaymentStore((s) => s.storageWarning);
  const hasFreshProcessing = usePaymentStore((s) => s.hasFreshProcessing);

  const isOnline = useOnlineStatus(handleConnectionLost);

  // Sync across tabs on storage event
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === null || e.key === TRANSACTION_STORAGE_KEY) {
        syncFromStorage();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [syncFromStorage]);

  // Recheck recent (<10s) processing records from another tab after threshold
  useEffect(() => {
    if (!hasFreshProcessing) return undefined;
    const timer = setTimeout(() => {
      syncFromStorage();
    }, STALE_PROCESSING_THRESHOLD_MS);
    return () => clearTimeout(timer);
  }, [hasFreshProcessing, syncFromStorage]);

  // Focus page heading after a route change
  useEffect(() => {
    if (prevPathRef.current === location.pathname) return;
    prevPathRef.current = location.pathname;
    const heading = mainRef.current?.querySelector('h1');
    heading?.focus();
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900 lg:h-screen lg:overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main
          ref={mainRef}
          className="flex-1 px-4 py-4 sm:px-6 lg:overflow-y-auto lg:px-8 lg:py-5"
        >
          <div className="mx-auto max-w-4xl">
            <OfflineBanner
              isOnline={isOnline}
              storageWarning={storageWarning}
              offlineMessage={MESSAGES.OFFLINE_BANNER}
              storageMessage={MESSAGES.STORAGE_WARNING}
            />
            <Outlet context={{ isOnline }} />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
