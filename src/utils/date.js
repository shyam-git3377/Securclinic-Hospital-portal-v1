/**
 * Normalize appointment dates like "28 December 2026", "28 Dec 2026", or "2026-12-28"
 * into canonical local "YYYY-MM-DD" format for reliable comparison and sorting.
 */
export function toIsoDate(value) {
  if (!value) return '';
  const str = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;

  const parsed = new Date(str);
  if (isNaN(parsed.getTime())) return str;

  const pad = (n) => String(n).padStart(2, '0');
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`;
}

export function getTodayIso() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * Format any date string ("2026-09-04", "28 December 2026", "27 Dec 2026")
 * into consistent "DD MMM YYYY" format (e.g. "04 Sep 2026", "28 Dec 2026").
 */
export function formatDisplayDate(value, fallback = '—') {
  if (!value) return fallback;
  const iso = toIsoDate(value);
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(iso)
    ? new Date(`${iso}T00:00:00`)
    : new Date(value);
  if (isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
