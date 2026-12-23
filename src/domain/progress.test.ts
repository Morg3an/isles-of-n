import { expect, test } from 'vitest';
import { progress } from './progress';

const doneAt = { doneAt: '2026-12-23T09:00:00.000Z' };
const lesson = (id: string, ...steps: string[]) => ({ id, steps });
const first = { id: 'first', name: 'First', needs: [], lessons: [lesson('one', 'learn', 'fix'), lesson('two', 'learn')] };
const second = { id: 'second', name: 'Second', needs: ['first'], lessons: [lesson('one', 'learn')] };
const third = { id: 'third', name: 'Third', needs: ['first', 'second'], lessons: [] };

const almost = { 'first/one/learn': doneAt, 'first/one/fix': doneAt };
const all = { ...almost, 'first/two/learn': doneAt };
const see = (steps: Record<string, typeof doneAt>) => {
  const { islands, next } = progress([first, second, third], steps);
  return { open: islands.filter(({ open }) => open).map(({ id }) => id), finished: islands.filter(({ finished }) => finished).map(({ id }) => id), next };
};

test('a new player starts at the island that needs nothing', () => {
  expect(see({})).toEqual({ open: ['first'], finished: [], next: 'first' });
});

test('counts finished steps, and only those of that lesson', () => {
  const { islands } = progress([first, second], { 'first/one/fix': doneAt, 'first/one/gone': doneAt, 'second/one/learn': doneAt });
  expect(islands[0]?.lessons.map(({ done, finished }) => [done, finished])).toEqual([[1, false], [0, false]]);
});

test('an island opens when everything it needs is finished', () => {
  expect(see(almost)).toEqual({ open: ['first'], finished: [], next: 'first' });
  expect(see(all)).toEqual({ open: ['first', 'second'], finished: ['first'], next: 'second' });
  expect(see({ ...all, 'second/one/learn': doneAt })).toEqual({ open: ['first', 'second', 'third'], finished: ['first', 'second'], next: 'second' });
});

test('an island that was started stays open when an earlier one gets a new lesson', () => {
  const longer = { ...first, lessons: [...first.lessons, lesson('new', 'learn')] };
  const open = (steps: Record<string, typeof doneAt>) => progress([longer, second], steps).islands.map((island) => island.open);
  expect(open(all)).toEqual([true, false]);
  expect(open({ ...all, 'second/one/learn': doneAt })).toEqual([true, true]);
});

test('an island with no lessons yet is never finished', () => {
  expect(progress([third, { ...first, needs: ['third'] }], all).islands.map(({ open, finished }) => [open, finished])).toEqual([[false, false], [true, true]]);
  expect(progress([{ ...third, needs: [] }], {})).toMatchObject({ next: 'third', islands: [{ open: true, finished: false }] });
});
