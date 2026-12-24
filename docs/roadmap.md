# Roadmap

Finish a phase before starting the next. No dates: this is a side project.

## Phase 0: foundations

Tasks 001 to 007. **Finished when** a test page runs safe player code, Genny reacts to it, and every check runs in CI.

## Phase 1: first public release

Tasks 008 to 012 build one whole lesson, from the map to a finished "Fix" step. **Pause there.** Play it, change what feels wrong, and only then write more.

That pause is over. The rest comes in this order, one lesson per task. The task files after 018 are written when we get there, because playtests will change them.

1. **Clean start.** 014 hide links to pages that do not exist. 015 save version 2.
2. **Lighthouse Point.** 016 lesson "where to insert". 017 Build: count a number in a sorted list.
3. **Moving sea.** 018 waves, bobbing and ripples on the map.
4. **Type Cove.** 019 values and types. 020 arrays and objects. 021 functions and reading errors. 022 Build. 023 skip check.
5. **Array Row.** 024 why `nums[500]` is fast. 025 counting steps and Big O. 026 strings, and adding at the front. 027 prefix sums. 028 Build. 029 two playtests, and fixes.
6. **Stack Tower.** 030 push and pop. 031 balanced brackets. 032 next bigger number, the first to cut if this phase gets too long. 033 Build.
7. **Coming back.** 034 reviews and the logbook. A finished lesson with no review entry gets its first review one day after its last step. 035 style lab with presets. 036 custom gradients. 037 XP, worked out from the save (decision 65), and three new colours for Genny. 038 rest reminders. 039 sound.
8. **Play.** 040 a shared game frame and Any Invasion. 041 Bracket Stack. 042 Big O Race. 043 The Infinite Loop.
9. **Release.** 044 Library, with links for four islands. 045 About. 046 `SECURITY.md` and a CSP review. 047 `CONTRIBUTING.md`, covering the review steps and the two licences, before the repo is announced. 048 playtests with five beginners, and fixes.

An island goes live when its lessons are reviewed, without an announcement. Lighthouse Point stays locked for players until Type Cove and Array Row are live.

**Finished when** everything under "First public release" in `product.md` is live and all content is reviewed.

## Phase 2: linear shores

Bucket Bay, Queue Harbour, Linked Lagoon, Twin Piers, Sorting Sands, Echo Caves. Hash Harbour and Pointer Panic. Off-By-One, The Overflow and The Quadratic Whale.

## Phase 3: trees

Binary Canopy, Heap Peak, Trie Thicket. Heap Hop. The Null.

## Phase 4: graphs

Graph City, Compass Rock, Union Atoll. Lantern Paths. The Tangle.

## Phase 5: deep water

Maze of Returns, Greedy Gulch, Memo Reef, Bit Shoals.

## TODO: the interview track

For advanced players and people preparing for interviews. Not designed yet. Starting ideas:

- a separate stretch of sea that opens after Phase 4 topics, or by a skip check
- timed problems with no step-by-step lesson
- choosing the approach before writing any code
- follow-up questions: "now the input does not fit in memory"
- advanced topics, such as segment trees
- practice at explaining a solution out loud

## Parked

| Idea | Why it waits |
|---|---|
| AI help from Genny | Needs a server, a key, limits and consent. Design it first; see `security.md` |
| Kiswahili and other languages | Structure is ready. Wait until the English lessons settle |
| Accounts and cloud sync | Adds personal data to protect. Export and import covers the need for now |
| Ghost races against your own best run | Good after minigames settle. Local only |
| A daily three-minute voyage | Needs enough content to stay fresh |
| Outfits for Genny | Fun reward, once XP exists |
| Type checking player code | Needs the TypeScript compiler, about 1 MB. Lessons use saved messages instead, see decision 46 |
