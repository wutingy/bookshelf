/** Accepts 2024, 2024-05 or 2024-05-03. YAML may hand over a number or a Date. Returns null when it is not a real date. */
export function readDate(value: unknown): string | null {
  const text = value instanceof Date ? value.toISOString().slice(0, 10) : String(value).trim();
  const m = /^((?:19|20)\d{2})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(text);
  if (!m) return null;
  const full = `${m[1]}-${m[2] ?? '01'}-${m[3] ?? '01'}`;
  const date = new Date(`${full}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(full) ? text : null;
}

export function formatReadDate(text: string): string {
  const [year, month, day] = text.split('-').map(Number);
  return [`${year} 年`, month && `${month} 月`, day && `${day} 日`].filter(Boolean).join(' ');
}
