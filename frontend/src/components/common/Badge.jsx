/**
 * Semantic status/category badge with WCAG AA contrast.
 * @param {{
 *   variant?: 'neutral' | 'primary' | 'success' | 'danger' | 'warning',
 *   children: import('react').ReactNode,
 *   className?: string,
 * }} props
 */
export function Badge({ variant = 'neutral', children, className = '' }) {
  const variants = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    primary: 'bg-indigo-50 text-[#4B44D6] border-indigo-200',
    success: 'bg-emerald-50 text-[#0F7A4F] border-emerald-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
