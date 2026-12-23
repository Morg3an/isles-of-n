# 012: The map and the first full lesson

**Status:** review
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

- [x] A new player can go from the title screen to a finished lesson by mouse, by touch and by keyboard alone. One browser test for each, on the development server. The keyboard one reaches every control with the Tab key
- [x] Progress is still there after a reload. The same three tests
- [x] The lesson passes `check:content` and stays a `draft`
- [x] The map works at 360 px and has a list version for screen readers. Browser tests at 1280 and 360 px: a list of 20 named buttons, at least 44 px each, no axe problems. The map is that list, so there is no second version to keep in step
- [x] The performance limits in `architecture.md` are met, with the numbers reported below. A browser test fails if a page sends more than 200 KB of compressed JavaScript before the editor loads

## Notes

- Morgan sees locked islands in this task, so Lighthouse Point must be open in development even though it needs Array Row.
- Stop after this task. Phase 1 continues once Morgan has played it.

## Handover

- `src/domain/progress.ts` holds what each island needs, and works out what is open, finished and next.
- `src/features/map/` draws the map. `art.tsx` has the 20 drawings, `chart.ts` where they are and the dotted routes, `map-screen.tsx` the buttons, the boat and the card.
- `/` has a Set sail button and the lighthouse.
- `halving.lesson.ts` is the draft lesson, six steps.
- A finished lesson says so and links back to the map. After the last step, Next leads to any step that was skipped.
- Compressed JavaScript in a production build: `/` 166 KB, `/map` 169 KB, the lesson 179 KB before the editor. The limit is 200 KB, checked for `/`, `/map` and every published lesson.
- The map can be used after 1.9 s with 1.6 Mbit/s, 150 ms delay and a processor slowed 4 times. The limit is 2.5 s. This is a simulation, not a phone.

On the real site the map has nothing to play until a lesson is reviewed. Lighthouse Point also stays locked there until Type Cove and Array Row have lessons.

**Not tested:** Safari, real phones, a real screen reader.

## Found along the way

- `scripts/content-checks.test.ts` takes about 80 seconds, because it starts the TypeScript compiler for almost every test.
- Finishing a step gives no XP yet, and the card does not say what an island teaches.
- The bar still links to `/arcade`, `/library` and `/style`, which do not exist yet.
