import { Loader2 } from 'lucide-react';
import { MESSAGES } from '../../constants/messages';
import { MAX_PAYMENT_ATTEMPTS } from '../../constants/payment';
import { Badge } from '../common/Badge';

/**
 * Processing state view with attempt indicator and 3s slow-network notice.
 */
export function ProcessingView({
  headingRef,
  attemptCount,
  transactionId,
  isSlowRequest,
  normalMessage = MESSAGES.PROCESSING.NORMAL,
  slowMessage = MESSAGES.PROCESSING.SLOW,
}) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-[#635BFF]">
        <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
      </div>

      <Badge variant="primary">
        Attempt {attemptCount} of {MAX_PAYMENT_ATTEMPTS}
      </Badge>

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-3 text-xl font-semibold text-[#172554]"
      >
        Processing payment
      </h2>

      <p className="mt-2 text-sm text-slate-600">
        {isSlowRequest ? slowMessage : normalMessage}
      </p>

      {transactionId ? (
        <p className="mt-4 font-mono text-xs text-slate-500">ID: {transactionId}</p>
      ) : null}
    </div>
  );
}
