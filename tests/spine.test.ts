import assert from 'node:assert/strict';
import { test } from 'node:test';
import sharp from 'sharp';
import { pickObjects } from '../src/lib/pick-object.ts';
import { coverColor } from '../scripts/cover-color.ts';
import { matches, normalize } from '../src/lib/search.ts';
import { formatReadDate, readDate } from '../src/lib/read-date.ts';
import { flowPassages, pagesOn, shortAuthor, spreadCount } from '../src/lib/passages.ts';
import { inSections } from '../src/lib/sections.ts';
import { contrast, hexToRgb, nearestColor, PALETTE, paintOf, spineOf, type ColorName } from '../src/lib/spine.ts';

test('每個書背顏色的書名都讀得清楚', () => {
  for (const [name, c] of Object.entries(PALETTE)) assert.ok(contrast(c.fill, c.ink) >= 4.5, `${name} ${contrast(c.fill, c.ink)}`);
});

test('同一本書每次都是同一個樣子', () => {
  assert.deepEqual(spineOf({ title: '小王子' }), spineOf({ title: '小王子' }));
});

test('顏色順序：指定的、封面的、依書名分配', () => {
  assert.equal(spineOf({ title: 'x', spineColor: '磚紅', coverColor: '深藍' }).color, '磚紅');
  assert.equal(spineOf({ title: 'x', coverColor: '深藍' }).color, '深藍');
});

test('白色書背只在指定時出現', () => {
  assert.equal(spineOf({ title: 'x', spineColor: '白' }).fill, PALETTE.白.fill);
  for (let i = 0; i < 300; i++) assert.notEqual(spineOf({ title: `書${i}` }).color, '白');
});

test('頁數越多越厚，而且有上下限', () => {
  const width = (pages: number) => spineOf({ title: '書', pages }).width;
  assert.ok(width(200) < width(500));
  assert.equal(width(10), 42);
  assert.equal(width(5000), 58);
});

test('長書名放得進書背', () => {
  for (const format of [undefined, '文庫本', '大開本'] as const)
    for (let n = 1; n <= 22; n++) {
      const s = spineOf({ title: '書'.repeat(n), format, pages: 100 });
      const perLine = Math.ceil(n / s.lines);
      assert.ok(s.fontSize >= (s.lines === 2 ? 12 : 14), `${n} 字 ${s.fontSize}px`);
      assert.ok(perLine * s.fontSize * 1.1 <= s.height - 16, `${n} 字超出 ${format}`);
      assert.ok(s.lines * s.fontSize * 1.3 <= s.width, `${n} 字太寬`);
    }
});

test('色票對到自己', () => {
  for (const [name, c] of Object.entries(PALETTE)) if (name !== '白') assert.equal(nearestColor(hexToRgb(c.fill)), name);
});

test('常見封面顏色對到合理的書背', async () => {
  const cases: [string, ColorName[]][] = [
    ['#ffffff', ['骨白']], ['#111111', ['炭黑']], ['#888888', ['暖灰']], ['#c8102e', ['磚紅']], ['#7a1020', ['磚紅']],
    ['#0b2e6f', ['深藍']], ['#ffd400', ['赭黃']], ['#0f6b3a', ['松綠']], ['#f7b6c6', ['乾燥玫瑰']], ['#6a3a94', ['梅紫']],
  ];
  for (const [background, ok] of cases) {
    const png = await sharp({ create: { width: 40, height: 60, channels: 3, background } }).png().toBuffer();
    const got = await coverColor(png);
    assert.ok(ok.includes(got), `${background} → ${got}`);
  }
});

test('搜尋：全形半形、大小寫、台臺、多個關鍵字', () => {
  const text = normalize('臺北人 白先勇 Ａstro 約翰．伯格');
  for (const q of ['台北', 'astro', '白先勇 臺北', '約翰伯格', '']) assert.ok(matches(text, q), q);
  assert.ok(!matches(text, '台北 張愛玲'));
});

