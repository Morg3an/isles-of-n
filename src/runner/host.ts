import { isFromFrame, LIMITS, type Json, type Result, type Run } from './protocol';

export type Ending =
  | { kind: 'finished' | 'cancelled' | 'too-long' | 'failed' }
  | { kind: 'syntax-error'; line: number; message: string };

/** Far longer than one test can take, so silence means the frame did not load or has crashed. */
const SILENCE_MS = 10_000;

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

  let stripped;
  try {
    const { stripTypes } = await import('./strip');
    stripped = stripTypes(code);
  } catch {
    // The file did not load, or the code is nested too deeply to read.
    return { kind: signal.aborted ? 'cancelled' : 'failed' };
  }
  if (signal.aborted) return { kind: 'cancelled' };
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
    let silence: ReturnType<typeof setTimeout>;
    const listen = () => {
      clearTimeout(silence);
      silence = setTimeout(() => end({ kind: 'failed' }), SILENCE_MS);
    };
    const end = (ending: Ending) => {
      clearTimeout(silence);
      removeEventListener('message', hear);
      frame.remove();
      resolve(ending);
    };
    const hear = ({ source, data }: MessageEvent<unknown>) => {
      // The frame's origin is "null", so only its window can prove who is speaking.
      if (source !== frame.contentWindow || !isFromFrame(data)) return;
      listen();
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
    listen();
  });
}
