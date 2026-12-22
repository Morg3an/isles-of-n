import { expect, test } from '@playwright/test';

// The development server builds a page when it is first asked for, and that can make every open page reload.
test('every page the development tests use is built before they start', async ({ request }) => {
  for (const path of ['/dev/styles', '/dev/player', '/logbook', '/island/lighthouse-point/sample', '/dev/runner', '/runner']) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
});
