# Tasks

One file per task, one task per session. The status lives in the task file, so there is a single place to look.

`todo` → `doing` → `review` → `done`. Agents may go as far as `review`. Only Morgan sets `done`. Use `blocked` with a reason if you cannot continue.

| Task | What | Depends on |
|---|---|---|
| [001](001-project-setup.md) | Project setup and CI | none |
| [002](002-tokens-and-contrast.md) | Design tokens and the contrast guard | 001 |
| [003](003-ui-kit.md) | Shared components, icons and app shell | 002 |
| [004](004-genny.md) | Genny | 003 |
| [005](005-content-types.md) | Content types and checks | 001 |
| [006](006-code-runner.md) | The code runner | 001 |
| [007](007-code-detection.md) | Reading code for Genny | 004, 006 |
| [008](008-save.md) | Saving, export and import | 003 |
| [009](009-visual-player.md) | The Learn step and the search visual | 003, 005 |
| [010](010-lesson-steps.md) | Estimate, Predict, Order and Explain | 005, 008, 009 |
| [011](011-coding-step.md) | The Fix step | 006, 007, 008, 010 |
| [012](012-map-and-first-lesson.md) | The map and the first full lesson | 004, 010, 011 |
| [013](013-first-match-lesson.md) | The second Lighthouse Point lesson | 012 |
| [014](014-hide-missing-pages.md) | Hide links to missing pages | 012 |
| [015](015-save-version-2.md) | Save version 2 | 014 |
| [016](016-insert-lesson.md) | The third Lighthouse Point lesson | 013 |
| [017](017-lighthouse-build.md) | The Lighthouse Point Build | 015, 016 |
| [018](018-moving-sea.md) | The moving sea | 014 |

The tasks after 018 are listed in [roadmap.md](../roadmap.md) and get a file when we reach them.

## Writing a new task

Copy `TEMPLATE.md`. A good task:

- has one goal, stated as something a player or developer can see
- fits in one session and a 15-minute review
- lists the few docs worth reading, not all of them
- has acceptance criteria that can be checked by running or looking at something
