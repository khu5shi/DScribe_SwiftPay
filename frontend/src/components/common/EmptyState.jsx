/**
 * Reusable empty state panel with icon, message, and optional action.
 * @param {{
 *   icon?: import('react').ReactNode,
 *   title: string,
 *   description: string,
 *   action?: import('react').ReactNode,
 * }} props
 */
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      {icon ? (
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
          {icon}
        </div>
      ) : null}
      <h2 className="text-lg font-semibold text-[#172554]">{title}</h2>
      <p className="mt-1.5 text-sm text-slate-600">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
