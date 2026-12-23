import { expect, test } from 'vitest';
import type { Json } from '../../../content/types';
import { passes } from './passes';

test.each<[json: string, expected: Json, right: boolean]>([
  ['2', 2, true],
  ['"2"', 2, false],
  ['[1,[2]]', [1, [2]], true],
  ['[1,2]', [2, 1], false],
  ['[1]', [1, 2], false],
  ['[]', {}, false],
  ['null', null, true],
  ['{}', null, false],
  ['{"b":1,"a":2}', { a: 2, b: 1 }, true],
  ['{"a":1}', { b: 1 }, false],
  ['["NaN"]', [null], false],
  // Not JSON.
  ['undefined', null, false],
  ['NaN', null, false],
  ['[1,2,… (cut)', [1, 2], false],
])('%s for %j: %s', (json, expected, right) => {
  expect(passes({ kind: 'returned', json }, expected)).toBe(right);
});

test('no result, an error and a loop that never ends are not passes', () => {
  expect(passes(undefined, null)).toBe(false);
  expect(passes({ kind: 'threw', message: 'null' }, null)).toBe(false);
  expect(passes({ kind: 'timed-out' }, null)).toBe(false);
});
