import type { Lesson } from '../../types';

export const firstMatch: Lesson = {
  id: 'first-match',
  title: 'Find the first of many',
  minutes: 12,
  review: { status: 'draft' },
  steps: [
    {
      id: 'learn',
      kind: 'learn',
      visual: 'first-match',
      intro:
        'Here some numbers appear more than once, and we want the first 23. Binary search can land on any of them. So when it finds a match, it remembers the index and keeps looking in the half before it. When nothing is left to search, the last index it remembered is the first match.',
      hints: ['Watch where the word “first” goes after each match.', 'After a match, see which end moves: lo or hi.'],
    },
    {
      id: 'estimate',
      kind: 'estimate',
      code: `// found is the index of any match.
// n is the length of nums. Think of the worst case.
function walkBack(nums: number[], found: number): number {
  let i = found;
  while (i > 0 && nums[i - 1] === nums[found]) i--;
  return i;
}`,
      answer: 'O(n)',
      why: {
        'O(1)': 'That is the best case, when the number before is already different. In the worst case every number is the same, and it walks a long way.',
        'O(log n)': 'That would need the part that is left to halve each time. This loop moves back by one.',
        'O(n)': 'If every number is the same, it walks from the match all the way to index 0. Twice as many numbers can mean twice as many steps. Halving again avoids this walk.',
        'O(n²)': 'That usually comes from a loop inside a loop over the same numbers. Here there is one loop, and it passes each number at most once.',
      },
      hints: ['Imagine a list where every number is 7, and found is the last index.', 'How far does i move each time the loop runs?'],
    },
    {
      id: 'predict',
      kind: 'predict',
      mode: 'trace',
      visual: 'first-match',
      input: { nums: [4, 9, 9, 9, 15, 20, 26], target: 9 },
      fields: ['lo', 'hi', 'mid'],
      rounds: 4,
      hints: ['A match does not end this search. It moves hi, as if the number were too big.', 'The search ends when lo is past hi. Then there is no mid.'],
    },
    {
      id: 'order',
      kind: 'order',
      prompt:
        'The first match has every smaller number before it. So its index is also how many numbers are smaller. Build a function that uses halving to count the numbers below a limit. The numbers are in order.',
      entry: 'countBelow',
      lines: [
        'function countBelow(nums: number[], limit: number): number {',
        '  let lo = 0, hi = nums.length - 1;',
        '  while (lo <= hi) {',
        '    const mid = Math.floor((lo + hi) / 2);',
        '    if (nums[mid] < limit) lo = mid + 1;',
        '    else hi = mid - 1;',
        '  }',
        '  return lo;',
        '}',
      ],
      tests: [
        { args: [[3, 6, 6, 10], 6], expected: 1 },
        { args: [[3, 6, 6, 10], 7], expected: 3, note: '7 is not in the list' },
        { args: [[3, 6, 6, 10], 1], expected: 0 },
        { args: [[3, 6, 6, 10], 50], expected: 4, note: 'every number is below 50' },
        { args: [[], 5], expected: 0 },
      ],
      hints: ['lo and hi must exist before the loop can compare them.', 'The answer is ready only after the loop has ended.'],
    },
    {
      id: 'explain',
      kind: 'explain',
      question: 'The search has found the number it wants. Why does it keep going, and why only to the left?',
      model:
        'The same number can appear more than once, so the match may not be the first. The numbers are in order, so an earlier match can only be to the left. Anything to the right comes later, so it cannot be the first. If nothing earlier turns up, the remembered index is the answer.',
      points: ['It says that the number can appear more than once.', 'It says that an earlier match can only be on the left.', 'It says that the match is remembered, in case it is the first.'],
      hints: ['What could be next to the match, if numbers can repeat?', 'What if there is no earlier match? What does the search need to have kept?'],
    },
    {
      id: 'fix',
      kind: 'fix',
      prompt: 'This function should return the index of the first match, or -1 if there is none. It has one bug. When a number appears more than once, it can return a later one. Find the bug and fix it.',
      entry: 'findFirst',
      starter: `function findFirst(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;
  let first = -1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) first = mid;
    if (nums[mid] <= target) lo = mid + 1;
    else hi = mid - 1;
  }
  return first;
}`,
      solution: `function findFirst(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;
  let first = -1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) first = mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return first;
}`,
      tests: [
        { args: [[1, 6, 6, 6, 14], 6], expected: 1 },
        { args: [[8, 8, 8, 8], 8], expected: 0, note: 'every number matches' },
        { args: [[1, 6, 9, 14], 9], expected: 2, note: 'only one match' },
        { args: [[1, 6, 9, 14], 7], expected: -1, note: '7 is not there' },
        { args: [[], 3], expected: -1, note: 'no numbers at all' },
      ],
      hints: ['Follow the code by hand with the list [8, 8, 8, 8] and the target 8. Which end moves after a match?', 'After a match, the search should go on in the half before it.'],
    },
  ],
};
