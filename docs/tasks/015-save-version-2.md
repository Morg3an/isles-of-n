# 015: Save version 2

**Status:** todo
**Depends on:** 014
**Read first:** `docs/architecture.md`, `docs/security.md`

## Goal

The save has a place for everything else the first release needs, and a save from version 1 still opens.

## Build

- Agree the exact shape with Morgan first. A starting point: `skipped` (islands opened by a skip check), `best` (one score per minigame), `bosses` (when each was beaten), and the settings `sound` (on or off) and `rest` (10 to 60 minutes, or off)
- A review's `stage` also allows 5, meaning learned: the 60-day review was passed and the lesson stops coming back
- A pure function that upgrades version 1
- The same checks on import as today

## Accepted when

- [ ] A real version 1 save opens with nothing lost, both from the browser and as an import. Unit tests use a saved copy of one
- [ ] A damaged or oversized version 2 save is refused, as in version 1
- [ ] `docs/architecture.md` shows the new shape

## Notes

- A Build needs no new field: it can be a step, such as `lighthouse-point/build/build`
- Genny's new colours need none either: they are new values for a setting that exists
- Out of scope: any screen that uses the new fields

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
