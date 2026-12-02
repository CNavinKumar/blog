/**
 * Formats an ISO date string into a human-readable date.
 * Example: "2026-11-18T10:00:00.000Z" -> "Nov 18, 2026"
 */
export function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
