# 005: Content types and checks

**Status:** review
**Depends on:** 001
**Read first:** `docs/content-guide.md`, `docs/learning-design.md`

## Goal

Lessons are typed data, and wrong content fails the build.

## Build

- `content/types.ts`, as agreed in `content-guide.md`
- `bun run check:content`, with every check in the list
- A small sample lesson that uses every step kind
- Drafts left out of production builds

## Accepted when

- [x] For each check, a deliberately broken sample is rejected with a message naming the file, the step and the problem
- [x] The sample lesson is visible in development and missing from the production build
- [x] An `order` step with two valid orders is caught unless both are listed

## Notes

- The trace check needs the visual's trace function, which arrives in task 009. Define its type here.

## Handover

**What changed**

- `content/types.ts`: the agreed types. `order` gained `entry` and `tests` (decision 33). `VisualId`, `Trace`, `Link` and `Island` are new.
- `scripts/content-checks.ts`: every check in `content-guide.md`. It runs lesson code in the same wrapper as player code.
- `content/en/lighthouse-point/sample.lesson.ts`: one step of every kind. It is a draft.
- `content/published.ts` and `src/app/island/[id]/[lesson]/`: the lesson's address. It shows only the title and a "Draft" label until task 010 draws the steps.

**How each point was checked**

| Point | Check |
|---|---|
| Broken samples are refused | `content-checks.test.ts`: at least one broken sample for each check, each naming the file, step and problem |
| Sample in development only | `dev/lesson.spec.ts` sees it. `setup.spec.ts` gets a 404 and finds no draft text in the built files. That scan fails if the filter is removed |
| Two valid orders | `content-checks.test.ts` |

**Not tested:** the trace check, which needs the function from task 009.

## Found along the way

- For 009: `predict` steps with `mode: 'trace'` need a check that `fields` exist in the trace and that it has enough rounds.
- For 012: islands have no "needs" list yet. Add it to `Island` with the map, and check that each one exists.
- For Type Cove: the check refuses `any` in every solution, but `content-guide.md` allows it where the lesson is about it.
