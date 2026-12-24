# 014: Hide links to missing pages

**Status:** review
**Depends on:** 012
**Read first:** `docs/roadmap.md`

## Goal

Every link in the bar leads to a page that exists.

## Build

- Leave Arcade, Library and Style out of the bar. Their words and icons stay, because each link comes back with its page (tasks 035, 040 and 044)

## Accepted when

- [x] Every link in the bar opens a real page. A browser test on the production build follows each one
- [x] The bar looks right at 1280 and 390 px

## Notes

- Out of scope: pages that say "coming soon"

## Handover

`PLACES` in `src/ui/shell.tsx` now holds only Map and Logbook. To bring a link back, add its name there.

The test is in `tests/e2e/setup.spec.ts`. It failed on `/arcade` before the change. The bar was looked at on the map at both widths.

**Not tested:** Safari, real phones, a real screen reader.

## Found along the way

Nothing.
