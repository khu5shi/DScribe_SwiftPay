import { useEffect, useState } from 'react';

/**
 * Tracks browser online/offline state and notifies on offline transitions.
 * @param {() => void} [onOffline]
 * @returns {boolean}
 */
export function useOnlineStatus(onOffline) {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => {
      setIsOnline(false);
      onOffline?.();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [onOffline]);

  return isOnline;
}
