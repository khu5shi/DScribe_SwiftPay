/**
 * Accessible select dropdown with visible label and >=44px touch target.
 * @param {import('react').SelectHTMLAttributes<HTMLSelectElement> & {
 *   id: string,
 *   label: string,
 *   options: Array<{ value: string, label: string }>,
 * }} props
 */
export function Select({ id, label, options, className = '', ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-800">
        {label}
      </label>
      <select
        id={id}
        className={`min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#635BFF] ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
