export function normalize(text: string): string {
  return text.normalize('NFKC').toLowerCase().replaceAll('臺', '台').replace(/[・.·‧•]/g, '');
}

export function matches(haystack: string, query: string): boolean {
  return normalize(query).split(/\s+/).filter(Boolean).every((term) => haystack.includes(term));
}
