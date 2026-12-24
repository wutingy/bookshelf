import { getCollection, type CollectionEntry } from 'astro:content';
import categories from '../data/categories.json';
import subcategories from '../data/subcategories.json';
import { normalize } from './search';
import { inSections } from './sections';

export type Book = CollectionEntry<'books'>;

export const href = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;
export const bookHref = (book: Book) => href(`/books/${book.id}/`);
export const categoryHref = (name: string) => href(`/?category=${encodeURIComponent(name)}`);
export const tagHref = (name: string) => href(`/?tag=${encodeURIComponent(name)}`);

export async function getShelves() {
  const books = await getCollection('books');
  books.sort((a, b) => a.data.author.localeCompare(b.data.author, 'zh-Hant') || a.data.title.localeCompare(b.data.title, 'zh-Hant'));
  return categories
    .map((name) => {
      const sections = inSections(books.filter((b) => b.data.category === name), (subcategories as Record<string, string[]>)[name]);
      return { name, sections, books: sections.flatMap((s) => s.books) };
    })
    .filter((shelf) => shelf.books.length > 0);
}

export async function getTags() {
  const count = new Map<string, number>();
  for (const { data } of await getCollection('books')) for (const tag of data.tags) count.set(tag, (count.get(tag) ?? 0) + 1);
  return [...count].map(([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'zh-Hant'));
}

export const shelfLabel = (category: string, sub?: string) => (sub ? `${category}・${sub}` : category);

export function searchText({ data: d }: Book): string {
  return normalize([d.title, d.author, d.translator, d.publisher, d.year, d.category, d.subcategory, ...d.tags].filter(Boolean).join(' '));
}

/** Splits a long category into even groups, so there is room for an object between them. */
export function inGroups<T>(items: T[], max: number): T[][] {
  const count = Math.ceil(items.length / max);
  const size = Math.ceil(items.length / count);
  return Array.from({ length: count }, (_, i) => items.slice(i * size, (i + 1) * size));
}
