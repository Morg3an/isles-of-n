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
| 20 | 2026-12-22 | TypeScript 6.0, not 7 | Lint support, and a parser that runs in the browser. Partly replaced by 37 | P |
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
| 40 | 2026-12-22 | Version 1 of the save holds only the settings that exist today: the look, and Genny on, calm or off | Nothing is stored before something uses it. Partly replaced by 50 | M |
| 41 | 2026-12-22 | Export and import are on `/logbook` | It is where players look at their progress | M |
| 42 | 2026-12-22 | `Trace` is gone from the content types | Nothing used it. A visual's trace is `Visual.trace` in `src/features/lesson/player.tsx` | M |
| 43 | 2026-12-24 | Lighthouse Point is finished first, then Type Cove, Array Row and Stack Tower | Its lessons exist, so one whole island tests the pattern before it is repeated | M |
| 44 | 2026-12-24 | Each island goes live once it is reviewed, without an announcement | Problems show up sooner. Its ids are permanent from then on | M |
| 45 | 2026-12-24 | 13 lessons in the first release: 4 for Array Row and 3 for each other island | Enough to teach each topic, and still possible to review | M |
| 46 | 2026-12-24 | Type errors are taught with real TypeScript messages saved in advance, not a type checker in the browser | Nothing extra to download, and the content check can confirm each message | M |
| 47 | 2026-12-24 | Type Cove lessons have no Estimate step | How code grows is first taught in Array Row | M |
| 48 | 2026-12-24 | The Type Cove skip check is 5 questions, 4 to pass, with unlimited tries. It opens Array Row and does not mark Type Cove as finished | It works on a phone, and the map stays honest | M |
| 49 | 2026-12-24 | Build is a bonus with its own mark. The lessons alone finish an island | It is the hardest step, and awkward on a phone. Nobody should get stuck there | M |
| 50 | 2026-12-24 | One new save version covers the skip check, sound, rest time, best scores and the boss. Replaces 40 for these | One upgrade to write and test, before the first lesson goes live | M |
| 51 | 2026-12-24 | Links to pages that do not exist yet are hidden | They led to an error page | M |
| 52 | 2026-12-24 | Learn uses plain numbers. Sea stories belong in Fix and Build | The idea stays clear first, then gets a use | M |
| 53 | 2026-12-24 | Lessons assume no particular language, so `const`, `=>` and `===` are explained where they first appear | Players come from any language | M |
| 54 | 2026-12-24 | Minigames come after the lessons. Slow mode starts with Calm or reduced motion, and is also a choice on the start screen. Best scores stay on the device | Lessons matter most, and the games can share one frame | M |
| 55 | 2026-12-24 | In Big O Race the player guesses who finishes last before the start | The guess is where the learning happens | M |
| 56 | 2026-12-24 | The Infinite Loop is fought by tapping the line that makes a loop endless: 6 hits to win, 5 hearts, retry at once | It fits him, works on a phone and needs no typing | M |
| 57 | 2026-12-24 | XP is 10 for a step, 30 for a Build and 100 for the boss, the first time only. It unlocks three new colours for Genny. The five she has stay free | A reward that takes nothing away | M |
| 58 | 2026-12-24 | A review uses new numbers in Predict where the lesson has a trace. Reviews stop after the 60-day one | It tests the idea more than memory, and the list stays short | M |
| 59 | 2026-12-24 | The first release has sound for answers, test results and finishing things. It is on at first, with mute in the bar | Players discover it, and one tap stops it | M |
| 60 | 2026-12-24 | The map moves: drifting waves, bobbing islands and boat, and ripples at the shores, behind the boat and where the player taps. The buttons themselves stay still | The map is the first thing people see, and a moving button is hard to hit | M |
| 61 | 2026-12-24 | The rest timer runs only if the player did something in the last 2 minutes | A forgotten tab should stay quiet | M |
| 62 | 2026-12-24 | The About page shows the GitHub name Morg3an, the GitHub link and issues for contact, the AI line and a privacy note. Security problems are reported privately on GitHub | No email address or other personal detail is published | M |
| 63 | 2026-12-24 | Two beginners test the game after Array Row, and five before release | If the lesson shape is wrong, we learn it early | M |
| 64 | 2026-12-24 | In save version 2, review stage 5 means learned, and has no date. Adds to 50 | "Learned" and "not reviewed yet" must not look the same | M |
| 65 | 2026-12-24 | The save holds no XP. The total is worked out from finished steps and beaten bosses. Adds to 57 | Players who finish steps before XP exists still get it, and the total cannot disagree with the steps | M |
| 66 | 2026-12-27 | Vercel previews show draft lessons. The live site still never does. Adds to 11 | Testers can play a draft on any phone, before it is reviewed | M |

## Open questions

None right now. Add new ones as a table: the question, and when an answer is needed.
