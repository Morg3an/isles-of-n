import { afterEach, expect, test, vi } from 'vitest';
import { lighthousePoint } from '../content/en/lighthouse-point/island';
import { sample } from '../content/en/lighthouse-point/sample.lesson';
import { withoutDrafts } from '../content/published';
import type { Island, Lesson, Step } from '../content/types';
import { checkContent } from './content-checks';

const FILE = 'content/en/lighthouse-point/sample.lesson.ts';
const check = (island: Partial<Island>, files = [FILE]) => checkContent([{ ...lighthousePoint, lessons: [sample], ...island }], files);

afterEach(() => vi.unstubAllEnvs());

/** One step of the sample lesson, changed. Alone, because checking the others every time is slow. */
function broken(id: string, change: object): string[] {
  const steps = sample.steps.filter((step) => step.id === id).map((step) => ({ ...step, ...change }) as Step);
  return check({ lessons: [{ ...sample, steps }] });
}

const ORDER = {
  entry: 'add',
  lines: ['function add(a: number, b: number): number {', '  let total = a;', '  const more = b;', '  total += more;', '  return total;', '}'],
  tests: [{ args: [1, 2], expected: 3 }],
};
const [right, ...wrong] = [
  { text: '[1,10,9]', correct: true, why: 'a' },
  { text: '[1,9,10]', why: 'b' },
];
const solve = (body: string) => ({ solution: `function largest(nums: number[]): number {\n  ${body}\n}` });
const solution = (id: string) => sample.steps.flatMap((step) => ('solution' in step && step.id === id ? [step.solution] : []))[0];
const GOOD = 'return Math.max(...nums);';

test('the sample lesson has every kind of step and no problems', () => {
  const kinds = new Set(sample.steps.map((step) => step.kind));
  expect([...kinds].sort()).toEqual(['build', 'estimate', 'explain', 'fix', 'learn', 'order', 'predict']);
  expect(check({})).toEqual([]);
});

