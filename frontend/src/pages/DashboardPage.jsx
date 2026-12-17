import { useEffect, useRef } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { PAYMENT_STATUSES } from '../constants/payment';
import { StatusScreen } from '../components/feedback/StatusScreen';
import { CardPreview } from '../components/payment/CardPreview';
import { PaymentForm } from '../components/payment/PaymentForm';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePaymentForm } from '../hooks/usePaymentForm';
import { usePaymentStore } from '../store/paymentStore';
import { formatCurrency, toMinorUnits } from '../utils/formatters';

/**
 * Checkout dashboard page hosting the payment form, card preview, summary, and status screens.
 */
export function DashboardPage() {
  const outletContext = useOutletContext();
  const fallbackOnline = useOnlineStatus();
  const isOnline = outletContext?.isOnline ?? fallbackOnline;

  const form = usePaymentForm();
  const firstInputRef = useRef(null);
  const shouldFocusInputRef = useRef(false);

  const status = usePaymentStore((s) => s.status);
  const currentTransactionId = usePaymentStore((s) => s.currentTransactionId);
  const attemptCount = usePaymentStore((s) => s.attemptCount);
  const errorMessage = usePaymentStore((s) => s.errorMessage);
  const isSlowRequest = usePaymentStore((s) => s.isSlowRequest);
  const hasInMemoryPayload = usePaymentStore((s) => Boolean(s.inMemoryPayload));
  const history = usePaymentStore((s) => s.history);
  const submitPayment = usePaymentStore((s) => s.submitPayment);
  const retryPayment = usePaymentStore((s) => s.retryPayment);
  const newPayment = usePaymentStore((s) => s.newPayment);

  const currentTransaction =
    history.find((tx) => tx.id === currentTransactionId) ?? null;

  useEffect(() => {
    if (status === PAYMENT_STATUSES.IDLE && shouldFocusInputRef.current) {
      shouldFocusInputRef.current = false;
      firstInputRef.current?.focus();
    }
  }, [status]);

  const handleSubmit = (payload) => {
    if (!isOnline) return;
    submitPayment(payload);
  };

  const handleRetry = () => {
    if (!isOnline) return;
    retryPayment();
  };

  const handleNewPayment = () => {
    shouldFocusInputRef.current = true;
    form.resetForm();
    newPayment();
  };

  const amountMinor = toMinorUnits(form.values.amount);
  const formattedTotal =
    amountMinor > 0 ? formatCurrency(amountMinor, form.values.currency) : '—';
  const formattedFee = formatCurrency(0, form.values.currency);

  return (
    <section aria-labelledby="dashboard-heading">
      <div className="mb-3">
        <h1 id="dashboard-heading" tabIndex={-1} className="text-xl font-semibold text-[#172554]">
          Checkout
        </h1>
      </div>

      {status === PAYMENT_STATUSES.IDLE ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.9fr] lg:items-start lg:gap-6">
          <div className="order-first min-w-0 space-y-4 lg:order-last">
            <CardPreview
              cardNumber={form.values.cardNumber}
              cardholderName={form.values.cardholderName}
              expiry={form.values.expiry}
              cardType={form.cardType}
            />

            <div className="hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:block">
              <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Order Summary
              </h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-slate-600">Gateway fee</dt>
                  <dd className="text-slate-800">{formattedFee}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                  <dt className="font-semibold text-[#172554]">Total due</dt>
                  <dd className="font-semibold text-[#172554]">{formattedTotal}</dd>
                </div>
              </dl>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0F7A4F]" aria-hidden="true" />
                <span>Idempotent 3-attempt retry &amp; 6s timeout guard</span>
              </p>
            </div>
          </div>

          <div className="min-w-0">
            <PaymentForm
              form={form}
              isProcessing={false}
              isOffline={!isOnline}
              firstInputRef={firstInputRef}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      ) : (
        <StatusScreen
          status={status}
          attemptCount={attemptCount}
          currentTransactionId={currentTransactionId}
          errorMessage={errorMessage}
          isSlowRequest={isSlowRequest}
          hasInMemoryPayload={hasInMemoryPayload}
          currentTransaction={currentTransaction}
          isOnline={isOnline}
          onRetry={handleRetry}
          onNewPayment={handleNewPayment}
        />
      )}
    </section>
  );
}
