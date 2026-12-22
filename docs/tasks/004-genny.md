# 004: Genny

**Status:** todo
**Depends on:** 003
**Read first:** `docs/genny.md`, `docs/design-system.md` (motion)

## Goal

Genny lives on the page: moods, perches, speech, poking and sulking.

## Build

- Her drawing and 13 faces, ported from the prototype
- `usePerch`, and the rules for choosing one
- An event system: features send events, and Genny picks a mood and a line
- The help menu, poking, and sulking behind a real card
- Settings: on, calm, off

## Accepted when

- [ ] Every mood has a different gallery line, and a test proves no line is repeated
- [ ] After seven quick pokes she tucks behind the nearest visible panel with only her ear tips showing, and is back after about six seconds
- [ ] If that panel scrolls away or redraws, she stays attached or moves to another one
- [ ] A hint can be opened while she sulks
- [ ] She never covers a focused control or the text cursor
- [ ] With reduced motion she does not slide, bob or spin

## Notes

- Test timings with fake timers.
- Check by eye at phone size: this is where she is most likely to cover something.

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
