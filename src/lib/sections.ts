export interface Section<T> {
  sub?: string;
  books: T[];
}

/** Splits one category by its subcategories, in their listed order. Books without one come last. */
export function inSections<T extends { data: { subcategory?: string | undefined } }>(books: T[], subs: readonly string[] = []): Section<T>[] {
  const sections: Section<T>[] = subs.map((sub) => ({ sub, books: books.filter((b) => b.data.subcategory === sub) }));
  sections.push({ books: books.filter((b) => !b.data.subcategory || !subs.includes(b.data.subcategory)) });
  return sections.filter((s) => s.books.length > 0);
}
