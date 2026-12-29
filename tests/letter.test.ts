import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stripsFor } from '../src/lib/letter.ts';

const names = (textHeight: number) => stripsFor(textHeight, 200).strips.map((s) => s.image);

test('a short note still opens to a top and a bottom strip', () => {
  assert.deepEqual(names(80), ['top', 'bottom']);
  assert.equal(stripsFor(80, 200).height, 130);
});

test('a longer note gets more strips', () => {
  assert.deepEqual(names(480), ['top', 'bottom']);
  assert.deepEqual(names(520), ['top', 'middle-1', 'bottom']);
  assert.deepEqual(names(1000), ['top', 'middle-1', 'middle-2', 'middle-1', 'bottom']);
});

test('the sheet is exactly as tall as its text, without visible distortion', () => {
  for (let text = 280; text < 4000; text += 37) {
    const { strips, height } = stripsFor(text, 200);
    assert.ok(Math.abs(strips.length * height - text) < 0.01);
    assert.ok(height >= 130 && height <= 250);
  }
});

test('neighbouring strips never look the same', () => {
  const strips = stripsFor(3000, 200).strips.map((s) => `${s.image}${s.turned}`);
  strips.forEach((s, i) => assert.notEqual(s, strips[i + 1]));
});
