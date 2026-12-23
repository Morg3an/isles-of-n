import { expect as baseExpect, test, type Page } from '@playwright/test';

// The development server compiles the frame and the type stripper on first use, which can take over 5 seconds.
const expect = baseExpect.configure({ timeout: 15_000 });

/** The page keeps its text box off until React is ready. Before that, a press does nothing. */
const ready = (page: Page) => expect(page.getByRole('textbox')).toBeEnabled();

test.beforeEach(async ({ page }) => {
  await page.goto('/dev/runner');
  await ready(page);
});

test('strips types, times out one test, keeps logs and finishes the rest', async ({ page }) => {
  await page.getByRole('button', { name: /^Run/ }).click();
  await expect(page.getByRole('log').locator('p')).toHaveText([
    'running',
    '{"index":0,"outcome":{"kind":"returned","json":"2"},"logs":["doubling 1"]}',
    '{"index":1,"outcome":{"kind":"timed-out"},"logs":[]}',
    '{"index":2,"outcome":{"kind":"returned","json":"6"},"logs":["doubling 3"]}',
    '{"kind":"finished"}',
  ]);
  await expect(page.locator('iframe')).toHaveCount(0);
});

test('cancel stops at once, and a new run cancels the old one', async ({ page }) => {
  const log = page.getByRole('log').locator('p');
  await page.getByLabel('Code').fill('function double() { while (true) {} }');
  await page.getByRole('button', { name: /^Run/ }).click();
  await expect(page.locator('iframe')).toHaveCount(1);
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(log).toHaveText(['running', '{"kind":"cancelled"}']);
  await expect(page.locator('iframe')).toHaveCount(0);

  await page.getByRole('button', { name: /^Run/ }).click();
  await expect(page.locator('iframe')).toHaveCount(1);
  await page.getByLabel('Code').fill('function double(n: number) { return n; }');
  await page.getByRole('button', { name: /^Run/ }).click();
  await expect(log.last()).toHaveText('{"kind":"finished"}');
  await expect(page.getByText('{"kind":"cancelled"}')).toHaveCount(1);
  await expect(page.getByText('timed-out')).toHaveCount(0);
});

test('a syntax error gives its line, and very long code is refused', async ({ page }) => {
  await page.getByLabel('Code').fill('function double() {\n  return (;\n}');
  await page.getByRole('button', { name: /^Run/ }).click();
  await expect(page.getByRole('log')).toContainText('{"kind":"syntax-error","line":2,"message":"Unexpected token"}');
  await page.getByLabel('Code').fill('/'.repeat(50_001));
  await page.getByRole('button', { name: /^Run/ }).click();
  await expect(page.getByRole('log')).toContainText('{"kind":"too-long"}');
});

test('a run ends when the frame or the type stripper does not load', async ({ page }) => {
  const log = page.getByRole('log').locator('p');
  await page.clock.install();
  await page.route((url) => url.pathname === '/runner', (route) => route.abort());
  await page.getByRole('button', { name: /^Run/ }).click();
  await expect(page.locator('iframe')).toHaveCount(1);
  await page.clock.fastForward(10_000);
  await expect(log).toHaveText(['running', '{"kind":"failed"}']);
  await expect(page.locator('iframe')).toHaveCount(0);

  await page.unrouteAll();
  await page.reload();
  await ready(page);
  await page.route('**/*runner_strip*', (route) => route.abort());
  await page.getByRole('button', { name: /^Run/ }).click();
  await expect(log).toHaveText(['running', '{"kind":"failed"}']);
});

test('messages from another window, or with an old runId, are ignored', async ({ page }) => {
  // A real frame that also sends forged results for an old run, then a window that is not the frame.
  await page.route('**/runner', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<script>
        const result = (runId, json) => ({ type: 'result', runId, index: 0, outcome: { kind: 'returned', json }, logs: [] });
        onmessage = ({ data }) => {
          parent.postMessage(result('old', 'forged'), '*');
          parent.postMessage({ type: 'finished', runId: 'old' }, '*');
          setTimeout(() => {
            parent.postMessage(result(data.runId, 'real'), '*');
            parent.postMessage({ type: 'finished', runId: data.runId }, '*');
          }, 300);
        };
        parent.postMessage({ type: 'ready' }, '*');
      </script>`,
    }),
  );
  await page.evaluate(() => {
    const outcome = { kind: 'returned', json: 'forged' };
    // Run ids count up from 1, so this forged message has the right id but the wrong sender.
    setInterval(() => postMessage({ type: 'result', runId: '1', index: 0, outcome, logs: [] }), 10);
  });
  await page.getByRole('button', { name: /^Run/ }).click();
  await expect(page.getByRole('log').locator('p')).toHaveText(['running', /"json":"real"/, '{"kind":"finished"}']);
});
