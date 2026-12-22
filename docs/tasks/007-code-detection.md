# 007: Reading code for Genny

**Status:** review
**Depends on:** 004, 006
**Read first:** `docs/architecture.md` (running and reading), `docs/genny.md` (what she reacts to)

## Goal

Genny notices things in the code as it is typed, without running it.

## Build

- A worker that loads the parser on demand (Lezer, decision 37)
- The four rules in `architecture.md`, one file each, built test-first
- A 600 ms pause, results for old text ignored, and events sent to Genny

## Accepted when

- [x] `nums: any` is caught. `any` in a comment, in a string and in `company` is not
- [x] Half-typed code causes no errors
- [x] `while (true)` with a reachable `break` or `return` is left alone
- [x] If the worker fails to load, running tests still works
- [x] `src/detect/` and `src/runner/` do not import each other, enforced by lint
- [x] The parser is not in the first page load

## Notes

- A reaction is one mood and one line. It is not a compiler error and must not look like one.

## Handover

**What changed**

- `src/detect/`: four rules, `detect.ts`, a worker, and `watch.ts` for the page.
- `@lezer/javascript` 1.5.8 is a new dependency (decision 37).
- Genny has a `detect:nested-loop` event with three lines (decision 38).
- `/dev/runner` has Genny on it, so all of this can be tried by hand. Its code box now fits a phone.
- The import rule also checks `new URL('./file', import.meta.url)`, which is how a worker names its file.

**How each point was checked**

| Point | Check |
|---|---|
| What each rule catches and ignores, reachable ways out, half-typed code | `src/detect/detect.test.ts`. One test cuts a sample at every character |
| The 600 ms pause, old answers, reacting once | `src/detect/watch.test.ts`, with fake timers |
| Worker blocked, parser not loaded before typing | `tests/e2e/dev/detect.spec.ts`, in Chromium |
| No imports between `detect` and `runner` | `lint/lint-rules.test.ts` |
| Production headers | By hand, in Chromium and Firefox, on a temporary build that kept `/dev/runner` |

**Not tested:** the worker in WebKit or Safari, and real phones.

## Found along the way

- For 011: `watchCode` reads only after an edit, so her first remark can be about starter code the player did not write. Decide whether she should stay quiet about that.
- `sort()` on words is right without a compare function, but she still remarks on it, and one line says "numbers". A lesson that sorts words should know this.
- She hears nothing while her menu is open or she sulks, so a detection then is lost, not delayed.
