# 018: The moving sea

**Status:** todo
**Depends on:** 014
**Read first:** `docs/design-system.md`

## Goal

The map feels alive, and nothing gets harder to read or press.

## Build

- Waves that drift slowly
- Islands that bob by 2 to 3 px at different times, and a boat that rocks
- Ripples at the shores, behind the boat while it sails, and where the player taps

## Accepted when

- [ ] The buttons never move. A browser test compares their places over time
- [ ] With Calm or reduced motion nothing moves
- [ ] Only `transform` and `opacity` are animated, and the map still meets the limits in `docs/architecture.md`
- [ ] Morgan has looked at it on a real Android phone

## Notes

- Do not animate anything with a backdrop blur, or behind one

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
