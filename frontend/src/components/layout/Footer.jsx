/**
 * Compact enterprise footer showing sandbox disclaimer and gateway status.
 */
export function Footer() {
  return (
    <footer className="shrink-0 border-t border-slate-200 bg-white">
      <div className="flex flex-col items-center justify-between gap-1 px-4 py-2.5 text-xs text-slate-500 sm:flex-row sm:px-6">
        <p>SwiftPay Sandbox • Simulated Payment Gateway (No real charges)</p>
        <p className="inline-flex items-center gap-1.5 font-medium text-[#0F7A4F]">
          <span className="h-2 w-2 rounded-full bg-[#16A36A]" aria-hidden="true" />
          Gateway: Operational
        </p>
      </div>
    </footer>
  );
}
