# 002: Design tokens and the contrast guard

**Status:** todo
**Depends on:** 001
**Read first:** `docs/design-system.md`

## Goal

All colours, presets and style settings exist in code, and no choice can make text unreadable.

## Build

- Tokens as vanilla-extract variables
- `src/domain/contrast.ts`, as pure functions, built test-first
- The six presets and five Genny palettes as typed data
- A development page showing every preset with panel text and code

## Accepted when

- [ ] Every preset passes 4.5:1 for every text and code colour. Daylight, Lagoon and Coral dusk will need small changes; update the tables in `design-system.md`
- [ ] 1,000 seeded random gradients end with every colour at 4.5 or more
- [ ] White, black, yellow and black-to-white are named test cases
- [ ] The player's chosen colours come back unchanged, along with both the chosen and the used glass strength

## Notes

- The style lab screen is a later task. This is the engine behind it.

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
