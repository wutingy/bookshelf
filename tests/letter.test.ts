import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stripsFor } from '../src/lib/letter.ts';

const names = (textHeight: number) => stripsFor(textHeight, 200).map((s) => s.image);

test('a short note still opens to a top and a bottom strip', () => {
  assert.deepEqual(names(80), ['top', 'bottom']);
  assert.deepEqual(names(416), ['top', 'bottom']);
});

test('a longer note gets more strips', () => {
  assert.deepEqual(names(417), ['top', 'middle-1', 'bottom']);
  assert.deepEqual(names(1000), ['top', 'middle-1', 'middle-2', 'middle-1', 'bottom']);
});

test('neighbouring strips never look the same', () => {
  const strips = stripsFor(3000, 200).map((s) => `${s.image}${s.turned}`);
  strips.forEach((s, i) => assert.notEqual(s, strips[i + 1]));
});
