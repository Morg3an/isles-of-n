# 006: The code runner

**Status:** todo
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

- [ ] Every attempt in the `security.md` table is a browser test, and passes in Chromium, Firefox and WebKit against the production build
- [ ] A test that never ends is marked "timed out" and the tests after it still run
- [ ] A flood of messages does not freeze the page
- [ ] Messages from any other window, or with an old `runId`, are ignored
- [ ] Opening `/runner` directly is harmless
- [ ] The same tests pass on a Vercel preview. Morgan deploys it; list the exact steps for him

## Notes

- Do not loosen the sandbox or the CSP to make something work. Stop and ask.
- Sandboxed frames differ between browsers. If WebKit behaves differently, write down what you saw before changing the design.

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
