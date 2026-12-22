import { LIMITS, type FromFrame, type Result, type Run } from './protocol';
import { HARNESS, testScript } from './worker';

// This function reaches the page as text, so it can use nothing from outside itself.
function frame(script: typeof testScript, harness: string, ms: number) {
  const send = (message: FromFrame) => parent.postMessage(message, '*');
  let busy = false;

  function test({ js, entry, runId, argsList }: Run, index: number) {
    const args = argsList[index];
    if (!args) return send({ type: 'finished', runId });

    const url = URL.createObjectURL(new Blob([script(harness, js, entry, args)], { type: 'text/javascript' }));
    // A new worker for each test, so one test cannot change the next.
    const worker = new Worker(url);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let over = false;
    const finish = (result: Result) => {
      if (over) return;
      over = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      send({ type: 'result', runId, index, ...result });
      test({ type: 'run', js, entry, runId, argsList }, index + 1);
    };
    const threw = (message: string) => finish({ outcome: { kind: 'threw', message: message.slice(0, 1000) }, logs: [] });

    worker.onmessage = ({ data }: MessageEvent<unknown>) => {
      if (data === 'started' && timer === undefined) {
        timer = setTimeout(() => finish({ outcome: { kind: 'timed-out' }, logs: [] }), ms);
      } else if (typeof data === 'object' && data !== null && 'outcome' in data && 'logs' in data) {
        // The game page checks every field before it uses this.
        finish(data as Result);
      } else {
        // The worker blocks postMessage. If a browser has a way around that, the first stray message ends the test.
        threw('postMessage is not available here');
      }
    };
    worker.onerror = (event) => {
      event.preventDefault();
      // Firefox and WebKit give no message or line for a syntax error.
      const { message = 'SyntaxError: the browser cannot read this code', lineno = 0 } = event as Partial<ErrorEvent>;
      // The player's code starts on the line after the harness.
      const line = lineno - harness.split('\n').length;
      threw(`${line > 0 ? `Line ${line}: ` : ''}${message.replace(/^Uncaught /, '')}`);
    };
  }

  addEventListener('message', ({ source, data }: MessageEvent<Partial<Run> | null>) => {
    if (source !== parent || busy || data?.type !== 'run') return;
    const { runId, js, entry, argsList } = data;
    if (typeof runId !== 'string' || typeof js !== 'string' || typeof entry !== 'string') return;
    if (!/^[\w$]+$/.test(entry) || !Array.isArray(argsList)) return;
    busy = true;
    test({ type: 'run', runId, js, entry, argsList }, 0);
  });
  send({ type: 'ready' });
}

// "<" is escaped so the text can never close the script element.
const harnessText = JSON.stringify(HARNESS).replaceAll('<', '\\u003c');

export const RUNNER_PAGE = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Runner</title><script>(${String(frame)})(${String(testScript)}, ${harnessText}, ${LIMITS.ms})</script></html>`;
