# 012: The map and the first full lesson

**Status:** todo
**Depends on:** 004, 010, 011
**Read first:** `docs/world.md`, `docs/content-guide.md`, `docs/product.md`

## Goal

One complete path through the game, ready for Morgan to play.

## Build

- The map with every island drawn, open or locked by what it needs
- An island card with its lessons and progress
- A draft of the first Lighthouse Point lesson, with all six steps
- Finishing the lesson, returning to the map, and seeing it marked

## Accepted when

- [ ] A new player can go from the title screen to a finished lesson by mouse, by touch and by keyboard alone
- [ ] Progress is still there after a reload
- [ ] The lesson passes `check:content` and stays a `draft`
- [ ] The map works at 360 px and has a list version for screen readers
- [ ] The performance limits in `architecture.md` are met, with the numbers reported. A browser test fails if a page sends more than 200 KB of compressed JavaScript before the editor loads

## Notes

- Morgan sees locked islands in this task, so Lighthouse Point must be open in development even though it needs Array Row.
- Stop after this task. Phase 1 continues once Morgan has played it.

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
