import { expect, test } from 'vitest';
import { runInNode } from '../../../../scripts/run-in-node';
import { CODE, describeLook, highlighted, NUMS, search } from './search';

test.each<[string, readonly number[], number, ReturnType<typeof search>]>([
  ['found', [2, 5, 8, 12, 16, 23, 31], 23, [{ lo: 0, hi: 6, mid: 3 }, { lo: 4, hi: 6, mid: 5 }]],
  ['not found', [2, 5, 8], 6, [{ lo: 0, hi: 2, mid: 1 }, { lo: 2, hi: 2, mid: 2 }, { lo: 2, hi: 1, mid: null }]],
  ['the first', [2, 5, 8], 2, [{ lo: 0, hi: 2, mid: 1 }, { lo: 0, hi: 0, mid: 0 }]],
  ['the last', [2, 5, 8], 8, [{ lo: 0, hi: 2, mid: 1 }, { lo: 2, hi: 2, mid: 2 }]],
  ['one item, found', [7], 7, [{ lo: 0, hi: 0, mid: 0 }]],
  ['one item, not found', [7], 1, [{ lo: 0, hi: 0, mid: 0 }, { lo: 0, hi: -1, mid: null }]],
  ['empty', [], 1, [{ lo: 0, hi: -1, mid: null }]],
])('traces a search: %s', (_, nums, target, states) => {
  expect(search({ nums, target })).toEqual(states);
});

// The targets next to every number too, so each gap is searched.
const targets = NUMS.flatMap((n) => [n - 1, n, n + 1]);

test('the code beside the picture gives the answer the picture shows', () => {
  for (const target of targets) {
    const last = search({ nums: NUMS, target }).at(-1);
    expect(runInNode(CODE, 'search', [NUMS, target]).outcome).toEqual({ kind: 'returned', json: String(last?.mid ?? -1) });
  }
});

test('highlights the line that decided each look', () => {
  const lines = (target: number) => search({ nums: NUMS, target }).map((look) => CODE.split('\n')[highlighted({ nums: NUMS, target }, look)]?.trim());
  expect(lines(56)).toEqual(['if (nums[mid] < target) lo = mid + 1;', 'if (nums[mid] < target) lo = mid + 1;', 'else hi = mid - 1;', 'if (nums[mid] === target) return mid;']);
  expect(lines(100).at(-1)).toBe('return -1;');
});

test('every state has its own sentence', () => {
  for (const target of targets) {
    const input = { nums: NUMS, target };
    const looks = search(input);
    const sentences = looks.map((look, i) => describeLook(input, look, i));
    expect(new Set(sentences).size).toBe(looks.length);
    expect(sentences.at(-1)).toMatch(NUMS.includes(target) ? /Found it at index/ : /is not here/);
  }
  expect(describeLook({ nums: NUMS, target: 56 }, { lo: 0, hi: 11, mid: 5 }, 0)).toBe(
    'Look 1, from 2 to 91. The middle number is 23. That is too small, so ignore it and everything before it.',
  );
});
