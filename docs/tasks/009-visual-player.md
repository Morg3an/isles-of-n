# 009: The Learn step and the search visual

**Status:** todo
**Depends on:** 003, 005
**Read first:** `docs/learning-design.md` (Learn, Predict), `docs/content-guide.md`

## Goal

A reusable step-through player, and binary search as its first visual.

## Build

- A trace is a list of plain states, made by a pure function
- The player: Play, Pause, Step, Back, Restart, with matching code highlight and a sentence for each step
- The numbered buoys visual, where tapping a number searches for it

## Accepted when

- [ ] The trace is tested for found, not found, first, last, one item and empty
- [ ] Every state has a text version for screen readers
- [ ] Works by keyboard and at 360 px
- [ ] A second, tiny visual can be added without changing the player

## Notes

- The same trace function supplies the answers for Predict in task 010.

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
