import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stripsFor } from '../src/lib/letter.ts';

const names = (textHeight: number) => stripsFor(textHeight, 200).map((s) => s.image);

test('a short note still opens to a top and a bottom strip', () => {
  assert.deepEqual(names(80), ['top', 'bottom']);
  assert.deepEqual(names(400), ['top', 'bottom']);
});

test('a longer note gets more strips, always enough for the text', () => {
  assert.deepEqual(names(401), ['top', 'middle-1', 'bottom']);
  assert.deepEqual(names(900), ['top', 'middle-1', 'middle-2', 'middle-1', 'bottom']);
  for (let height = 0; height < 4000; height += 37) assert.ok(names(height).length * 200 >= height);
});

test('neighbouring strips never look the same', () => {
  const strips = stripsFor(3000, 200).map((s) => `${s.image}${s.turned}`);
  strips.forEach((s, i) => assert.notEqual(s, strips[i + 1]));
});