test.each<[string, string, object, string]>([
  ['a wrong solution', 'fix', solve('return nums.length;'), 'the solution is wrong: largest([3,9,4]) gave 3, expected 9'],
  ['a solution that never ends', 'fix', solve('while (true) {}'), 'largest([3,9,4]) never finished'],
  ['a misspelt entry', 'fix', { entry: 'larges' }, 'ReferenceError: larges is not defined'],
  ['a starter that already works', 'fix', { starter: solve(GOOD).solution }, 'the starter passes every test'],
  ['a starter that always fails', 'fix', { starter: solve('return NaN;').solution }, 'the starter fails every test'],
  ['no tests', 'build', { tests: [] }, 'has no tests'],
  ['a solution that does not compile', 'fix', solve(`const a: string = 1; ${GOOD}`), 'the solution does not compile, line 2'],
  ['a solution with any', 'fix', solve(`const a: any = nums; return Math.max(...a);`), 'the solution uses "any"'],
  ['a line too long for a phone', 'fix', solve(`${GOOD} // ${'x'.repeat(40)}`), 'the solution has a line over 60 characters'],
  ['a starter with a type error', 'fix', { starter: solve('const a: string = 1; return nums[0] ?? 0;').solution }, 'the starter does not compile, line 2'],
  ['a finished build starter', 'build', { starter: solution('build') }, 'the starter passes every test'],
  ['an unreadable build starter', 'build', { starter: 'function countEven((' }, 'the unfinished starter does not compile, line 1'],
  ['a broken example', 'estimate', { code: 'function last(nums: any { return' }, 'the example does not compile, line 1'],
  ['output code with a type error', 'predict-output', { code: 'const a: string = [1,10,9];\nconsole.log(a);' }, 'the example does not compile, line 1'],
  ['no model answer', 'explain', { model: ' ' }, 'needs a model answer'],
  ['one point', 'explain', { points: ['a'] }, 'needs 2 to 4 points'],
  ['five points', 'explain', { points: ['a', 'b', 'c', 'd', 'e'] }, 'needs 2 to 4 points'],
  ['a blank point', 'explain', { points: ['a', 'b', ' '] }, 'needs 2 to 4 points, none of them blank'],
  ['one hint', 'learn', { hints: ['One.'] }, 'needs 2 or 3 hints, but has 1'],
  ['four hints', 'learn', { hints: ['1', '2', '3', '4'] }, 'needs 2 or 3 hints, but has 4'],
  ['a hint with the code', 'fix', { hints: ['Look.', 'Try let best=-Infinity;'] }, 'hint 2 contains the solution'],
  ['a hint with the growth', 'estimate', { hints: ['It is O(1).', 'Look.'] }, 'hint 1 contains the solution'],
  ['an answer with no reason', 'estimate', { why: {} }, 'the answer O(1) has no "why"'],
  ['a blank reason', 'estimate', { why: { 'O(1)': ' ' } }, 'the answer O(1) has no "why"'],
  ['three growth options', 'estimate', { why: { 'O(1)': 'a', 'O(n)': 'b', 'O(n²)': 'c' } }, 'needs four options'],
  ['a wrong output answer', 'predict-output', { options: [{ ...right, text: '[1]' }, ...wrong] }, 'says "[1]", but the code prints "[1,10,9]"'],
  ['two output options', 'predict-output', { options: [right, ...wrong].slice(0, 2) }, 'needs four options, but has 2'],
  ['no correct option', 'predict-output', { options: wrong }, 'needs exactly one correct option, but has 0'],
  ['two correct options', 'predict-output', { options: [right, right] }, 'needs exactly one correct option, but has 2'],
  ['the same option twice', 'predict-output', { options: [right, { text: '[1,10,9]', why: 'b' }] }, 'two options have the same text'],
  ['a shared reason', 'predict-output', { options: [right, { text: 'x', why: 'a' }] }, 'every option needs its own "why"'],
  ['output code that fails', 'predict-output', { code: 'nope();' }, 'the code failed with "ReferenceError: nope is not defined"'],
  ['a second order that is not listed', 'order', ORDER, 'order [0, 2, 1, 3, 4, 5] also works'],
  ['a listed order that fails', 'order', { ...ORDER, alsoCorrect: [[0, 2, 1, 3, 4, 5], [0, 1, 2, 4, 3, 5]] }, 'order [0, 1, 2, 4, 3, 5] is wrong'],
  ['an extra line that is a real line', 'order', { extra: ['let total = 0;'] }, 'the extra line "let total = 0;" is also a real line'],
  ['an extra line that works too', 'order', { extra: ['    total = total + n;'] }, 'the extra line "total = total + n;" also works in place of a real line'],
  ['an extra line too long for a phone', 'order', { extra: ['x'.repeat(61)] }, 'the extra line has a line over 60'],
  ['four lines to order', 'order', { ...ORDER, lines: ORDER.lines.slice(2) }, 'needs 5 to 9 lines, but has 4'],
  ['ten lines to order', 'order', { ...ORDER, lines: [...ORDER.lines, '', '', '', ''] }, 'needs 5 to 9 lines, but has 10'],
  ['two rounds', 'predict-trace', { rounds: 2 }, 'needs 3 to 5 rounds, but has 2'],
  ['six rounds', 'predict-trace', { rounds: 6 }, 'needs 3 to 5 rounds, but has 6'],
  ['more rounds than the search has', 'predict-trace', { rounds: 4 }, 'asks for 4 rounds, but the search ends after 3'],
  ['an unknown field', 'predict-trace', { fields: ['lo', 'middle'] }, 'the visual has no field "middle"'],
  ['no fields', 'predict-trace', { fields: [] }, 'has no fields to fill in'],
  ['input the visual cannot read', 'predict-trace', { input: [1, 2, 3] }, 'the visual cannot read this input'],
  ['a search in numbers that are not sorted', 'predict-trace', { input: { nums: [2, 8, 5, 12, 16, 23, 31], target: 31 } }, 'the visual cannot read this input'],
  ['a listed order with a missing line', 'order', { ...ORDER, alsoCorrect: [[0, 1, 9]] }, 'must use every line number from 0 to 5 once'],
])('refuses %s, naming the file and step', (_, id, change, problem) => {
  const found = broken(id, change);
  expect(found.join('\n')).toContain(problem);
  expect(found.every((line) => line.startsWith(`${FILE}: step "${id}": `))).toBe(true);
});

