import { expect, test } from 'vitest';
import { runInNode } from '../../scripts/run-in-node';
import { isFromFrame, LIMITS } from './protocol';

const run = (body: string) => runInNode(`function f(): unknown { ${body} }`, 'f', []);

test.each([
  ['return [1, { a: "b" }]', '[1,{"a":"b"}]'],
  ['return undefined', 'undefined'],
  ['return NaN', 'NaN'],
  ['return [NaN, undefined]', '["NaN","undefined"]'],
  ['return null', 'null'],
  ['return { next: undefined }', '{}'],
])('%s is shown as %s', (body, json) => {
  expect(run(body).outcome).toEqual({ kind: 'returned', json });
});

test.each([
  ['throw new Error("no")', 'Error: no'],
  ['return missing', 'ReferenceError: missing is not defined'],
  ['const a: unknown[] = []; a.push(a); return a', 'circular'],
  ['throw null', 'null'],
  ['let result = 0; resutl = 1; return result', 'ReferenceError: resutl is not defined'],
  ['postMessage({ outcome: 1, logs: 1 }); return 1', 'postMessage is not available here'],
])('%s is reported', (body, message) => {
  expect(run(body).outcome).toMatchObject({ kind: 'threw', message: expect.stringContaining(message) });
});

test('a missing function, a broken program and an endless loop each end the test', () => {
  expect(runInNode('const a = 1;', 'f', []).outcome).toMatchObject({ kind: 'threw', message: 'ReferenceError: f is not defined' });
  expect(runInNode('const a = 1; const a = 2;', 'f', []).outcome).toMatchObject({ kind: 'threw' });
  expect(run('while (true) {}').outcome).toEqual({ kind: 'timed-out' });
});

test('printing a value that JSON cannot hold does not fail the test', () => {
  expect(run('const a: Record<string, unknown> = {}; a.next = { prev: a }; console.log("list", a); return 1')).toEqual({
    outcome: { kind: 'returned', json: '1' },
    logs: ['list [object Object]'],
  });
  expect(run('console.log(2n); return 1')).toEqual({ outcome: { kind: 'returned', json: '1' }, logs: ['2'] });
});

test('long results and logs are cut, labelled, and still accepted by the game page', () => {
  const { outcome, logs } = run('for (let i = 0; i < 500; i++) console.log("x".repeat(5000), [i]); return "y".repeat(50_000)');
  expect(outcome).toMatchObject({ kind: 'returned', json: expect.stringMatching(/… \(cut\)$/) });
  expect(logs).toHaveLength(LIMITS.logs + 1);
  expect(logs[0]).toMatch(/… \(cut\)$/);
  expect(logs.at(-1)).toBe('… (cut)');
  expect(isFromFrame({ type: 'result', runId: '1', index: 0, outcome, logs })).toBe(true);
});
