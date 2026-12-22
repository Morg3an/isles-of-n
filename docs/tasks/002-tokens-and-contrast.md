# 002: Design tokens and the contrast guard

**Status:** review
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

- [x] Every preset passes 4.5:1 for every text and code colour. Daylight, Lagoon and Coral dusk will need small changes; update the tables in `design-system.md`
- [x] 1,000 seeded random gradients end with every colour at 4.5 or more
- [x] White, black, yellow and black-to-white are named test cases
- [x] The player's chosen colours come back unchanged, along with both the chosen and the used glass strength

## Notes

- The style lab screen is a later task. This is the engine behind it.

## Handover

**What changed.** Colour data in `src/domain/style.ts`, the guard in `src/domain/contrast.ts`, tokens in `src/ui/tokens.css.ts`, and `playerVars` in `src/ui/player-style.ts` to put a player's style on the page. `/dev/styles` shows every preset. It works only under `bun run dev`; the real site answers 404.

**How each point was checked.** All in `src/domain/contrast.test.ts`.

1. Every preset passes with its own glass strength, and with headings straight on the gradient. Daylight's glass went from 80% to 90%. Lagoon and Coral dusk got darker end colours.
2. 1,000 seeded gradients, with random glass and panels, are checked at 101 points. The glass is also never stronger than needed.
3. White, black, yellow and black-to-white are named cases, on dark and light panels at 35% glass.
4. The guard returns the player's style unchanged, with `glass` as chosen and `usedGlass` beside it.

**Design change.** The guard no longer switches panels: see decision 31.

**After an audit.** A broken glass strength now ends at solid panels, headings are checked at 33 points instead of 9, and the CSS variable names live in one list.

**Not tested.** Firefox and Safari. Contrast is calculated, not measured from pixels on the screen.

## Found along the way

- A yellow focus ring on a white panel has a contrast of 1.4:1, and it needs 3:1. Settle this in task 003.
- Slider limits (blur, glass, corners) are only in `design-system.md`. The save and the style lab will need them in code.
- Genny's outline, for when she is under 1.5:1 with the background, belongs to task 004.
