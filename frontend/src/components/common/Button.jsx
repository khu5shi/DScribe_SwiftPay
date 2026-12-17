/**
 * Accessible button primitive with >=44px touch target.
 * @param {import('react').ButtonHTMLAttributes<HTMLButtonElement> & {
 *   variant?: 'primary' | 'secondary' | 'ghost',
 *   fullWidth?: boolean,
 * }} props
 */
export function Button({
  variant = 'primary',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...props
}) {
  const variants = {
    primary:
      'bg-[#635BFF] text-white hover:bg-[#5249e5] disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed',
    secondary:
      'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed',
    ghost:
      'text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed',
  };

  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
        variants[variant]
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
