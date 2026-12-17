import { useLayoutEffect, useRef } from 'react';
import { PLACEHOLDERS } from '../../constants/messages';
import { CARD_TYPES } from '../../constants/payment';
import { applyCardNumberInput, handleCardBackspace } from '../../utils/cardUtils';
import { formatCardTypeLabel } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { Input } from '../common/Input';

/**
 * Formatted card number input with live brand badge, caret preservation,
 * and backspace-across-space support.
 */
export function CardInput({ value, cardType, error, onChange, onBlur, disabled }) {
  const inputRef = useRef(null);
  const pendingCaretRef = useRef(null);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (input && pendingCaretRef.current !== null) {
      const pos = pendingCaretRef.current;
      pendingCaretRef.current = null;
      input.setSelectionRange(pos, pos);
    }
  }, [value]);

  const handleChange = (e) => {
    const { formatted, caretPosition } = applyCardNumberInput(
      e.target.value,
      e.target.selectionStart
    );
    pendingCaretRef.current = caretPosition;
    onChange(formatted);
  };

  const handleKeyDown = (e) => {
    if (e.key !== 'Backspace') return;
    const input = inputRef.current;
    if (!input || input.selectionStart !== input.selectionEnd) return;

    const result = handleCardBackspace(value, input.selectionStart ?? 0);
    if (result) {
      e.preventDefault();
      pendingCaretRef.current = result.caretPosition;
      onChange(result.formatted);
    }
  };

  const badge =
    cardType !== CARD_TYPES.UNKNOWN ? (
      <Badge variant="primary" aria-label={`Detected card: ${formatCardTypeLabel(cardType)}`}>
        {formatCardTypeLabel(cardType)}
      </Badge>
    ) : null;

  return (
    <Input
      ref={inputRef}
      id="card-number"
      name="cardNumber"
      label="Card number"
      type="text"
      inputMode="numeric"
      autoComplete="cc-number"
      placeholder={PLACEHOLDERS.CARD_NUMBER}
      maxLength={23}
      value={value}
      error={error}
      disabled={disabled}
      rightElement={badge}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onBlur={onBlur}
    />
  );
}
