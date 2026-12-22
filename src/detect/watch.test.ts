import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Detection } from './detect';
import { watchCode } from './watch';

class FakeWorker {
  static all: FakeWorker[] = [];
  onmessage?: (event: { data: unknown }) => void;
  sent: { id: number; code: string }[] = [];
  terminate = vi.fn();
  constructor() {
    FakeWorker.all.push(this);
  }
  postMessage(message: { id: number; code: string }) {
    this.sent.push(message);
  }
  answer(found: Detection[], id = this.sent.at(-1)?.id) {
    this.onmessage?.({ data: { id, found } });
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  FakeWorker.all = [];
  vi.stubGlobal('Worker', FakeWorker);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setup() {
  const found: Detection[] = [];
  const watch = watchCode((name) => void found.push(name));
  const type = (code: string) => {
    watch.changed(code);
    vi.advanceTimersByTime(600);
    const worker = FakeWorker.all[0];
    if (!worker) throw new Error('no worker');
    return worker;
  };
  return { found, watch, type };
}

test('waits until typing has stopped for 600 ms, and loads nothing before that', () => {
  const { watch } = setup();
  watch.changed('a');
  vi.advanceTimersByTime(599);
  watch.changed('ab');
  vi.advanceTimersByTime(599);
  expect(FakeWorker.all).toEqual([]);
  vi.advanceTimersByTime(1);
  expect(FakeWorker.all[0]?.sent.map(({ code }) => code)).toEqual(['ab']);
});

test('ignores an answer about old text', () => {
  const { found, watch, type } = setup();
  const worker = type('let a: any');
  watch.changed('let a: anyone');
  worker.answer(['any']);
  expect(found).toEqual([]);
});

test('names a thing when it appears, and again only after it has gone', () => {
  const { found, type } = setup();
  type('1').answer(['any']);
  type('2').answer(['any', 'while-true']);
  expect(found).toEqual(['any', 'while-true']);
  type('3').answer([]);
  type('4').answer(['any']);
  expect(found).toEqual(['any', 'while-true', 'any']);
  expect(FakeWorker.all).toHaveLength(1);
});

test('after stop, nothing is read or named', () => {
  const { found, watch, type } = setup();
  const worker = type('1');
  watch.changed('2');
  watch.stop();
  vi.advanceTimersByTime(600);
  worker.answer(['any'], 1);
  expect(worker.sent).toHaveLength(1);
  expect(worker.terminate).toHaveBeenCalled();
  expect(found).toEqual([]);
});
