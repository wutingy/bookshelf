import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { stringify } from 'yaml';
import { COLOR_NAMES, FORMATS } from '../src/lib/spine.ts';
import { readDate } from '../src/lib/read-date.ts';
import { coverColor } from './cover-color.ts';
import { BOOKS_DIR, COVERS_DIR, fail, readBooks, readCategories, readSubcategories } from './files.ts';

const string = { type: 'string' } as const;
let values;
try {
  ({ values } = parseArgs({
    options: {
      slug: string, title: string, 'spine-title': string, author: string, translator: string, publisher: string, year: string,
      category: string, sub: string, tags: string, pages: string, format: string, cover: string, 'spine-color': string, finished: string,
    },
  }));
} catch (e) {
  fail((e as Error).message);
}
const v = values;
const need = (name: 'slug' | 'title' | 'author' | 'category') => v[name]?.trim() || fail(`缺少 --${name}`);
const int = (name: 'year' | 'pages') => {
  if (v[name] === undefined) return undefined;
  return /^[1-9]\d*$/.test(v[name]) ? Number(v[name]) : fail(`--${name} 要是正整數`);
};
const oneOf = (name: 'format' | 'spine-color', list: readonly string[]) =>
  v[name] === undefined || list.includes(v[name]) ? v[name] : fail(`--${name} 只能是：${list.join('、')}`);

const slug = need('slug');
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail('--slug 只能用小寫英文、數字和連字號');
const path = join(BOOKS_DIR, `${slug}.md`);
if (existsSync(path)) fail(`已經有這本書了：${path}`);

const title = need('title');
const author = need('author');
const same = readBooks().find((b) => b.doc.get('title') === title && b.doc.get('author') === author);
if (same) fail(`書名和作者跟 ${same.file} 一樣，沒有新增`);

const category = need('category');
const categories = readCategories();
if (!categories.includes(category)) fail(`沒有「${category}」這個分類。現有：${categories.join('、')}`);
const subs = readSubcategories()[category] ?? [];
if (subs.length && !v.sub) fail(`「${category}」要加 --sub，可以選：${subs.join('、')}`);
if (v.sub && !subs.includes(v.sub)) fail(`「${category}」底下沒有「${v.sub}」。現有：${subs.join('、') || '無'}`);

const data = {
  title,
  spineTitle: v['spine-title'],
  author,
  translator: v.translator,
  publisher: v.publisher,
  year: int('year'),
  category,
  subcategory: v.sub,
  tags: [...new Set((v.tags ?? '').split(/[,，、]/).map((t) => t.trim()).filter(Boolean))],
  pages: int('pages'),
  finished: v.finished === undefined ? undefined : (readDate(v.finished) ?? fail('--finished 要寫成 2024、2024-05 或 2024-05-03')),
  format: oneOf('format', FORMATS),
  spineColor: oneOf('spine-color', COLOR_NAMES),
  coverColor: v.cover ? await coverColor(v.cover).catch((e: Error) => fail(`讀不到封面圖：${e.message}`)) : undefined,
};

const known = new Set(readBooks().flatMap((b) => (b.doc.toJS().tags ?? []) as string[]));
const fresh = data.tags.filter((t) => !known.has(t));

if (v.cover) {
  mkdirSync(COVERS_DIR, { recursive: true });
  await sharp(v.cover)
    .rotate()
    .flatten({ background: '#ffffff' })
    .resize({ width: 480, height: 720, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82 })
    .toFile(join(COVERS_DIR, `${slug}.jpg`));
}
const yaml = stringify(Object.fromEntries(Object.entries(data).filter(([, x]) => x !== undefined)));
writeFileSync(path, `---\n${yaml}---\n`, { flag: 'wx' });
console.log(`已新增 ${path}`);
if (data.coverColor) console.log(`封面取到的書背顏色：${data.coverColor}`);
if (fresh.length) console.log(`新的標籤：${fresh.join('、')}`);
