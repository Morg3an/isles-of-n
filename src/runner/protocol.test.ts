import { expect, test } from 'vitest';
import { isFromFrame } from './protocol';

const result = { type: 'result', runId: '1', index: 0, outcome: { kind: 'returned', json: '1' }, logs: [] };

test('accepts every message in the protocol', () => {
  const outcomes = [result.outcome, { kind: 'threw', message: 'no' }, { kind: 'timed-out' }];
  const messages = [{ type: 'ready' }, { type: 'finished', runId: '1' }, ...outcomes.map((outcome) => ({ ...result, outcome }))];
  expect(messages.every(isFromFrame)).toBe(true);
});

test.each([
  null,
  'ready',
  {},
  { type: 'finished' },
  { ...result, runId: 1 },
  { ...result, index: 0.5 },
  { ...result, outcome: { kind: 'returned' } },
  { ...result, outcome: { kind: 'returned', json: 'x'.repeat(20_000) } },
  { ...result, outcome: { kind: 'other' } },
  { ...result, logs: 'no' },
  { ...result, logs: [1] },
  { ...result, logs: Array(1000).fill('x') },
])('refuses bad message %#', (message) => {
  expect(isFromFrame(message)).toBe(false);
});
