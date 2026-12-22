# 006: The code runner

**Status:** review
**Depends on:** 001
**Read first:** `docs/security.md`, `docs/architecture.md` (running and reading)

## Goal

Player code runs safely in the browser, and nothing it does can reach the game.

## Build

- The `/runner` page with its own headers
- Page side, frame and worker, using the protocol in `security.md`
- Type stripping with Sucrase, with readable syntax errors
- Timeouts, size limits and a cancel button

## Accepted when

- [x] Every attempt in the `security.md` table is a browser test, and passes in Chromium, Firefox and WebKit against the production build
- [x] A test that never ends is marked "timed out" and the tests after it still run
- [x] A flood of messages does not freeze the page
- [x] Messages from any other window, or with an old `runId`, are ignored
- [x] Opening `/runner` directly is harmless
- [ ] The same tests pass on a Vercel preview. Morgan deploys it; list the exact steps for him

## Notes

- Do not loosen the sandbox or the CSP to make something work. Stop and ask.
- Sandboxed frames differ between browsers. If WebKit behaves differently, write down what you saw before changing the design.

## Handover

**What changed**

- `src/runner/`: `host.ts` (page side), `frame.ts`, `worker.ts`, `protocol.ts` and `strip.ts`.
- `/runner`: plain HTML with its own headers, set in `next.config.ts`.
- `/dev/runner`: runs code by hand, with a cancel button. Development only. The real screen is task 011.
- Playwright and CI now use Firefox and WebKit for the runner tests.
- Sucrase 3.35.1 is a new dependency (decision 34).

**How each point was checked**

| Point | Check |
|---|---|
| Attack table, timeouts, flood, opening `/runner` | `tests/e2e/runner.spec.ts`, in all three engines, against the production build. A local server counts connections, so "blocked" means nothing arrived |
| Wrong window, old `runId`, cancel, syntax errors | `tests/e2e/dev/runner.spec.ts`, in Chromium |
| Message shapes and limits | Unit tests in `src/runner/` |

**WebKit differs in one way:** it lets the frame use `caches`, but the store is empty, separate from ours, and gone by the next run. The design did not change.

**Not tested:** a Vercel preview (steps for Morgan are in `docs/testing.md`), Safari itself, and real phones.

## Found along the way

- For 011: `json` is not valid JSON for `undefined`, `NaN` or a cut result. Treat a failed `JSON.parse` as a wrong answer.
- For 011: a run can end as `failed`, when the connection drops or the frame crashes. Say so, and offer to try again.
- For 011: only Chromium gives the line of a syntax error that Sucrase misses, such as the same `const` twice.
- For 011: a `Map` or `Set` shows as `{}`. Print its contents before a lesson uses one.
