import { hash } from './spine.ts';

/** Two different objects for a book's page. The book's own choice comes first, and the same book always gets the same pair. */
export function pickObjects(book: { id: string; object?: string | undefined }, all: string[]): string[] {
  if (book.object && !all.includes(book.object)) throw new Error(`沒有「${book.object}」這個小物。現有：${all.join('、')}`);
  const names = [...all].sort();
  const first = book.object ?? names[hash(book.id) % names.length];
  const rest = names.filter((n) => n !== first);
  const second = rest[hash(`${book.id}/2`) % rest.length];
  return [first, second].filter((n) => n !== undefined);
}
