import { CreditCard } from 'lucide-react';
import { CARD_TYPES } from '../../constants/payment';
import { formatCardTypeLabel } from '../../utils/formatters';

/**
 * Live credit/debit card preview. Never renders CVV.
 * Designed to fit 19-digit numbers cleanly at 375px mobile width.
 */
export function CardPreview({ cardNumber, cardholderName, expiry, cardType }) {
  const displayNumber = cardNumber.trim() || '•••• •••• •••• ••••';
  const displayName = cardholderName.trim() || 'CARDHOLDER NAME';
  const displayExpiry = expiry.trim() || 'MM/YY';
  const networkLabel =
    cardType !== CARD_TYPES.UNKNOWN ? formatCardTypeLabel(cardType) : 'SwiftPay';

  return (
    <section aria-label="Live card preview" className="w-full">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#172554] via-[#1e3a8a] to-[#4338ca] p-5 text-white shadow-md sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex h-8 w-11 items-center justify-center rounded-md border border-white/25 bg-white/10">
            <CreditCard className="h-4 w-4 text-white/90" aria-hidden="true" />
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide uppercase">
            {networkLabel}
          </span>
        </div>

        <div className="mt-7 sm:mt-8">
          <p className="text-[11px] font-medium tracking-wider text-indigo-200 uppercase">
            Card Number
          </p>
          <p className="mt-1 font-mono text-[15px] font-semibold tracking-wider whitespace-nowrap tabular-nums sm:text-lg">
            {displayNumber}
          </p>
        </div>

        <div className="mt-6 flex items-end justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium tracking-wider text-indigo-200 uppercase">
              Cardholder
            </p>
            <p className="mt-0.5 truncate text-sm font-medium tracking-wide uppercase">
              {displayName}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[11px] font-medium tracking-wider text-indigo-200 uppercase">
              Expires
            </p>
            <p className="mt-0.5 font-mono text-sm font-medium tabular-nums">{displayExpiry}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
