# 008: Saving, export and import

**Status:** todo
**Depends on:** 003
**Read first:** `docs/architecture.md` (saved data), `docs/security.md` (importing a save)

## Goal

Progress survives a reload and can move between devices as a file.

## Build

- The store, `SaveV1` and safe storage access
- Export and import, with a summary and a confirmation
- Upgrade and backup handling

## Accepted when

- [ ] Every save case in `testing.md` has a test
- [ ] With storage blocked, the game still plays and says progress will not be kept
- [ ] Text such as `<img src=x onerror=alert(1)>` in an imported draft shows as text
- [ ] A save with the colour `#0a2a66, url(https://x.test/a)` or `#00000000` is refused, each with a test
- [ ] Near midnight in Nairobi and in Los Angeles, the day played is the local one

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
