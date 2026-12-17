import { useCallback, useMemo, useState } from 'react';
import { CURRENCIES } from '../constants/payment';
import { stripNonDigits } from '../utils/cardUtils';
import { toMinorUnits } from '../utils/formatters';
import {
  formatExpiryInput,
  sanitizeAmountInput,
  validatePaymentForm,
} from '../utils/validators';

const INITIAL_VALUES = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: CURRENCIES.INR.code,
};

const INITIAL_TOUCHED = {
  cardholderName: false,
  cardNumber: false,
  expiry: false,
  cvv: false,
  amount: false,
};

const FIELD_LABELS = {
  cardholderName: 'cardholder name',
  cardNumber: 'card number',
  expiry: 'expiry date',
  cvv: 'CVV',
  amount: 'amount',
};

/**
 * Manages local payment form state, blur-then-live validation, and formatted field updates.
 */
export function usePaymentForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState(INITIAL_TOUCHED);

  const validation = useMemo(() => validatePaymentForm(values), [values]);

  const visibleErrors = useMemo(
    () => ({
      cardholderName: touched.cardholderName ? validation.errors.cardholderName : '',
      cardNumber: touched.cardNumber ? validation.errors.cardNumber : '',
      expiry: touched.expiry ? validation.errors.expiry : '',
      cvv: touched.cvv ? validation.errors.cvv : '',
      amount: touched.amount ? validation.errors.amount : '',
    }),
    [touched, validation.errors]
  );

  const missingFields = useMemo(
    () =>
      Object.entries(validation.errors)
        .filter(([, err]) => Boolean(err))
        .map(([key]) => FIELD_LABELS[key]),
    [validation.errors]
  );

  const markTouched = useCallback((field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }, []);

  const setFieldValue = useCallback((field, nextValue) => {
    setValues((prev) => {
      if (field === 'expiry') {
        return { ...prev, expiry: formatExpiryInput(nextValue, prev.expiry) };
      }
      if (field === 'cvv') {
        return { ...prev, cvv: stripNonDigits(nextValue).slice(0, 4) };
      }
      if (field === 'amount') {
        return { ...prev, amount: sanitizeAmountInput(nextValue) };
      }
      return { ...prev, [field]: nextValue };
    });
  }, []);

  const resetForm = useCallback(() => {
    setValues(INITIAL_VALUES);
    setTouched(INITIAL_TOUCHED);
  }, []);

  const getSubmissionPayload = useCallback(
    () => ({
      cardholderName: values.cardholderName.trim(),
      cardNumber: stripNonDigits(values.cardNumber),
      expiry: values.expiry,
      cvv: values.cvv,
      amountMinor: toMinorUnits(values.amount),
      currency: values.currency,
      cardType: validation.cardType,
    }),
    [values, validation.cardType]
  );

  return {
    values,
    cardType: validation.cardType,
    errors: visibleErrors,
    isValid: validation.isValid,
    missingFields,
    markTouched,
    setFieldValue,
    resetForm,
    getSubmissionPayload,
  };
}
