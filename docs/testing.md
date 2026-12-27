# Testing

Tests let an agent prove its own work, and let Morgan review results rather than guess.

| Kind | Tool | Covers | Runs in |
|---|---|---|---|
| Types | `tsc --noEmit` | Everything, in strict mode with `noUncheckedIndexedAccess` | `bun run check` |
| Lint | ESLint | Import directions, `any`, unsafe HTML, hooks | `bun run check` |
| Unit | Vitest | `domain`, `detect`, visual trace functions, game rules | `bun run check` |
| Content | `check:content` | The list in `content-guide.md` | `bun run check` |
| Browser | Playwright | Whole journeys, the runner, headers, accessibility | `bun run test:e2e` |

## What must have tests

- **Domain logic:** always, written first. Use the real edge cases: empty, one item, duplicates, not found, largest size.
- **Runner:** every row of the attack table in `security.md`, in Chromium, Firefox and WebKit, against a production build.
- **Headers:** the exact CSP for `/runner` and for the other pages, and no `'unsafe-eval'` in production.
- **Contrast:** every preset, plus 1,000 seeded random gradients.
- **Detection:** for each rule, code it must catch and code it must ignore. `any` in a comment, a string and `company` must all be ignored.
- **Saves:** a good file, a cut-off file, an oversized file, unknown keys, `__proto__`, and one real save from every older version.
- **Genny:** no repeated lines, and a hint is available while she sulks.
- **Journeys:** from the title screen, finish a lesson, reload and find it still finished: by mouse, by touch, and by keyboard only.
- **Size:** no page sends more than 200 KB of compressed JavaScript before the editor loads. Published lessons are added by themselves.
- **Shared parts:** `tests/e2e/dev/` tests `/dev/styles` and draft lessons, which production does not have, so it uses the development server on port 3000. Yours is reused if it is running. `warm-up.ts` runs first and opens every page those tests use, because building a page can make open pages reload. Add new pages to it.
- **Accessibility:** an automated axe check on every screen. It finds only some problems, so also try each new screen by keyboard.

## What to avoid

- Testing how something is built instead of what it does.
- Snapshots of whole pages.
- Real waiting. Use fake timers for reviews, rest breaks and Genny.
- Randomness without a fixed seed.

## The runner on a Vercel preview

Morgan does this, because it needs a deployment.

1. Deploy the branch, and copy the preview address.
2. In Vercel, under Settings, Deployment Protection, turn off protection for previews. Otherwise every test sees a login page.
3. Run `PREVIEW_URL=https://the-address.vercel.app bunx playwright test e2e/runner.spec`
4. Turn the protection back on.

## Showing drafts to testers

A Vercel preview shows draft lessons, and the live site never does. Morgan does this:

1. Push a branch other than `main`, and copy the branch's address from Vercel. It stays the same when you push again, so testers keep their progress.
2. Turn off protection for previews, as above. Anyone with the address can then open every preview.
3. Turn it back on when the testing is over.

If a preview has no drafts, check in Vercel, under Settings, Environment Variables, that system environment variables are exposed, then deploy again.

## Running WebKit

WebKit needs system libraries that some Linux systems lack. Leave it out with `--project=chromium --project=firefox`, or run it in Playwright's container.

## CI

On every pull request and every push to `main`: `bun ci`, `check`, `test:e2e` (which builds first), `bun audit --prod --audit-level=high`. Monthly: library links.

A flaky test is a bug. Fix it or remove it with a reason. Do not add retries to hide it.
