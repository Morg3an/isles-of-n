import { expect, test } from '@playwright/test';

// The development server builds a page when it is first asked for, and that can make every open page reload.
test('every page the development tests use is built before they start', async ({ request }) => {
  // Eight cold builds beside the other browser tests can take longer than the usual 30 seconds.
  test.setTimeout(120_000);
  for (const path of ['/', '/map', '/dev/styles', '/dev/player', '/logbook', '/island/lighthouse-point/sample', '/island/lighthouse-point/halving', '/island/lighthouse-point/first-match', '/dev/runner', '/runner']) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
});
