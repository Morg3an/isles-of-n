import { LIMITS, type Outcome } from './protocol';

// This function reaches the worker as text, so it can use nothing from outside itself.
function harness(limits: typeof LIMITS) {
  const post = globalThis.postMessage.bind(globalThis);
  const { stringify } = JSON;
  const logs: string[] = [];
  const cut = (text: string, limit: number) => (text.length > limit ? `${text.slice(0, limit)}… (cut)` : text);

  function show(value: unknown): string {
    if (typeof value === 'number' || value === undefined) return String(value);
    const json: string | undefined = stringify(value, function (this: unknown, _key, item: unknown) {
      // JSON would turn both of these into null, and a wrong answer could look right.
      if (typeof item === 'number' && !Number.isFinite(item)) return String(item);
      return item === undefined && Array.isArray(this) ? 'undefined' : item;
    });
    return json ?? String(value);
  }

  /** Printing must never fail a right answer, and JSON cannot hold a looped list or a bigint. */
  function print(value: unknown): string {
    if (typeof value === 'string' || value instanceof Error) return String(value);
    try {
      return show(value);
    } catch {
      return String(value);
    }
  }

  // shortcut: a Map or Set prints as {}, print its contents when a lesson needs it.
  const log = (...values: unknown[]) => {
    if (logs.length > limits.logs) return;
    const line = values.map(print).join(' ');
    logs.push(logs.length === limits.logs ? '… (cut)' : cut(line, limits.logLine));
  };
  Object.assign(console, { log, info: log, warn: log, error: log, debug: log });

  const finish = (outcome: Outcome) => post({ outcome, logs });
  const threw = (error: unknown) => finish({ kind: 'threw', message: cut(String(error), limits.result) });
  const returned = (value: unknown) => {
    try {
      finish({ kind: 'returned', json: cut(show(value), limits.result) });
    } catch (error) {
      threw(error);
    }
  };

  Object.assign(globalThis, {
    // Leaves `post` above as the only way out.
    postMessage() {
      throw new Error('postMessage is not available here');
    },
    __islesRun(entry: () => (...args: unknown[]) => unknown, args: unknown[]) {
      try {
        const value = entry()(...args);
        if (value instanceof Promise) value.then(returned, threw);
        else returned(value);
      } catch (error) {
        threw(error);
      }
    },
  });
  // The clock starts now, so a slow phone is not blamed for the time a worker takes to start.
  post('started');
}

export const HARNESS = `(${String(harness)})(${JSON.stringify(LIMITS)});`;

/**
 * One test as a whole script. The frame gets this function as text too.
 * Strict mode, as in a TypeScript module: a misspelt variable is an error, not a new global.
 */
export function testScript(harnessText: string, js: string, entry: string, args: readonly unknown[]): string {
  return `"use strict";${harnessText}\n${js}\n;__islesRun(() => ${entry}, ${JSON.stringify(args)});`;
}