test('白底封面改取占一成以上的顏色，不夠才用骨白', async () => {
  const cover = (band: number) =>
    sharp({ create: { width: 100, height: 150, channels: 3, background: '#ffffff' } })
      .composite([{ input: { create: { width: 100, height: band, channels: 3, background: '#1e6b3f' } }, left: 0, top: 0 }])
      .png()
      .toBuffer();
  assert.equal(await coverColor(await cover(40)), '松綠');
  assert.equal(await coverColor(await cover(4)), '骨白');
});

test('小物：指定的放第一個，兩件不重複，同一本書每次都一樣', () => {
  const all = ['mug', 'vase', 'cat'];
  assert.equal(pickObjects({ id: 'a', object: 'cat' }, all)[0], 'cat');
  for (const id of ['a', 'b', 'c', 'd', 'e']) {
    const pair = pickObjects({ id }, all);
    assert.equal(new Set(pair).size, 2);
    assert.deepEqual(pair, pickObjects({ id }, [...all].reverse()));
  }
  assert.deepEqual(pickObjects({ id: 'a' }, []), []);
  assert.throws(() => pickObjects({ id: 'a', object: 'dog' }, all), /dog/);
});

test('材質：同一本書每次都一樣，炭黑不用 snow', () => {
  assert.deepEqual(paintOf('猴杯', '深藍'), paintOf('猴杯', '深藍'));
  for (let i = 0; i < 300; i++) assert.notEqual(paintOf(`書${i}`, '炭黑').texture, 'snow');
});

test('書背直排時，書名和數字之間不留空格', () => {
  assert.equal(spineOf({ title: '魔女 1' }).text, '魔女1');
  assert.equal(spineOf({ title: 'NOMA 餐廳發酵實驗' }).text, 'NOMA 餐廳發酵實驗');
});

test('小分類照設定的順序分區，沒填的放最後，空的不出現', () => {
  const book = (subcategory?: string) => ({ data: { subcategory } });
  const books = [book('翻譯'), book(), book('台灣'), book('翻譯')];
  assert.deepEqual(inSections(books, ['台灣', '中國', '翻譯']).map((s) => [s.sub, s.books.length]), [['台灣', 1], ['翻譯', 2], [undefined, 1]]);
  assert.equal(inSections([book(), book()]).length, 1);
});

test('閱讀日期可以只寫年、寫到月或寫到日，不存在的日期不收', () => {
  assert.equal(formatReadDate(readDate(2024)!), '2024 年');
  assert.equal(formatReadDate(readDate('2024-05')!), '2024 年 5 月');
  assert.equal(formatReadDate(readDate(new Date('2024-05-03'))!), '2024 年 5 月 3 日');
  for (const bad of ['2024-13', '2024-02-30', '去年', '24', '']) assert.equal(readDate(bad), null, bad);
});

test('打開的書：外國作者只寫姓', () => {
  assert.equal(shortAuthor('加布列．賈西亞．馬奎斯'), '馬奎斯');
  assert.equal(shortAuthor('瑞內．雷澤比、大衛．齊爾柏'), '雷澤比、齊爾柏');
  assert.equal(shortAuthor('吳明益'), '吳明益');
});

test('打開的書：段落之間空一行，放不下就整段移到下一頁，太長的才拆開', () => {
  assert.deepEqual(flowPassages([4], 10), { gaps: [0], pages: 1 });
  assert.deepEqual(flowPassages([4, 5], 10), { gaps: [0, 1], pages: 1 });
  assert.deepEqual(flowPassages([4, 6], 10), { gaps: [0, 6], pages: 2 });
  assert.deepEqual(flowPassages([10, 3], 10), { gaps: [0, 0], pages: 2 });
  assert.deepEqual(flowPassages([2, 15], 10), { gaps: [0, 1], pages: 2 });
});

test('打開的書：每一頁剛好出現一次，由右往左讀', () => {
  for (const single of [true, false])
    for (let pages = 1; pages <= 8; pages++) {
      const seen = Array.from({ length: spreadCount(pages, single) }, (_, i) => pagesOn(i, single)).flatMap(({ right, left }) => (right === undefined ? [left] : [right, left]));
      assert.deepEqual(seen.slice(0, pages), Array.from({ length: pages }, (_, i) => i));
      assert.ok(seen.length - pages <= 1);
    }
});
