import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { COVERS_DIR, fail, readBooks, readCategories, readSubcategories, writeCategories, writeSubcategories } from './files.ts';

const usage = `用法：
  npm run shelf -- list
  npm run shelf -- add-category <分類>
  npm run shelf -- remove-category <分類>
  npm run shelf -- rename-category <舊> <新>
  npm run shelf -- add-sub <分類> <小分類>
  npm run shelf -- remove-sub <分類> <小分類>
  npm run shelf -- rename-sub <分類> <舊> <新>
  npm run shelf -- rename-tag <舊> <新>      新標籤已存在時會合併
  npm run shelf -- remove-tag <標籤>
  npm run shelf -- remove-samples            刪掉示意用的書`;

const [command, a, b, ...rest] = process.argv.slice(2);
const books = readBooks();
const categories = readCategories();
const subs = readSubcategories();
const tagsOf = (book: (typeof books)[number]) => (book.doc.toJS().tags ?? []) as string[];
type Book = (typeof books)[number];
const save = ({ path, doc, body }: Book) => writeFileSync(path, `---\n${doc.toString().trimEnd()}\n---\n${body}`);
const args = (n: 1 | 2) => {
  if (!a || (n === 2 ? !b || rest.length : b)) fail(usage);
  return [a, b ?? ''] as const;
};

function editTags(change: (tag: string) => string | null, target: string) {
  const hit = books.filter((x) => tagsOf(x).includes(target));
  if (!hit.length) fail(`沒有書用「${target}」這個標籤`);
  for (const book of hit) {
    book.doc.set('tags', [...new Set(tagsOf(book).map(change).filter((t) => t !== null))]);
    save(book);
  }
  console.log(`改了 ${hit.length} 本書`);
}

switch (command) {
  case 'list': {
    console.log('分類');
    for (const c of categories) {
      const inside = books.filter((x) => x.doc.get('category') === c);
      console.log(`  ${c}  ${inside.length}`);
      for (const s of subs[c] ?? []) console.log(`    ${s}  ${inside.filter((x) => x.doc.get('subcategory') === s).length}`);
    }
    const count = new Map<string, number>();
    for (const t of books.flatMap(tagsOf)) count.set(t, (count.get(t) ?? 0) + 1);
    console.log('標籤');
    for (const [t, n] of [...count].sort((x, y) => y[1] - x[1])) console.log(`  ${t}  ${n}`);
    break;
  }
  case 'add-category': {
    const [name] = args(1);
    if (categories.includes(name)) fail(`已經有「${name}」了`);
    writeCategories([...categories, name]);
    break;
  }
  case 'remove-category': {
    const [name] = args(1);
    if (!categories.includes(name)) fail(`沒有「${name}」這個分類`);
    const used = books.filter((x) => x.doc.get('category') === name);
    if (used.length) fail(`「${name}」還有 ${used.length} 本書，先把它們改到別的分類：${used.map((x) => x.file).join('、')}`);
    writeCategories(categories.filter((c) => c !== name));
    delete subs[name];
    writeSubcategories(subs);
    break;
  }
  case 'rename-category': {
    const [from, to] = args(2);
    if (!categories.includes(from)) fail(`沒有「${from}」這個分類`);
    if (categories.includes(to)) fail(`已經有「${to}」了`);
    const hit = books.filter((x) => x.doc.get('category') === from);
    for (const book of hit) {
      book.doc.set('category', to);
      save(book);
    }
    writeCategories(categories.map((c) => (c === from ? to : c)));
    writeSubcategories(Object.fromEntries(Object.entries(subs).map(([c, list]) => [c === from ? to : c, list])));
    console.log(`改了 ${hit.length} 本書`);
    break;
  }
  case 'add-sub': {
    const [category, name] = args(2);
    if (!categories.includes(category)) fail(`沒有「${category}」這個分類`);
    if (subs[category]?.includes(name)) fail(`「${category}」已經有「${name}」了`);
    writeSubcategories({ ...subs, [category]: [...(subs[category] ?? []), name] });
    break;
  }
  case 'remove-sub': {
    const [category, name] = args(2);
    if (!subs[category]?.includes(name)) fail(`「${category}」底下沒有「${name}」`);
    const used = books.filter((x) => x.doc.get('category') === category && x.doc.get('subcategory') === name);
    if (used.length) fail(`「${name}」還有 ${used.length} 本書，先把它們改到別的小分類：${used.map((x) => x.file).join('、')}`);
    writeSubcategories({ ...subs, [category]: subs[category].filter((s) => s !== name) });
    break;
  }
  case 'rename-sub': {
    const to = rest[0];
    if (!a || !b || !to || rest.length > 1) fail(usage);
    if (!subs[a]?.includes(b)) fail(`「${a}」底下沒有「${b}」`);
    if (subs[a].includes(to)) fail(`「${a}」已經有「${to}」了`);
    const hit = books.filter((x) => x.doc.get('category') === a && x.doc.get('subcategory') === b);
    for (const book of hit) {
      book.doc.set('subcategory', to);
      save(book);
    }
    writeSubcategories({ ...subs, [a]: subs[a].map((s) => (s === b ? to : s)) });
    console.log(`改了 ${hit.length} 本書`);
    break;
  }
  case 'rename-tag': {
    const [from, to] = args(2);
    editTags((t) => (t === from ? to : t), from);
    break;
  }
  case 'remove-tag': {
    const [name] = args(1);
    editTags((t) => (t === name ? null : t), name);
    break;
  }
  case 'remove-samples': {
    const { rmSync } = await import('node:fs');
    const kept = books.filter((x) => x.doc.get('sample') === true && x.body.trim());
    const gone = books.filter((x) => x.doc.get('sample') === true && !x.body.trim());
    for (const { path, file } of gone) {
      rmSync(path);
      rmSync(join(COVERS_DIR, file.replace(/\.md$/, '.jpg')), { force: true });
    }
    console.log(`刪掉 ${gone.length} 本示意書`);
    if (kept.length) console.log(`已經寫了介紹，所以沒刪：${kept.map((x) => x.file).join('、')}`);
    break;
  }
  default:
    fail(usage);
}
