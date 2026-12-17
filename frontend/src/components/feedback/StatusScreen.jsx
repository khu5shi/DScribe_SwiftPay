import { useRef } from 'react';
import { MESSAGES } from '../../constants/messages';
import { MAX_PAYMENT_ATTEMPTS, PAYMENT_STATUSES } from '../../constants/payment';
import { useFocusOnChange } from '../../hooks/useFocusOnChange';
import { FailedView } from './FailedView';
import { ProcessingView } from './ProcessingView';
import { SuccessView } from './SuccessView';
import { TimeoutView } from './TimeoutView';

/**
 * Coordinates lifecycle status views, live-region announcements, and focus management.
 */
export function StatusScreen({
  status,
  attemptCount,
  currentTransactionId,
  errorMessage,
  isSlowRequest,
  hasInMemoryPayload,
  currentTransaction,
  isOnline,
  onRetry,
  onNewPayment,
}) {
  const headingRef = useRef(null);
  useFocusOnChange(headingRef, status, status !== PAYMENT_STATUSES.IDLE);

  const canRetry = attemptCount < MAX_PAYMENT_ATTEMPTS && hasInMemoryPayload;

  const liveAnnouncement = (() => {
    if (status === PAYMENT_STATUSES.PROCESSING) {
      return isSlowRequest
        ? MESSAGES.PROCESSING.LIVE_SLOW
        : MESSAGES.PROCESSING.LIVE_NORMAL(attemptCount, MAX_PAYMENT_ATTEMPTS);
    }
    if (status === PAYMENT_STATUSES.SUCCESS) {
      return MESSAGES.SUCCESS.LIVE;
    }
    if (status === PAYMENT_STATUSES.FAILED) {
      return `Payment failed. ${errorMessage ?? ''}`;
    }
    if (status === PAYMENT_STATUSES.TIMEOUT) {
      return `Payment timed out. ${errorMessage ?? ''}`;
    }
    return '';
  })();

  return (
    <div>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {status === PAYMENT_STATUSES.PROCESSING ? (
        <ProcessingView
          headingRef={headingRef}
          attemptCount={attemptCount}
          transactionId={currentTransactionId}
          isSlowRequest={isSlowRequest}
          normalMessage={MESSAGES.PROCESSING.NORMAL}
          slowMessage={MESSAGES.PROCESSING.SLOW}
        />
      ) : null}

      {status === PAYMENT_STATUSES.SUCCESS ? (
        <SuccessView
          headingRef={headingRef}
          transaction={currentTransaction}
          subtitleMessage={MESSAGES.SUCCESS.SUBTITLE}
          onNewPayment={onNewPayment}
        />
      ) : null}

      {status === PAYMENT_STATUSES.FAILED ? (
        <FailedView
          headingRef={headingRef}
          errorMessage={errorMessage}
          defaultReason={MESSAGES.FAILED.DEFAULT_REASON}
          exhaustedMessage={MESSAGES.FAILED.EXHAUSTED}
          attemptCount={attemptCount}
          transactionId={currentTransactionId}
          canRetry={canRetry}
          isOnline={isOnline}
          onRetry={onRetry}
          onNewPayment={onNewPayment}
        />
      ) : null}

      {status === PAYMENT_STATUSES.TIMEOUT ? (
        <TimeoutView
          headingRef={headingRef}
          errorMessage={errorMessage}
          defaultMessage={MESSAGES.TIMEOUT.DEFAULT}
          exhaustedMessage={MESSAGES.TIMEOUT.EXHAUSTED}
          attemptCount={attemptCount}
          transactionId={currentTransactionId}
          canRetry={canRetry}
          isOnline={isOnline}
          onRetry={onRetry}
          onNewPayment={onNewPayment}
        />
      ) : null}
    </div>
  );
}
