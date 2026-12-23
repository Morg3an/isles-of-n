# 010: Estimate, Predict, Order and Explain

**Status:** review
**Depends on:** 005, 008, 009
**Read first:** `docs/learning-design.md`

## Goal

The four steps between watching and coding, all hands-on.

## Build

- Estimate, with an explanation for every option
- Predict: `trace` rounds for lo, mid and hi, plus `output` questions
- Order, with dragging, buttons and keyboard
- Explain, with a model answer and self-marking
- Hints and saving for each step

## Accepted when

- [x] Trace: a player fills in lo, mid and hi by tapping cells or typing, then sees that step play. A wrong field shows the right value and why
- [x] Order: works by mouse, by touch and by keyboard alone, and announces moves to screen readers
- [x] Order: accepts every order listed as correct
- [x] Explain: says clearly that the player marks their own answer
- [x] Leaving halfway and coming back restores the work

## Notes

- Consider a split if the diff gets large: Estimate and Explain first, then Predict, then Order.

## Handover

**What changed**

- `src/features/lesson/lesson-screen.tsx`: one step at a time, with tabs, hints and a Next button. Coming back opens the first unfinished step. Two steps of one kind get a number, such as "Predict 1".
- `estimate.tsx`, `predict.tsx`, `trace.tsx`, `order.tsx`, `explain.tsx` and `hints.tsx`: one file for each part.
- `visuals/rounds.ts` turns a visual's own states into questions, each value with its reason. The content check uses it too.
- `order-lines.ts` mixes, moves and marks the lines. The mix is always the same, so the page built ahead of time matches.
- `use-draft.ts`: half-done work goes in the save's `drafts` as JSON. The save format did not change. Each step checks its own draft.
- `src/ui/kit.tsx` gains `IconButton` and `Result`, taken out of the dialog and `OptionButton`.
- The content check has new rules for Estimate, Predict, Order and Explain. They are in `docs/content-guide.md`.

**How each point was checked**

| Point | Check |
|---|---|
| Trace by tapping and typing, with the right value and why | `tests/e2e/dev/lesson.spec.ts`. Every reason: `visuals/rounds.test.ts` |
| Order by mouse, touch and keyboard, with moves announced | `lesson.spec.ts`, with real touch events in Chromium |
| Order accepts every listed order | `order-lines.test.ts`. The sample lesson has only one order |
| Explain says the player marks it | `lesson.spec.ts` |
| Work comes back after a reload | `lesson.spec.ts`, for all four steps. Drafts with impossible values open as if new |
| Keyboard, 1280, 390 and 360 px, axe | `lesson.spec.ts` |

**Not tested:** a real screen reader, real phones, and dragging in Safari or Firefox.

**Limits:** the page does not scroll by itself while a line is dragged. The arrow buttons and the keyboard cover that.

## Found along the way

- For 011: put Genny on the lesson page, pass her the hint with `useGennyHint`, and send `answer:wrong` from Estimate, Predict and Order.
