import vm from 'node:vm';
import type { Json, Result } from '../src/runner/protocol';
import { stripTypes } from '../src/runner/strip';
import { HARNESS, testScript } from '../src/runner/worker';

/** Runs our own lesson code the way the game's worker does. Never give it player code: `node:vm` is not a sandbox. */
export function runInNode(code: string, entry: string, args: readonly Json[]): Result {
  const threw = (message: string): Result => ({ outcome: { kind: 'threw', message }, logs: [] });
  const stripped = stripTypes(code);
  if (!('js' in stripped)) return threw(`Line ${stripped.line}: ${stripped.message}`);

  let result = threw('gave no result: lesson code must not be async');
  const postMessage = (message: 'started' | Result) => {
    if (message !== 'started') result = message;
  };
  try {
    vm.runInNewContext(testScript(HARNESS, stripped.js, entry, args), { postMessage }, { timeout: 500 });
  } catch (error) {
    return String(error).includes('timed out') ? { outcome: { kind: 'timed-out' }, logs: [] } : threw(String(error));
  }
  return result;
}
