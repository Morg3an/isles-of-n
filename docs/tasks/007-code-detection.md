# 007: Reading code for Genny

**Status:** todo
**Depends on:** 004, 006
**Read first:** `docs/architecture.md` (running and reading), `docs/genny.md` (what she reacts to)

## Goal

Genny notices things in the code as it is typed, without running it.

## Build

- A worker that loads the TypeScript parser on demand
- The four rules in `architecture.md`, one file each, built test-first
- A 600 ms pause, results for old text ignored, and events sent to Genny

## Accepted when

- [ ] `nums: any` is caught. `any` in a comment, in a string and in `company` is not
- [ ] Half-typed code causes no errors
- [ ] `while (true)` with a reachable `break` or `return` is left alone
- [ ] If the worker fails to load, running tests still works
- [ ] `src/detect/` and `src/runner/` do not import each other, enforced by lint
- [ ] The parser is not in the first page load

## Notes

- A reaction is one mood and one line. It is not a compiler error and must not look like one.

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
