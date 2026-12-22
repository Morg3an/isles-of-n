# 004: Genny

**Status:** review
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

- [x] Every mood has a different gallery line, and a test proves no line is repeated
- [x] After seven quick pokes she tucks behind the nearest visible panel with only her ear tips showing, and is back after about six seconds
- [x] If that panel scrolls away or redraws, she stays attached or moves to another one
- [x] A hint can be opened while she sulks
- [x] She never covers a focused control or the text cursor
- [x] With reduced motion she does not slide, bob or spin

## Notes

- Test timings with fake timers.
- Check by eye at phone size: this is where she is most likely to cover something.

## Handover

**What changed**

- `src/features/genny/`: `brain.ts` (moods, events, pokes, sulking; knows nothing of the page), `face.tsx` (the drawing), `places.ts` (perches and what she must not cover), `genny.tsx` (puts them together).
- `messages/en.ts`: every line she says. The gallery lines come from `docs/genny.md`. About 20 reaction lines are new and need Morgan's eye.
- `needsOutline` in `src/domain/contrast.ts`: a thin outline when her colours are too close to the sea.
- `Panel` takes a `ref`. `/dev/styles` has a Genny section.

**How each point was checked**

| Point | Check |
|---|---|
| Different lines | `brain.test.ts` |
| Sulks after seven pokes, back after six seconds | `brain.test.ts` with fake timers, `genny.spec.ts` in the browser |
| Panel scrolls away or redraws | `genny.spec.ts` |
| Hint while she sulks | `brain.test.ts`, `genny.spec.ts` |
| Never covers focus or the text cursor | `genny.spec.ts`: Tab through the page at 1280 and 390 px, then a text box opened right on top of her, then one that fills the screen |
| Reduced motion and calm | `genny.spec.ts`: nothing inside her animates |

Also looked at by eye at 1280 and 390 px.

**Not tested:** Safari, real phones, a real screen reader, the real code editor (task 007).

**Left for the task that needs it:** the "How am I doing?" menu item (needs progress), saving the setting (008), the 600 ms typing pause and once-per-detection rule (007), staying hidden in minigames, sounds, and falling asleep when idle.

## Found along the way

- For 011: two lines of her speech are 67 px tall and the top bar is 64 px (56 px on phones), so leave a little space above the first line of code.
