import { forwardRef } from 'react';
import { FieldError } from './FieldError';

/**
 * Accessible text input with visible label, optional right adornment, and error state.
 */
export const Input = forwardRef(function Input(
  { id, label, error, rightElement, className = '', ...props },
  ref
) {
  const errorId = `${id}-error`;

  return (
    <div className="w-full">
      <label htmlFor={id} className="mb-1.5 block truncate text-sm font-medium text-slate-800">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`min-h-11 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition ${
            rightElement ? 'pr-24' : ''
          } ${
            error
              ? 'border-red-500 focus:border-red-600'
              : 'border-slate-300 focus:border-[#635BFF]'
          } ${className}`}
          {...props}
        />
        {rightElement ? (
          <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
            {rightElement}
          </div>
        ) : null}
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
});
