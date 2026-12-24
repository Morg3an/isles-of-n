# 017: The Lighthouse Point Build

**Status:** todo
**Depends on:** 015, 016
**Read first:** `docs/learning-design.md`, `docs/content-guide.md`

## Goal

A player who wants more can write a function that counts how often a number appears in a sorted list, and earn a mark on the map.

## Build

- Agree the change to the `Island` type with Morgan first
- The challenge, with three hints and tests that a slow or wrong answer near the ends would fail
- A link on the island's card, and a mark on the map once it is passed

## Accepted when

- [ ] Passing it adds the mark, and it is still there after a reload
- [ ] The island is finished, and the next one opens, without it. Unit tests
- [ ] `check:content` covers a Build as it covers a lesson, and a draft stays out of the production build

## Notes

- The Build step itself already works: the sample lesson has one
- Counting matches one by one also gives the right answer. The tests cannot see speed, so the text must say why halving is better

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
