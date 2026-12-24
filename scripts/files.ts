import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';

const root = fileURLToPath(new URL('..', import.meta.url));
export const BOOKS_DIR = join(root, 'src/content/books');
export const COVERS_DIR = join(root, 'src/assets/covers');
export const CATEGORIES_FILE = join(root, 'src/data/categories.json');

export const readCategories = (): string[] => JSON.parse(readFileSync(CATEGORIES_FILE, 'utf8'));
export const writeCategories = (list: string[]) => writeFileSync(CATEGORIES_FILE, JSON.stringify(list, null, 2) + '\n');

const SUBCATEGORIES_FILE = join(root, 'src/data/subcategories.json');
export const readSubcategories = (): Record<string, string[]> => JSON.parse(readFileSync(SUBCATEGORIES_FILE, 'utf8'));
export const writeSubcategories = (all: Record<string, string[]>) =>
  writeFileSync(SUBCATEGORIES_FILE, JSON.stringify(Object.fromEntries(Object.entries(all).filter(([, list]) => list.length)), null, 2) + '\n');

export function splitFile(text: string) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) throw new Error('檔案開頭沒有 --- 包起來的書籍資料');
  return { doc: parseDocument(m[1]!), body: m[2]! };
}

export function readBooks() {
  return readdirSync(BOOKS_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const path = join(BOOKS_DIR, file);
      const { doc, body } = splitFile(readFileSync(path, 'utf8'));
      return { file, path, doc, body };
    });
}

export function fail(message: string): never {
  console.error(message);
  process.exit(1);
}
