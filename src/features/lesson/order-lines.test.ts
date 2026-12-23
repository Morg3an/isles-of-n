import { expect, test } from 'vitest';
import { isOrder, mark, moveLine, startOrder } from './order-lines';

test.each([5, 6, 7, 8, 9])('%i lines start mixed up, with none missing', (count) => {
  const order = startOrder(count);
  expect(order.toSorted((a, b) => a - b)).toEqual(Array.from({ length: count }, (_, i) => i));
  // No line starts above the one that should follow it.
  expect(order.some((line, i) => order[i + 1] === line + 1)).toBe(false);
});

test.each([[[1, 0, 2]], [[0, 1, 2]]])('%j is an order of three lines', (order) => expect(isOrder(order, 3)).toBe(true));
test.each([[[]], [[0, 1]], [[0, 1, 1]], [[0, 1, 3]], [[0, 1, -1]], [[0, 1, 1.5]]])('%j is not', (order) => expect(isOrder(order, 3)).toBe(false));

test('moves a line up, down and to the ends', () => {
  expect(moveLine([0, 1, 2, 3], 0, 2)).toEqual([1, 2, 0, 3]);
  expect(moveLine([0, 1, 2, 3], 3, 0)).toEqual([3, 0, 1, 2]);
  expect(moveLine([0, 1], 1, 1)).toEqual([0, 1]);
});

test('marks each line against the accepted order it is closest to', () => {
  const lines = ['a', 'b', 'c', 'd'];
  expect(mark([0, 1, 2, 3], lines)).toEqual([true, true, true, true]);
  expect(mark([1, 0, 2, 3], lines)).toEqual([false, false, true, true]);
  expect(mark([1, 0, 2, 3], lines, [[1, 0, 2, 3]])).toEqual([true, true, true, true]);
  expect(mark([1, 0, 3, 2], lines, [[1, 0, 2, 3]])).toEqual([true, true, false, false]);
});

test('two equal lines can swap', () => {
  expect(mark([0, 3, 2, 1], ['a', '}', 'b', '}'])).toEqual([true, true, true, true]);
});

test('two braces that differ only in their indent can swap', () => {
  expect(mark([0, 3, 2, 1], ['a', '  }', 'b', '}'])).toEqual([true, true, true, true]);
});

test('lines that do not belong go at the bottom, in any order', () => {
  expect(mark([0, 1, 3, 2], ['a', 'b'], [], ['x', 'y'])).toEqual([true, true, true, true]);
  expect(mark([0, 2, 1, 3], ['a', 'b'], [], ['x', 'y'])).toEqual([true, false, false, true]);
});
