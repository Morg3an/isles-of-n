# 009: The Learn step and the search visual

**Status:** review
**Depends on:** 003, 005
**Read first:** `docs/learning-design.md` (Learn, Predict), `docs/content-guide.md`

## Goal

A reusable step-through player, and binary search as its first visual.

## Build

- A trace is a list of plain states, made by a pure function
- The player: Play, Pause, Step, Back, Restart, with matching code highlight and a sentence for each step
- The numbered buoys visual, where tapping a number searches for it

## Accepted when

- [x] The trace is tested for found, not found, first, last, one item and empty
- [x] Every state has a text version for screen readers
- [x] Works by keyboard and at 360 px
- [x] A second, tiny visual can be added without changing the player

## Notes

- The same trace function supplies the answers for Predict in task 010.

## Handover

**What changed**

- `src/features/lesson/player.tsx`: the player. A visual gives it a trace, the code, a sentence for each state, the cost and a picture.
- `src/features/lesson/visuals/`: the search trace, its code and the buoys.
- The lesson page shows the Learn step. Reaching the end finishes the step.

**How each point was checked**

| Point | Check |
|---|---|
| Found, not found, first, last, one item, empty | `visuals/search.test.ts`. It also runs the code on the page and compares the answers |
| Every state has a sentence | The same test, for every number and every gap. The sentence is in a live region |
| Keyboard, 360 px, touch sizes, axe | `tests/e2e/dev/lesson.spec.ts`, and by eye at 1280 and 390 px, with reduced motion too |
| A second visual | A countdown on `/dev/player`, in the same test file |

**Not tested:** a real screen reader, Safari, and real phones.

## Found along the way

- For 010: `search()` takes the same input as the sample lesson's trace, and `mid` is `null` when the search has ended.
- For 010: finishing a step gives no XP yet, and nothing leads to the next step.
- The code beside the picture has no colours. The editor in 011 brings them.
