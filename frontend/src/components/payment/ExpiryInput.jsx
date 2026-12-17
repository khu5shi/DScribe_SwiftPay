import { useRef } from 'react';
import { PLACEHOLDERS } from '../../constants/messages';
import { handleExpiryBackspace } from '../../utils/validators';
import { Input } from '../common/Input';

/**
 * MM/YY expiry input supporting 2-9 auto-prefix, MM/YYYY paste, and backspace across slash.
 */
export function ExpiryInput({ value, error, onChange, onBlur, disabled }) {
  const inputRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key !== 'Backspace') return;
    const input = inputRef.current;
    if (!input || input.selectionStart !== input.selectionEnd) return;

    const nextValue = handleExpiryBackspace(value, input.selectionStart ?? 0);
    if (nextValue !== null) {
      e.preventDefault();
      onChange(nextValue);
    }
  };

  return (
    <Input
      ref={inputRef}
      id="card-expiry"
      name="expiry"
      label="Expiry (MM/YY)"
      type="text"
      inputMode="numeric"
      autoComplete="cc-exp"
      placeholder={PLACEHOLDERS.EXPIRY}
      maxLength={7}
      value={value}
      error={error}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={onBlur}
    />
  );
}
