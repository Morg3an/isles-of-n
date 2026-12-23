import type { Lesson } from '../../types';

export const halving: Lesson = {
  id: 'halving',
  title: 'Find a number by halving',
  minutes: 12,
  review: { status: 'draft' },
  steps: [
    {
      id: 'learn',
      kind: 'learn',
      visual: 'binary-search',
      intro:
        'These numbers are in order, from small to big. Look at the one in the middle. If it is too small, everything before it is too small as well, so you can ignore that half. If it is too big, ignore the other half. Then do the same with what is left. This is called binary search.',
      hints: ['After each look, see which numbers go dark.', 'lo and hi mark the two ends of what is left. Watch which one moves.'],
    },
    {
      id: 'estimate',
      kind: 'estimate',
      code: `function countLooks(n: number): number {
  let looks = 0;
  while (n > 0) {
    n = Math.floor(n / 2);
    looks++;
  }
  return looks;
}`,
      answer: 'O(log n)',
      why: {
        'O(1)': 'That would mean the same number of looks for any n. Here, 8 takes 4 looks and 16 takes 5.',
        'O(log n)': 'Each look halves n, so doubling n adds only one more look. For a million, that is 20 looks.',
        'O(n)': 'That would mean twice the looks for twice the n. Going from 8 to 16 adds only one.',
        'O(n²)': 'That usually comes from a loop inside a loop over the same numbers. Here there is one loop, and n shrinks fast.',
      },
      hints: ['Follow it by hand with n = 8. Then try n = 16.', 'When n doubles, how many more times does the loop run?'],
    },
    {
      id: 'predict',
      kind: 'predict',
      mode: 'trace',
      visual: 'binary-search',
      input: { nums: [3, 7, 11, 18, 24, 29, 35, 42], target: 24 },
      fields: ['lo', 'hi', 'mid'],
      rounds: 3,
      hints: ['lo and hi start at the first and last index. Indexes count from 0.', 'mid is (lo + hi) / 2, rounded down. Compare the number there with 24 to see which end moves.'],
    },
    {
      id: 'order',
      kind: 'order',
      prompt: 'Halving works only when the numbers are in order. Build the function that checks this. A number may be equal to the one before it.',
      entry: 'inOrder',
      lines: [
        'function inOrder(nums: number[]): boolean {',
        '  for (let i = 1; i < nums.length; i++) {',
        '    if (nums[i - 1] > nums[i]) return false;',
        '  }',
        '  return true;',
        '}',
      ],
      tests: [
        { args: [[]], expected: true },
        { args: [[5]], expected: true },
        { args: [[2, 2, 9]], expected: true, note: 'equal numbers are fine' },
        { args: [[1, 8, 3]], expected: false },
        { args: [[4, 1]], expected: false },
      ],
      hints: ['One pair in the wrong order is enough to answer no.', 'You can only answer yes after every pair has been checked.'],
    },
    {
      id: 'explain',
      kind: 'explain',
      question: 'Binary search never looks at most of the numbers. Why can it still be sure?',
      model:
        'The numbers are in order. If the middle one is too small, every number before it is at least as small, so the target cannot be there. If it is too big, the same is true for every number after it. So each look rules out a whole half without reading it.',
      points: ['It says that the numbers are in order.', 'It says that one look at the middle rules out everything on one side.', 'It says why the target cannot be on that side.'],
      hints: ['Imagine the middle number is too small. What do you know about the numbers before it?', 'Would you know the same if the numbers were mixed up?'],
    },
    {
      id: 'fix',
      kind: 'fix',
      prompt: 'This binary search has one bug. Sometimes it says -1, which means “not here”, for a number that is in the list. Find the bug and fix it.',
      entry: 'search',
      starter: `function search(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
      solution: `function search(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
      tests: [
        { args: [[4, 6, 10, 15, 21], 10], expected: 2 },
        { args: [[4, 6, 10, 15, 21], 21], expected: 4, note: 'the last number' },
        { args: [[7], 7], expected: 0, note: 'only one number' },
        { args: [[4, 6, 10, 15, 21], 5], expected: -1, note: '5 is not there' },
        { args: [[], 3], expected: -1, note: 'no numbers at all' },
      ],
      hints: ['Follow the code by hand with the list [7] and the target 7. Does the loop run?', 'When lo and hi are the same, one number is still left to look at.'],
    },
  ],
};
