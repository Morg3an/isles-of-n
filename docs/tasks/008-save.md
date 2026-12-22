# 008: Saving, export and import

**Status:** review
**Depends on:** 003
**Read first:** `docs/architecture.md` (saved data), `docs/security.md` (importing a save)

## Goal

Progress survives a reload and can move between devices as a file.

## Build

- The store, `SaveV1` and safe storage access
- Export and import, with a summary and a confirmation
- Upgrade and backup handling

## Accepted when

- [x] Every save case in `testing.md` has a test
- [x] With storage blocked, the game still plays and says progress will not be kept
- [x] Text such as `<img src=x onerror=alert(1)>` in an imported draft shows as text
- [x] A save with the colour `#0a2a66, url(https://x.test/a)` or `#00000000` is refused, each with a test
- [x] Near midnight in Nairobi and in Los Angeles, the day played is the local one

## Handover

**What changed**

- `src/domain/save.ts`: the strict schema, reading a save, dropping unknown ids, finishing a step on the player's own date.
- `src/features/save/`: the store, `GameShell` (saved look, and the notice when progress is not kept) and the export and import panel.
- `/logbook` exists, with only that panel.
- `zod` 4.6.7 is a new dependency (decision 39).

**How each point was checked**

| Point | Check |
|---|---|
| Save cases, colours, limits, days in Nairobi and Los Angeles | `src/domain/save.test.ts` |
| Oversized file, storage blocked or full, two tabs, backups | `src/features/save/store.test.ts` |
| Export, import, reload and blocked storage in a browser | `tests/e2e/save.spec.ts`, against the production build |
| A draft with HTML shows as text | `tests/e2e/dev/lesson.spec.ts`, on `/dev/runner` |

There is no older version yet, so there is no upgrade function. The save in `save.test.ts` is the one to keep for testing the first upgrade.

**Not tested:** Safari, and real phones.

## Found along the way

- For 010 and 011: written answers and code are not saved as drafts yet, because those steps do not exist. The save has a place for them.
- The home page does not use the saved look. Task 012 replaces it with the map.
- Until a lesson is reviewed, the real site has no steps, so importing there drops all step progress.
