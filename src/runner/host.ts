import { isFromFrame, LIMITS, type Json, type Result, type Run } from './protocol';

export type Ending =
  | { kind: 'finished' | 'cancelled' | 'too-long' }
  | { kind: 'syntax-error'; line: number; message: string };

let current = new AbortController();
let runs = 0;

export const cancelRun = () => current.abort();

/** Runs `entry` once for each list of arguments. A new run cancels the one before it. */
export async function runTests(
  code: string,
  entry: string,
  argsList: readonly (readonly Json[])[],
  onResult: (index: number, result: Result) => void,
): Promise<Ending> {
  current.abort();
  const { signal } = (current = new AbortController());
  if (new Blob([code]).size > LIMITS.code) return { kind: 'too-long' };

  const { stripTypes } = await import('./strip');
  if (signal.aborted) return { kind: 'cancelled' };
  const stripped = stripTypes(code);
  if (!('js' in stripped)) return { kind: 'syntax-error', ...stripped };
  const run: Run = { type: 'run', runId: String(++runs), js: stripped.js, entry, argsList };

  return new Promise((resolve) => {
    // A new frame for each run. Removing it stops everything inside, which is also how cancel works.
    const frame = document.createElement('iframe');
    frame.hidden = true;
    // Never add allow-same-origin. See docs/security.md.
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.src = '/runner';

    let next = 0;
    const end = (ending: Ending) => {
      removeEventListener('message', hear);
      frame.remove();
      resolve(ending);
    };
    const hear = ({ source, data }: MessageEvent<unknown>) => {
      // The frame's origin is "null", so only its window can prove who is speaking.
      if (source !== frame.contentWindow || !isFromFrame(data)) return;
      // The frame's origin is "null", so no target origin can be named either.
      if (data.type === 'ready') return frame.contentWindow?.postMessage(run, '*');
      if (data.runId !== run.runId) return;
      if (data.type === 'finished') return end({ kind: 'finished' });
      if (data.index < next || data.index >= argsList.length) return;
      next = data.index + 1;
      onResult(data.index, { outcome: data.outcome, logs: data.logs });
    };
    addEventListener('message', hear);
    signal.addEventListener('abort', () => end({ kind: 'cancelled' }), { once: true });
    document.body.append(frame);
  });
}
