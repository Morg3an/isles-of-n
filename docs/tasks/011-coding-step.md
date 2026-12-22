# 011: The Fix step

**Status:** todo
**Depends on:** 006, 007, 008, 010
**Read first:** `docs/learning-design.md` (Fix, Build), `docs/design-system.md` (accessibility)

## Goal

An editor, real tests, and Genny watching.

## Build

- CodeMirror 6 with our code colours, loaded on demand
- Test results: passed, failed with the value returned, threw, or never finished
- Reset, and saving of drafts
- Genny's reactions to runs and detections

## Accepted when

- [ ] Fixing the sample bug from the prototype (`lo = mid`) turns two "never finished" tests green
- [ ] Tab indents, Escape then Tab leaves the editor, and the editor says so
- [ ] Usable at 390 px wide with the on-screen keyboard open
- [ ] Code colours follow the contrast guard in every preset

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
