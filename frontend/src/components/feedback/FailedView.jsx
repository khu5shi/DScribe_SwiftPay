import { RefreshCw, XCircle } from 'lucide-react';
import { MESSAGES } from '../../constants/messages';
import { MAX_PAYMENT_ATTEMPTS } from '../../constants/payment';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

/**
 * Payment failure view supporting up to 3 attempts with idempotent retry.
 */
export function FailedView({
  headingRef,
  errorMessage,
  defaultReason = MESSAGES.FAILED.DEFAULT_REASON,
  exhaustedMessage = MESSAGES.FAILED.EXHAUSTED,
  attemptCount,
  transactionId,
  canRetry,
  isOnline,
  onRetry,
  onNewPayment,
}) {
  const attemptsExhausted = attemptCount >= MAX_PAYMENT_ATTEMPTS;

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
        <XCircle className="h-7 w-7" aria-hidden="true" />
      </div>

      <Badge variant="danger">
        Attempt {attemptCount} of {MAX_PAYMENT_ATTEMPTS}
      </Badge>

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-3 text-xl font-semibold text-[#172554]"
      >
        {attemptsExhausted ? 'Payment failed after 3 attempts' : 'Payment failed'}
      </h2>

      <p className="mt-2 text-sm text-slate-700">{errorMessage || defaultReason}</p>

      {attemptsExhausted ? (
        <p className="mt-2 text-xs text-slate-600">{exhaustedMessage}</p>
      ) : null}

      {transactionId ? (
        <p className="mt-4 font-mono text-xs text-slate-500">ID: {transactionId}</p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {canRetry ? (
          <Button onClick={onRetry} disabled={!isOnline} fullWidth>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry payment</span>
          </Button>
        ) : null}
        <Button
          variant={canRetry ? 'secondary' : 'primary'}
          onClick={onNewPayment}
          fullWidth
        >
          New payment
        </Button>
      </div>
    </div>
  );
}
