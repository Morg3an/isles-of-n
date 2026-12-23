import { expect, test } from 'vitest';
import { parseAnswer, ROUNDS } from './rounds';

const rounds = (nums: number[], target: number) => ROUNDS['binary-search']({ nums, target });
const values = (nums: number[], target: number) => rounds(nums, target).map(({ answers }) => [answers.lo?.value, answers.hi?.value, answers.mid?.value]);
const why = (nums: number[], target: number, round: number, field: string) => rounds(nums, target)[round]?.answers[field]?.why;

test('the example in learning-design.md', () => {
  expect(values([2, 5, 8, 12, 16, 23, 31], 23)).toEqual([[0, 6, 3], [4, 6, 5]]);
});

test('mid is none when nothing is left, and hi can be below zero', () => {
  expect(values([5], 1)).toEqual([[0, 0, 0], [0, -1, null]]);
  expect(why([5], 1, 1, 'mid')).toContain('nothing is left');
});

test('every value has its own true reason', () => {
  const nums = [2, 5, 8, 12, 16, 23];
  expect(why(nums, 16, 0, 'lo')).toContain('first index');
  expect(why(nums, 16, 0, 'hi')).toContain('last index');
  expect(why(nums, 16, 0, 'mid')).toBe('(0 + 5) / 2 is 2.5. Rounded down, that is 2.');
  expect(why(nums, 16, 1, 'lo')).toBe('8 was too small, so lo moved to the index after it.');
  expect(why(nums, 16, 1, 'hi')).toBe('8 was too small, so only lo moved. hi stayed.');
  expect(why(nums, 16, 1, 'mid')).toBe('(3 + 5) / 2 is 4.');
  expect(why(nums, 2, 1, 'hi')).toBe('8 was too big, so hi moved to the index before it.');
  expect(why(nums, 2, 1, 'lo')).toBe('8 was too big, so only hi moved. lo stayed.');
});

test('refuses input of the wrong shape', () => {
  expect(() => ROUNDS['binary-search']({ nums: 'x' })).toThrow();
});

test.each([['3', 3], [' 03 ', 3], ['-1', -1], ['none', null], ['None', null], ['', undefined], ['1.5', undefined], ['1e3', undefined], ['three', undefined]])(
  'reads "%s" as %s',
  (text, value) => expect(parseAnswer(text)).toBe(value),
);
