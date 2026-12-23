import { expect, test } from 'vitest';
import { runInNode } from '../../../../scripts/run-in-node';
import { describeMatch, FIRST_CODE, FIRST_NUMS, highlightedMatch, searchFirst } from './first-match';
import { ROUNDS } from './rounds';

test.each<[string, readonly number[], number, ReturnType<typeof searchFirst>]>([
  ['goes on after a match', [4, 9, 9, 9, 15, 20, 26], 9, [
    { lo: 0, hi: 6, mid: 3, first: 3 },
    { lo: 0, hi: 2, mid: 1, first: 1 },
    { lo: 0, hi: 0, mid: 0, first: 1 },
    { lo: 1, hi: 0, mid: null, first: 1 },
  ]],
  ['every number matches', [5, 5], 5, [{ lo: 0, hi: 1, mid: 0, first: 0 }, { lo: 0, hi: -1, mid: null, first: 0 }]],
  ['not found', [2], 3, [{ lo: 0, hi: 0, mid: 0, first: null }, { lo: 1, hi: 0, mid: null, first: null }]],
  ['empty', [], 1, [{ lo: 0, hi: -1, mid: null, first: null }]],
])('traces a search for the first match: %s', (_, nums, target, states) => {
  expect(searchFirst({ nums, target })).toEqual(states);
});

const inputs = [FIRST_NUMS, [7, 7, 7, 7, 7]].flatMap((nums) => nums.flatMap((n) => [n - 1, n, n + 1]).map((target) => ({ nums, target })));

test('the picture, the code beside it and indexOf agree', () => {
  for (const { nums, target } of inputs) {
    const place = nums.indexOf(target);
    expect(searchFirst({ nums, target }).at(-1)?.first ?? -1).toBe(place);
    expect(runInNode(FIRST_CODE, 'findFirst', [nums, target]).outcome).toEqual({ kind: 'returned', json: String(place) });
  }
});

test('highlights the line that decided each look', () => {
  const input = { nums: FIRST_NUMS, target: 23 };
  expect(searchFirst(input).map((look) => FIRST_CODE.split('\n')[highlightedMatch(input, look)]?.trim())).toEqual([
    'lo = mid + 1;',
    'if (nums[mid] === target) first = mid;',
    'if (nums[mid] === target) first = mid;',
    'return first;',
  ]);
  const small = { nums: [2, 5, 8], target: 2 };
  expect(FIRST_CODE.split('\n')[highlightedMatch(small, { lo: 0, hi: 2, mid: 1, first: null })]?.trim()).toBe('hi = mid - 1;');
});

test('every state has its own sentence', () => {
  for (const input of inputs) {
    const looks = searchFirst(input);
    const sentences = looks.map((look, i) => describeMatch(input, look, i));
    expect(new Set(sentences).size).toBe(looks.length);
    expect(sentences.at(-1)).toMatch(input.nums.includes(input.target) ? /The first \d+ is at index/ : /is not here/);
  }
});

test('Predict gives the reason for each value after a match', () => {
  const [, second] = ROUNDS['first-match']({ nums: [4, 9, 9, 9, 15, 20, 26], target: 9 });
  expect(second?.answers.hi).toEqual({ value: 2, why: '9 was a match, but there may be an earlier one, so hi moved to the index before it.' });
  expect(second?.answers.lo).toEqual({ value: 0, why: '9 was a match, so only hi moved. lo stayed.' });
});
