import { PLACEHOLDERS } from '../../constants/messages';
import { CARD_CONFIG, CARD_TYPES } from '../../constants/payment';
import { Input } from '../common/Input';

/**
 * Masked CVV input (3 digits, or 4 for Amex). Never shown in card preview.
 */
export function CvvInput({ value, cardType, error, onChange, onBlur, disabled }) {
  const maxLen = CARD_CONFIG[cardType]?.cvvLength ?? 3;
  const placeholder =
    cardType === CARD_TYPES.AMEX ? PLACEHOLDERS.CVV_AMEX : PLACEHOLDERS.CVV_DEFAULT;

  return (
    <Input
      id="card-cvv"
      name="cvv"
      label="CVV"
      type="password"
      inputMode="numeric"
      autoComplete="cc-csc"
      placeholder={placeholder}
      maxLength={maxLen}
      value={value}
      error={error}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
    />
  );
}
