import type { Lesson } from '../../types';

/** One step of every kind, to build the lesson screens with. It stays a draft, so players never see it. */
export const sample: Lesson = {
  id: 'sample',
  title: 'Sample lesson',
  minutes: 5,
  review: { status: 'draft' },
  steps: [
    {
      id: 'learn',
      kind: 'learn',
      visual: 'binary-search',
      intro: 'Look at the middle number. If it is too small, ignore the left half. If it is too big, ignore the right half.',
      hints: ['Watch which half goes dark after each look.', 'Count the looks, then count the numbers.'],
    },
    {
      id: 'estimate',
      kind: 'estimate',
      code: `function last(nums: number[]): number | undefined {
  return nums[nums.length - 1];
}`,
      answer: 'O(1)',
      why: {
        'O(1)': 'It reads one place in the array, however long the array is.',
        'O(log n)': 'That would need to halve the array again and again. There is no loop here.',
        'O(n)': 'That would need to visit every number. This visits one.',
        'O(n²)': 'That would need a loop inside a loop. There is no loop here.',
      },
      hints: ['How many numbers does it read?', 'Would a longer array make it read more?'],
    },
    {
      id: 'predict-output',
      kind: 'predict',
      mode: 'output',
      code: `const nums = [10, 9, 1];
console.log(nums.sort());`,
      options: [
        { text: '[1,10,9]', correct: true, why: 'With no comparator, sort() compares the values as text, and "10" comes before "9".' },
        { text: '[1,9,10]', why: 'That is number order. sort() needs a comparator for that.' },
        { text: '[10,9,1]', why: 'sort() changes the array, so the order does not stay the same.' },
        { text: '[9,10,1]', why: 'As text, "9" comes after both "10" and "1".' },
      ],
      hints: ['sort() has no comparator here.', 'Without one, values are compared as text, as in a dictionary.'],
    },
    {
      id: 'predict-trace',
      kind: 'predict',
      mode: 'trace',
      visual: 'binary-search',
      input: { nums: [2, 5, 8, 12, 16, 23, 31], target: 31 },
      fields: ['lo', 'hi', 'mid'],
      rounds: 3,
      hints: ['lo and hi are the ends of the part still being searched.', 'mid is halfway between them, rounded down.'],
    },
    {
      id: 'order',
      kind: 'order',
      prompt: 'Put the lines in order to add up all the numbers.',
      entry: 'sum',
      lines: [
        'function sum(nums: number[]): number {',
        '  let total = 0;',
        '  for (const n of nums) {',
        '    total += n;',
        '  }',
        '  return total;',
        '}',
      ],
      tests: [
        { args: [[]], expected: 0 },
        { args: [[1, 2, 3]], expected: 6 },
      ],
      hints: ['The total has to exist before the loop adds to it.', 'The answer is ready only when the loop has finished.'],
    },
    {
      id: 'explain',
      kind: 'explain',
      question: 'Why does binary search need the numbers to be sorted?',
      model: 'One look at the middle tells us which half to ignore. That only works if everything on one side is smaller and everything on the other side is bigger.',
      points: ['It says that one look rules out a half.', 'It says why order makes that safe.'],
      hints: ['What do you learn from one look at the middle?', 'What could be hiding on the left if the numbers were mixed up?'],
    },
    {
      id: 'fix',
      kind: 'fix',
      prompt: 'This should find the largest number. It gives the wrong answer when every number is below zero.',
      entry: 'largest',
      starter: `function largest(nums: number[]): number {
  let best = 0;
  for (const n of nums) {
    if (n > best) best = n;
  }
  return best;
}`,
      solution: `function largest(nums: number[]): number {
  let best = -Infinity;
  for (const n of nums) {
    if (n > best) best = n;
  }
  return best;
}`,
      tests: [
        { args: [[3, 9, 4]], expected: 9 },
        { args: [[-5, -2, -8]], expected: -2, note: 'every number is below zero' },
      ],
      hints: ['Follow the code by hand with one negative number.', 'What is the starting value compared with?'],
    },
    {
      id: 'fix-loop',
      kind: 'fix',
      prompt: 'This search is broken. For some numbers it never stops.',
      entry: 'search',
      starter: `function search(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid;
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
        { args: [[1, 3, 5, 7, 9], 5], expected: 2 },
        { args: [[1, 3, 5, 7, 9], 9], expected: 4 },
        { args: [[1, 3, 5, 7, 9], 4], expected: -1, note: '4 is not there' },
        { args: [[], 1], expected: -1 },
      ],
      hints: ['Follow lo and hi by hand while it looks for 9.', 'When only two numbers are left, does the part being searched get smaller?'],
    },
    {
      id: 'build',
      kind: 'build',
      prompt: 'Count how many numbers are even.',
      entry: 'countEven',
      starter: `function countEven(nums: number[]): number {
}`,
      solution: `function countEven(nums: number[]): number {
  let count = 0;
  for (const n of nums) {
    if (n % 2 === 0) count++;
  }
  return count;
}`,
      tests: [
        { args: [[]], expected: 0 },
        { args: [[1, 2, 3, 4]], expected: 2 },
        { args: [[0, -2, 7]], expected: 2, note: 'zero and negative numbers can be even' },
      ],
      hints: ['Keep a counter while you go through the numbers.', 'A number is even when dividing it by two leaves nothing over.'],
    },
  ],
};