test('an order step with two valid orders passes when both are listed', () => {
  expect(broken('order', { ...ORDER, alsoCorrect: [[0, 2, 1, 3, 4, 5]] })).toEqual([]);
});

test('two closing braces in a row may swap without being listed', () => {
  const lines = ['function total(rows: number[][]): number {', '  let sum = 0;', '  for (const row of rows) {', '    for (const n of row) {', '      sum += n;', '    }', '  }', '  return sum;', '}'];
  expect(broken('order', { entry: 'total', lines, tests: [{ args: [[[1, 2], [3]]], expected: 6 }] })).toEqual([]);
});

test('an extra line may be a wrong version of a real one', () => {
  expect(broken('order', { extra: ['    total = n;', '  let total = 1;'] })).toEqual([]);
});

test('a solution may log', () => {
  expect(broken('fix', solve(`console.log(nums); ${GOOD}`))).toEqual([]);
});

test('ids must be unique and well formed', () => {
  expect(check({ lessons: [sample, sample] })).toEqual(['content/en/lighthouse-point/island.ts: id "sample" is used twice']);
  const twice = sample.steps.map((step) => (step.id === 'learn' ? { ...step, id: 'order' } : step));
  expect(check({ lessons: [{ ...sample, steps: twice }] })).toEqual([`${FILE}: id "order" is used twice`]);
  expect(broken('learn', { id: 'Learn me' })).toEqual([`${FILE}: id "Learn me" must be lower case with hyphens`]);
});

test('every lesson file belongs to an island, and every lesson has a file', () => {
  const lost = 'content/en/lighthouse-point/lost.lesson.ts';
  expect(check({}, [FILE, lost])).toEqual([expect.stringContaining(`${lost}: no island lists this lesson`)]);
  expect(check({}, [])).toEqual([expect.stringContaining(`${FILE}: this file does not exist`)]);
});

test.each(['', 'yesterday', '2026-02-30', '2026-12'])('refuses a link checked on "%s"', (checkedOn) => {
  const link = { title: 'Arrays', site: 'MDN', url: 'https://example.com', kind: 'article', level: 'beginner', why: 'Clear.' } as const;
  expect(check({ links: [{ ...link, checkedOn }] })).toEqual([expect.stringContaining('island.ts: link "Arrays": checkedOn must be a real date')]);
  expect(check({ links: [{ ...link, checkedOn: '2026-12-22' }] })).toEqual([]);
});

test.each(['http://example.com', 'example.com/arrays', 'javascript:alert(1)'])('refuses a link to "%s"', (url) => {
  const link = { title: 'Arrays', site: 'MDN', url, kind: 'article', level: 'beginner', why: 'Clear.', checkedOn: '2026-12-22' } as const;
  expect(check({ links: [link] })).toEqual([expect.stringContaining('link "Arrays": url must start with https://')]);
});

test.each([undefined, 'soon'])('refuses a lesson reviewed on %s', (reviewedOn) => {
  const review = { status: 'reviewed', reviewedOn } as const;
  expect(check({ lessons: [{ ...sample, review }] })).toEqual([`${FILE}: a reviewed lesson needs a real reviewedOn date such as 2026-12-22`]);
});

test('refuses a lesson with no steps', () => {
  expect(check({ lessons: [{ ...sample, steps: [] }] })).toEqual([`${FILE}: has no steps`]);
});

test('production keeps reviewed lessons only', () => {
  const reviewed: Lesson = { ...sample, id: 'done', review: { status: 'reviewed', reviewedOn: '2026-12-22' } };
  const [island] = withoutDrafts([{ ...lighthousePoint, lessons: [sample, reviewed] }]);
  expect(island?.lessons).toEqual([reviewed]);
});

test.each([
  ['development', undefined, true],
  ['production', 'preview', true],
  ['production', 'production', false],
  ['production', undefined, false],
])('with NODE_ENV %s and VERCEL_ENV %s, drafts are shown: %s', async (node, vercel, shown) => {
  vi.stubEnv('NODE_ENV', node);
  vi.stubEnv('VERCEL_ENV', vercel);
  vi.resetModules();
  const { islands, showsDrafts } = await import('../content/published');
  expect(showsDrafts).toBe(shown);
  expect(islands.flatMap(({ lessons }) => lessons).some(({ review }) => review.status === 'draft')).toBe(shown);
});
