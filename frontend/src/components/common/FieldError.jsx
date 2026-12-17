/**
 * Field-level inline error message linked via aria-describedby.
 * @param {{ id: string, message?: string }} props
 */
export function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-red-700">
      {message}
    </p>
  );
}
