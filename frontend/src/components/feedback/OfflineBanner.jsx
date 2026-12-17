import { WifiOff, AlertCircle } from 'lucide-react';
import { MESSAGES } from '../../constants/messages';

/**
 * Displays friendly banners for offline state or unavailable localStorage.
 */
export function OfflineBanner({
  isOnline,
  storageWarning,
  offlineMessage = MESSAGES.OFFLINE_BANNER,
  storageMessage = MESSAGES.STORAGE_WARNING,
}) {
  if (isOnline && !storageWarning) return null;

  return (
    <div className="mb-4 space-y-2.5">
      {!isOnline ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <p className="font-medium">{offlineMessage.title}</p>
            <p className="text-xs text-amber-800">{offlineMessage.description}</p>
          </div>
        </div>
      ) : null}

      {storageWarning ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
          <p className="text-xs sm:text-sm">{storageMessage}</p>
        </div>
      ) : null}
    </div>
  );
}
