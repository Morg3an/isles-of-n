# Decisions

Newest last. To change one, add a new entry that replaces it, and mark the old one. Do not edit history.

Who decided: **M** is Morgan. **P** was proposed while writing these docs and stands unless Morgan objects.

| # | Date | Decision | Why | By |
|---|---|---|---|---|
| 1 | 2026-12-22 | Audience is beginners who know basic programming | Clear scope. The interview track comes later | M |
| 2 | 2026-12-22 | Genny is scripted; AI comes later | Free, private, works offline | M |
| 3 | 2026-12-22 | Keep the sea world and the name Isles of N | The prototype works, and names are hard to change later | M |
| 4 | 2026-12-22 | Next.js with vanilla-extract | Static pages, and the whole codebase stays TypeScript | M |
| 5 | 2026-12-22 | Seven minigames: the original three plus Heap Hop, Lantern Paths, Hash Harbour and Pointer Panic | Each arrives with the island it drills | M |
| 6 | 2026-12-22 | First release is the warm-up plus three islands | Small enough to finish and polish | M |
| 7 | 2026-12-22 | Progress lives in the browser, with export and import | No personal data to protect | M |
| 8 | 2026-12-22 | Public repo; MIT for code, CC BY-SA 4.0 for content | Open code, credited lessons and art | M |
| 9 | 2026-12-22 | The Library has free articles, docs and practice sites | No paid books or video courses for now | M |
| 10 | 2026-12-22 | Agents edit files only; Morgan makes every commit | Full control of history | M |
| 11 | 2026-12-22 | Agents draft lessons; nothing ships until Morgan reviews it | Tests catch wrong code, not poor explanations | M |
| 12 | 2026-12-22 | English now, structured for more languages | Cheap to prepare, expensive to add later | M |
| 13 | 2026-12-22 | `AGENTS.md` and `docs/` are the only agent files in the repo | One shared source for every tool | M |
| 14 | 2026-12-22 | Styles are guarded by an automatic contrast check | Custom gradients could make code unreadable | M |
| 15 | 2026-12-22 | Reading player code is separate from stripping and running it | A stripper cannot see `any` | M |
| 16 | 2026-12-22 | Detection also stays out of the runner's worker, and uses a syntax tree | That worker is killed on timeout, and text matching gives false alarms | P |
| 17 | 2026-12-22 | Every Genny mood has a unique line; she sulks behind a real card | Charm | M |
| 18 | 2026-12-22 | Predict gains a trace mode; Order uses dragging | Makes the core loop hands-on | M |
| 19 | 2026-12-22 | Build with webpack, not Turbopack | The style plugin fails on Turbopack by default | P |
| 20 | 2026-12-22 | TypeScript 6.0, not 7 | Lint support, and a parser that runs in the browser | P |
| 21 | 2026-12-22 | CodeMirror 6, not Monaco | Lighter, and better on phones. Replaces the first plan | P |
| 22 | 2026-12-22 | Islands open by what they need, not in one fixed line | Players get choices early | P |
| 23 | 2026-12-22 | No breakable streak and no penalty for missed days | Fits the rest reminders | P |
| 24 | 2026-12-22 | Bun for packages and scripts, not npm | Fast, and blocks install scripts by default. Build, tests and code runner were rechecked with it | M |
| 25 | 2026-12-22 | The island and boss names and ids in `world.md` are approved | Ids can now be used in code and content | M |
| 26 | 2026-12-22 | The About page says lessons are drafted with AI and reviewed by a person. It says only "AI", and names no company, model or product | Honest, and stays true if the tools change | M |
| 27 | 2026-12-22 | The site launches on a `vercel.app` address | Free and enough for now. Moving later has a cost: see "Address" in `architecture.md` | M |
| 28 | 2026-12-22 | Lessons from outside contributors go through the same review as our own | One standard for players | M |
| 29 | 2026-12-22 | Import directions are checked by our own small lint rule, `lint/import-boundaries.ts` | It resolves real paths, so relative, `@/` and `import()` forms are all caught, with no extra plugin | P |
| 30 | 2026-12-22 | Next.js may not write to `AGENTS.md` (`agentRules` and `agentUpgrade` are off) | `next dev` adds its own instructions for agents, and this file is ours | P |
| 31 | 2026-12-22 | The contrast guard never switches between dark and light panels | Solid panels always pass, so stronger glass is always enough and the player keeps their choice | P |
| 32 | 2026-12-22 | The save store lives in `src/features/save/`, and `domain` keeps only the pure save rules | `domain` must not touch the browser, and lint now checks that | P |
| 33 | 2026-12-22 | `order` steps have `entry` and `tests`, like `fix` steps | The check needs a way to tell whether an order works | M |
| 34 | 2026-12-22 | Sucrase 3.35.1 strips the types from player code | 47 KB compressed, against about 1 MB for TypeScript | M |
| 35 | 2026-12-22 | Every test gets a new worker, and every run a new frame | One test cannot change the next, and cancelling needs no message of its own | P |
| 36 | 2026-12-22 | Results carry the test's log lines | The protocol had a limit for logs but no place for them | P |
| 37 | 2026-12-22 | Lezer reads player code, not the TypeScript parser. Changes part of 20 | 47 KB compressed, against about 1 MB, and made for half-typed code | M |
| 38 | 2026-12-22 | Genny is thoughtful, not worried, about a loop in a loop | Nested loops are often right | M |
| 39 | 2026-12-22 | Zod's `mini` build checks saves, and the full one is not used | 8 KB compressed, against 26 KB, and it never tries `new Function` | M |
| 40 | 2026-12-22 | Version 1 of the save holds only the settings that exist today: the look, and Genny on, calm or off | Nothing is stored before something uses it | M |
| 41 | 2026-12-22 | Export and import are on `/logbook` | It is where players look at their progress | M |
| 42 | 2026-12-22 | `Trace` is gone from the content types | Nothing used it. A visual's trace is `Visual.trace` in `src/features/lesson/player.tsx` | M |

## Open questions

None right now. Add new ones as a table: the question, and when an answer is needed.
