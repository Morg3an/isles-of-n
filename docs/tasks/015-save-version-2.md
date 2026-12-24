# 015: Save version 2

**Status:** review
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

- [x] A real version 1 save opens with nothing lost, both from the browser and as an import. Unit tests use a saved copy of one
- [x] A damaged or oversized version 2 save is refused, as in version 1
- [x] `docs/architecture.md` shows the new shape

## Notes

- A Build needs no new field: it can be a step, such as `lighthouse-point/build/build`
- Genny's new colours need none either: they are new values for a setting that exists
- Out of scope: any screen that uses the new fields

## Handover

`src/domain/save.ts` holds both shapes. `readSave` checks a save against its own version, then upgrades version 1. The rest of the game sees only version 2, so the type is now called `Save`.

- **Old saves:** the version 1 save in `save.test.ts` is unchanged and opens with only its XP number left out. `store.test.ts` opens one from the browser and as a file. `save.spec.ts` does the same in a real browser
- **Refused:** unit tests cover each new field, a version 2 key inside version 1, and version 3. The size limit is the same for both versions
- **Learned lessons:** stage 5 has no date, see decision 64
- **XP:** version 2 has no `xp` number, see decision 65. The upgrade drops the old one, which nothing ever raised above 0. This was changed after version 2 was first pushed, but while every lesson was still a draft, so it needs no version 3

**Not tested:** Safari, real phones.

## Found along the way

- For task 040 and 043: `best` and `bosses` accept any id, because there is no list of them in the code yet. Add one, and let `keepKnown` drop the rest
- For the next save version: a tab still running the old code reads a newer save as damaged. If the player finishes a step there, it copies the save to `isles-of-n-damaged` and starts again. This cannot matter for version 2, because no lesson was live before it
