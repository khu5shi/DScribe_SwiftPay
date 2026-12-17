import { PLACEHOLDERS } from '../../constants/messages';
import { CURRENCIES } from '../../constants/payment';
import { Input } from '../common/Input';
import { Select } from '../common/Select';

const CURRENCY_OPTIONS = Object.values(CURRENCIES).map((c) => ({
  value: c.code,
  label: c.label,
}));

/**
 * Decimal amount input paired with INR/USD currency selector.
 */
export function AmountInput({
  amount,
  currency,
  error,
  onAmountChange,
  onCurrencyChange,
  onBlur,
  disabled,
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_140px]">
      <Input
        id="payment-amount"
        name="amount"
        label="Amount"
        type="text"
        inputMode="decimal"
        placeholder={PLACEHOLDERS.AMOUNT}
        maxLength={10}
        value={amount}
        error={error}
        disabled={disabled}
        onChange={(e) => onAmountChange(e.target.value)}
        onBlur={onBlur}
      />
      <Select
        id="payment-currency"
        name="currency"
        label="Currency"
        value={currency}
        options={CURRENCY_OPTIONS}
        disabled={disabled}
        onChange={(e) => onCurrencyChange(e.target.value)}
      />
    </div>
  );
}
