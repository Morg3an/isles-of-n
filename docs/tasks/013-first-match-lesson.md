# 013: The second Lighthouse Point lesson

**Status:** review
**Depends on:** 012
**Read first:** `docs/learning-design.md`, `docs/content-guide.md`

## Goal

A second lesson at Lighthouse Point: when a number appears more than once, find the first one, still by halving.

## Build

- A `first-match` visual for Learn and Predict, using the same row of numbers as `binary-search`
- A draft lesson with all six steps

## Accepted when

- [x] The picture, the code beside it and `indexOf` give the same answer. A unit test tries every number in two lists, and the numbers next to them
- [x] Learn and Predict go on after a match, and Predict says why `hi` moved. Unit tests, and a browser test on the development server
- [x] The lesson passes `check:content`, stays a `draft`, and is not in the production build
- [x] Nothing is wider than the screen at 1280 and 390 px

## Notes

- Out of scope: the island's Build challenge, because it changes the `Island` type, and its Library links, because each link must be opened first. Each needs its own task.
- The sample lesson stays, because the browser tests use it. Players never see it.

## Handover

- `src/features/lesson/visuals/first-match.ts` is the search, its code and its sentences. `search.ts` now shares its Predict reasons through `toRounds`, and `binary-search.tsx` draws both.
- `content/en/lighthouse-point/first-match.lesson.ts` is the draft.
- `VisualId` has a second name. The shape of the content types has not changed.

**Please check when you play it:** the title, the 12 minutes, and whether counting the numbers below a limit is a good Order step.

**Not tested:** Safari, real phones, a real screen reader.

## Found along the way

Nothing.
