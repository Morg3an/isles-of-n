# 005: Content types and checks

**Status:** todo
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

- [ ] For each check, a deliberately broken sample is rejected with a message naming the file, the step and the problem
- [ ] The sample lesson is visible in development and missing from the production build
- [ ] An `order` step with two valid orders is caught unless both are listed

## Notes

- The trace check needs the visual's trace function, which arrives in task 009. Define its type here.

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
