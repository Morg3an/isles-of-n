# 011: The Fix step

**Status:** review
**Depends on:** 006, 007, 008, 010
**Read first:** `docs/learning-design.md` (Fix, Build), `docs/design-system.md` (accessibility)

## Goal

An editor, real tests, and Genny watching.

## Build

- CodeMirror 6 with our code colours, loaded on demand
- Test results: passed, failed with the value returned, threw, or never finished
- Reset, and saving of drafts
- Genny's reactions to runs and detections

## Accepted when

- [x] Fixing the sample bug from the prototype (`lo = mid`) turns two "never finished" tests green. Browser test, on the development server and on a production build that showed drafts
- [x] Tab indents, Escape then Tab leaves the editor, and the editor says so. Browser test, including a wait of 2.5 seconds between the two keys
- [x] Usable at 390 px wide with the on-screen keyboard open. Browser test in a 390 by 440 px window: the line being typed stays between the bars. Not tried on a real phone
- [x] Code colours follow the contrast guard in every preset. A browser test reads the editor's colours with dark and light panels, and the unit tests check those two palettes in every preset

## Handover

- `coding.tsx` draws Fix and Build: the editor, the tests with their results, Reset with an undo, and in Build the lesson's visual. The draft is saved on every edit.
- `editor.ts` sets up CodeMirror. It loads when a coding step opens. If it cannot load, a plain text box takes its place.
- `passes.ts` decides whether a result is right. The page and the content checks share it.
- Genny is on the lesson page. She reacts to runs, wrong answers and typed code, and her menu gives the step's next hint. She says nothing about starter code until the player types.
- CodeMirror stops waiting for the Tab two seconds after an Escape. Ours waits until the player types or leaves.
- Code can be 8,000 characters long. Longer pastes are refused with a message.
- The sample lesson has a second Fix step with the prototype's bug.
- Compressed JavaScript on the lesson page: 171 KB before a coding step opens, and 131 KB more when it does. The limit before the editor is 200 KB.

**Not tested:** Safari, real phones, a real screen reader. No test checks that Genny speaks after a wrong answer in Estimate, Predict or Order.

For 012: drafts are not in the production build, so CI tests the editor only on the development server until a lesson is reviewed.

## Found along the way

- The bar links to `/map`, `/arcade`, `/library` and `/style`, which do not exist yet, so each page logs four 404 errors.
