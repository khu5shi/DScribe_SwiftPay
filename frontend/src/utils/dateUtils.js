/**
 * Formats an ISO timestamp for display in receipts and history.
 * @param {string} isoString
 * @returns {string}
 */
export function formatTimestamp(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown time';
  }

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

/**
 * Checks whether an ISO timestamp is older than the given threshold in ms.
 * @param {string} isoString
 * @param {number} thresholdMs
 * @param {number} [nowMs=Date.now()]
 * @returns {boolean}
 */
export function isOlderThan(isoString, thresholdMs, nowMs = Date.now()) {
  const parsed = Date.parse(isoString);
  if (Number.isNaN(parsed)) return true;
  return nowMs - parsed > thresholdMs;
}
