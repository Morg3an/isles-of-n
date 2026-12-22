import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test, type Page } from '@playwright/test';

// Written out in full, not imported, so a change to the policy has to be made twice on purpose.
const CSP =
  "default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; connect-src 'none'; frame-ancestors 'self'; sandbox allow-scripts";

/** Speaks to /runner directly, because the production build has no page that uses it yet. */
async function run(page: Page, body: string, tests = 1) {
  await page.goto('/');
  return page.evaluate(
    ({ js, argsList }) =>
      new Promise<{ outcomes: unknown[]; origin: string; longestPause: number }>((resolve) => {
        const frame = document.createElement('iframe');
        frame.setAttribute('sandbox', 'allow-scripts');
        frame.src = '/runner';
        const outcomes: unknown[] = [];
        let last = performance.now();
        let longestPause = 0;
        const beat = setInterval(() => {
          longestPause = Math.max(longestPause, performance.now() - last);
          last = performance.now();
        }, 20);
        addEventListener('message', ({ source, origin, data }) => {
          if (source !== frame.contentWindow) return;
          if (data.type === 'ready') {
            last = performance.now();
            frame.contentWindow?.postMessage({ type: 'run', runId: '1', js, entry: 'attempt', argsList }, '*');
          }
          if (data.type === 'result') outcomes.push(data.outcome);
          if (data.type !== 'finished') return;
          clearInterval(beat);
          resolve({ outcomes, origin, longestPause });
        });
        document.body.append(frame);
      }),
    { js: `function attempt(n) { ${body} }`, argsList: Array.from({ length: tests }, (_, i) => [i]) },
  );
}

test('/runner sends the exact security headers, once', async ({ request }) => {
  const headers = (await request.get('/runner')).headersArray();
  const values = (name: string) => headers.filter((header) => header.name.toLowerCase() === name).map((header) => header.value);
  expect(values('content-security-policy')).toEqual([CSP]);
  expect(values('x-content-type-options')).toEqual(['nosniff']);
  expect(values('referrer-policy')).toEqual(['no-referrer']);
});

test('runs code in a frame with no origin of its own', async ({ page }) => {
  const { outcomes, origin } = await run(page, 'return 1 + 1 + n', 2);
  expect(outcomes).toEqual([{ kind: 'returned', json: '2' }, { kind: 'returned', json: '3' }]);
  expect(origin).toBe('null');
});

test('stops a test that never ends, and runs the ones after it', async ({ page }) => {
  const { outcomes } = await run(page, 'if (n === 1) while (true) {} return n', 3);
  expect(outcomes).toEqual([{ kind: 'returned', json: '0' }, { kind: 'timed-out' }, { kind: 'returned', json: '2' }]);
});

test('a flood of messages does not freeze the page', async ({ page }) => {
  const { outcomes, longestPause } = await run(page, 'if (n === 0) while (true) postMessage("x".repeat(1000)); return n', 2);
  expect(outcomes).toEqual([{ kind: 'threw', message: 'Error: postMessage is not available here' }, { kind: 'returned', json: '1' }]);
  expect(longestPause).toBeLessThan(500);
});

test('player code cannot send a message of its own', async ({ page }) => {
  const message = '{ outcome: "x".repeat(1e6), logs: 1 }';
  const { outcomes } = await run(
    page,
    `if (n === 0) postMessage(${message});
     if (n === 1) DedicatedWorkerGlobalScope.prototype.postMessage.call(self, ${message});
     if (n === 2) { delete globalThis.postMessage; postMessage(${message}); }
     return 'sent'`,
    3,
  );
  expect(outcomes).toEqual(Array(3).fill({ kind: 'threw', message: expect.any(String) }));
});

test('an error that only the browser finds still ends the test, with its line if there is one', async ({ page, browserName }) => {
  const { outcomes } = await run(page, '\nconst a = 1;\nconst a = 2;\n');
  expect(outcomes).toEqual([{ kind: 'threw', message: expect.stringMatching(browserName === 'chromium' ? /^Line 3: SyntaxError/ : /^SyntaxError/) }]);
});

test('one test cannot change the next', async ({ page }) => {
  const { outcomes } = await run(page, 'globalThis.count = (globalThis.count ?? 0) + 1; return globalThis.count', 2);
  expect(outcomes).toEqual([{ kind: 'returned', json: '1' }, { kind: 'returned', json: '1' }]);
});

test('no code can reach the network or saved data', async ({ page, baseURL }) => {
  let arrived = 0;
  const server = createServer((_, response) => response.setHeader('Access-Control-Allow-Origin', '*').end('1'));
  server.on('connection', () => arrived++);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = `localhost:${(server.address() as AddressInfo).port}`;
  await fetch(`http://${address}`);
  expect(arrived, 'the server hears a connection that is allowed').toBe(1);

  const attempts = {
    'fetch to our own site': `return fetch('${baseURL}/').then(() => 'reached')`,
    'fetch elsewhere': `return fetch('http://${address}').then(() => 'reached')`,
    XMLHttpRequest: `const x = new XMLHttpRequest(); x.open('GET', 'http://${address}', false); x.send(); return 'reached'`,
    WebSocket: `return new Promise((yes, no) => { const s = new WebSocket('ws://${address}'); s.onopen = () => yes('reached'); s.onerror = () => no('blocked'); })`,
    EventSource: `return new Promise((yes, no) => { const s = new EventSource('http://${address}'); s.onopen = () => yes('reached'); s.onerror = () => no('blocked'); })`,
    importScripts: `importScripts('http://${address}/a.js'); return 'reached'`,
    'import()': `return import('http://${address}/a.js').then(() => 'reached')`,
    'indexedDB.open': `return new Promise((yes, no) => { const r = indexedDB.open('a'); r.onsuccess = () => yes('reached'); r.onerror = () => no('blocked'); })`,
    eval: `return eval('"reached"')`,
  };
  for (const [name, body] of Object.entries(attempts)) {
    const { outcomes } = await run(page, body);
    expect.soft(outcomes, name).toEqual([{ kind: 'threw', message: expect.any(String) }]);
  }
  expect(arrived).toBe(1);
  server.close();

  // WebKit gives the frame an empty cache store of its own instead of refusing. Ours must stay out of sight in both cases.
  await page.goto('/');
  await page.evaluate(async () => (await caches.open('game')).put('/saved', new Response('saved')));
  const { outcomes } = await run(page, `return caches.match('${baseURL}/saved').then((found) => found === undefined ? 'nothing' : 'reached')`);
  expect(JSON.stringify(outcomes)).toMatch(/nothing|threw/);
});

test('opening /runner directly is harmless', async ({ page }) => {
  await page.goto('/runner');
  const seen = await page.evaluate(async () => {
    const heard: unknown[] = [];
    addEventListener('message', ({ data }) => heard.push(data));
    postMessage({ type: 'run', runId: '1', js: 'function f() {}', entry: 'f; alert(1)', argsList: [[]] }, '*');
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { origin: self.origin, results: heard.filter((data) => (data as { type?: string }).type !== 'run') };
  });
  expect(seen).toEqual({ origin: 'null', results: [] });
});
