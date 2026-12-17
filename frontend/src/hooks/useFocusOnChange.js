import { useEffect } from 'react';

/**
 * Moves focus to the target element when the watched dependency changes.
 * @param {import('react').RefObject<HTMLElement | null>} ref
 * @param {unknown} trigger
 * @param {boolean} [enabled=true]
 */
export function useFocusOnChange(ref, trigger, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    ref.current?.focus();
  }, [ref, trigger, enabled]);
}
