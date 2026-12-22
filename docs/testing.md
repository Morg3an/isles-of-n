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
- **Journeys:** finish a lesson, reload and find it still finished, by mouse and again by keyboard only.
- **Shared parts:** `tests/e2e/dev/` tests `/dev/styles`, which production does not have, so it uses the development server on port 3000. Yours is reused if it is running.
- **Accessibility:** an automated axe check on every screen. It finds only some problems, so also try each new screen by keyboard.

## What to avoid

- Testing how something is built instead of what it does.
- Snapshots of whole pages.
- Real waiting. Use fake timers for reviews, rest breaks and Genny.
- Randomness without a fixed seed.

## CI

On every pull request and every push to `main`: `bun ci`, `check`, `test:e2e` (which builds first), `bun audit --prod --audit-level=high`. Monthly: library links.

A flaky test is a bug. Fix it or remove it with a reason. Do not add retries to hide it.
