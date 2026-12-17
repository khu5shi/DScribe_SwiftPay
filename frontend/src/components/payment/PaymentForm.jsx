import { Lock } from 'lucide-react';
import { MESSAGES, PLACEHOLDERS } from '../../constants/messages';
import { CARDHOLDER_LIMITS } from '../../constants/payment';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { AmountInput } from './AmountInput';
import { CardInput } from './CardInput';
import { CvvInput } from './CvvInput';
import { ExpiryInput } from './ExpiryInput';

/**
 * Payment form collecting cardholder details, card data, and amount.
 */
export function PaymentForm({
  form,
  isProcessing = false,
  isOffline = false,
  onSubmit,
  firstInputRef,
}) {
  const { values, cardType, errors, isValid, missingFields, markTouched, setFieldValue } = form;
  const isDisabled = !isValid || isProcessing || isOffline;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isDisabled) return;
    onSubmit(form.getSubmissionPayload());
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="space-y-3">
        <Input
          ref={firstInputRef}
          id="cardholder-name"
          name="cardholderName"
          label="Cardholder name"
          type="text"
          autoComplete="cc-name"
          placeholder={PLACEHOLDERS.CARDHOLDER_NAME}
          maxLength={CARDHOLDER_LIMITS.MAX_LENGTH}
          value={values.cardholderName}
          error={errors.cardholderName}
          disabled={isProcessing}
          onChange={(e) => setFieldValue('cardholderName', e.target.value)}
          onBlur={() => markTouched('cardholderName')}
        />

        <CardInput
          value={values.cardNumber}
          cardType={cardType}
          error={errors.cardNumber}
          disabled={isProcessing}
          onChange={(val) => setFieldValue('cardNumber', val)}
          onBlur={() => markTouched('cardNumber')}
        />

        <div className="grid grid-cols-2 gap-4">
          <ExpiryInput
            value={values.expiry}
            error={errors.expiry}
            disabled={isProcessing}
            onChange={(val) => setFieldValue('expiry', val)}
            onBlur={() => markTouched('expiry')}
          />
          <CvvInput
            value={values.cvv}
            cardType={cardType}
            error={errors.cvv}
            disabled={isProcessing}
            onChange={(val) => setFieldValue('cvv', val)}
            onBlur={() => markTouched('cvv')}
          />
        </div>

        <AmountInput
          amount={values.amount}
          currency={values.currency}
          error={errors.amount}
          disabled={isProcessing}
          onAmountChange={(val) => setFieldValue('amount', val)}
          onCurrencyChange={(val) => setFieldValue('currency', val)}
          onBlur={() => markTouched('amount')}
        />
      </div>

      <div className="mt-4">
        <Button type="submit" fullWidth disabled={isDisabled}>
          <Lock className="h-4 w-4" aria-hidden="true" />
          <span>{isProcessing ? 'Processing payment...' : 'Pay now'}</span>
        </Button>

        {!isValid && missingFields.length > 0 ? (
          <p className="mt-2.5 text-xs text-slate-600" role="note">
            Still needed: {missingFields.join(', ')}.
          </p>
        ) : null}

        {isOffline && isValid ? (
          <p className="mt-2.5 text-xs font-medium text-amber-800" role="note">
            {MESSAGES.OFFLINE_FORM_HINT}
          </p>
        ) : null}
      </div>
    </form>
  );
}
