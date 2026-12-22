# 010: Estimate, Predict, Order and Explain

**Status:** in progress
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

- [ ] Trace: a player fills in lo, mid and hi by tapping cells or typing, then sees that step play. A wrong field shows the right value and why
- [ ] Order: works by mouse, by touch and by keyboard alone, and announces moves to screen readers
- [ ] Order: accepts every order listed as correct
- [x] Explain: says clearly that the player marks their own answer
- [ ] Leaving halfway and coming back restores the work

## Notes

- Consider a split if the diff gets large: Estimate and Explain first, then Predict, then Order.

## Handover

Part 1 of 3: Estimate and Explain. Predict and Order are not built yet, so their tabs do not show.

**What changed**

- `src/features/lesson/lesson-screen.tsx`: one step at a time, with tabs, hints and a Next button. Coming back opens the first unfinished step.
- `estimate.tsx`, `explain.tsx`, `hints.tsx`, and `code.tsx`, which the player now uses too.
- `use-draft.ts`: half-done work goes in the save's `drafts` as JSON. The save format did not change. Each step checks the shape of its own draft.
- The content check asks for four growth options, each with a reason, and for 2 to 4 Explain points.

**How each point was checked**

| Point | Check |
|---|---|
| Explain says the player marks it | `tests/e2e/dev/lesson.spec.ts` |
| Work comes back after a reload | The same file, for a wrong estimate, a written answer and its ticks. Predict and Order still to do |
| Keyboard, 1280, 390 and 360 px, axe | The same file |

**Not tested:** a real screen reader, and real phones.

## Found along the way

- For 011: put Genny on the lesson page, pass her the hint with `useGennyHint`, and send `answer:wrong` from Estimate.
- For Predict: a lesson with both kinds of Predict step gets two tabs with the same name.
