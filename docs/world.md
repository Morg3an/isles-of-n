# World

A night-blue sea, scattered with islands. Each island looks like the thing it teaches, so the map itself is a memory aid. The player sails a small paper boat.

**The trouble:** `any` has got into the sea. The anys are cheerful yellow blobs who take a value's type and leave it blank. They are not evil. They are careless, and careless code is how the bosses got loose.

## Islands

"Needs" is what must be finished first. Anything whose needs are met is open, so players can choose their own route. An island also stays open once the player has finished a step there, even if an earlier island gets a new lesson. Array Row counts as complete without its boss. Only lessons count: a Build is a bonus.

| # | Id | Name | Teaches | Looks like | Needs | Phase |
|---|---|---|---|---|---|---|
| 0 | `type-cove` | Type Cove | TypeScript warm-up: types, arrays, functions, reading errors. Can be skipped with a short check | Crates with labelled lids | none | 1 |
| 1 | `array-row` | Array Row | Arrays, strings, Big O, prefix sums | Numbered stilt houses in a row | 0, or skip check | 1 |
| 2 | `stack-tower` | Stack Tower | Stacks, balanced brackets, monotonic stacks | A tower of plates | 1 | 1 |
| 3 | `lighthouse-point` | Lighthouse Point | Binary search | A lighthouse that lights the middle | 1 | 1 |
| 4 | `bucket-bay` | Bucket Bay | Hash maps, sets, collisions | Moorings with numbered buckets | 1 | 2 |
| 5 | `queue-harbour` | Queue Harbour | Queues, deques, why `shift()` is slow | Boats in line at a jetty | 1 | 2 |
| 6 | `linked-lagoon` | Linked Lagoon | Linked lists, fast and slow pointers | Islets joined by one-way bridges | 5 | 2 |
| 7 | `twin-piers` | Twin Piers | Two pointers, sliding window | Two piers with a moving walkway | 1 | 2 |
| 8 | `sorting-sands` | Sorting Sands | Sorting, stability, comparators | Dunes in order of height | 7 | 2 |
| 9 | `echo-caves` | Echo Caves | Recursion and the call stack | Caves inside caves | 2 | 2 |
| 10 | `binary-canopy` | Binary Canopy | Binary trees, search trees, traversal | One trunk, two branches, always | 9, 3 | 3 |
| 11 | `heap-peak` | Heap Peak | Heaps, priority queues, top K | A mountain with the smallest at the summit | 10 | 3 |
| 12 | `trie-thicket` | Trie Thicket | Tries and prefix search | Vines that spell words | 10, 4 | 3 |
| 13 | `graph-city` | Graph City | Graphs, BFS, DFS, topological sort | Towers joined by cables | 5, 10 | 4 |
| 14 | `compass-rock` | Compass Rock | Shortest paths | A rock carved as a compass rose | 13, 11 | 4 |
| 15 | `union-atoll` | Union Atoll | Union-find | Rings of sand that merge | 13 | 4 |
| 16 | `maze-of-returns` | Maze of Returns | Backtracking | A hedge maze with chalk marks | 9 | 5 |
| 17 | `greedy-gulch` | Greedy Gulch | Greedy choices, and when they fail | A canyon of coins | 8 | 5 |
| 18 | `memo-reef` | Memo Reef | Memoisation, dynamic programming | A grid of tiles that stay lit | 16 | 5 |
| 19 | `bit-shoals` | Bit Shoals | Bits and masks | Stones above or below the water | 1 | 5 |

The map takes the "Needs" column from `NEEDS` in `src/domain/progress.ts`, so change both. An island with no published lesson is never finished, so what needs it stays locked. In development, an island with a lesson is always open.

These names and ids are approved. Ids are permanent once released, because saves refer to them. Display names can still change.

Segment trees and other advanced topics wait for the interview track.

## Bosses

A boss tests several islands together. Losing costs nothing but the attempt.

**The Infinite Loop** shows short loops, and the player taps the line that makes each one endless. Six hits beat him. The player has five hearts, every wrong answer is explained, and a retry starts at once.

| Name | Who he is | Where | Phase |
|---|---|---|---|
| The Infinite Loop | A serpent biting his own tail. He never reached his exit condition | After Lighthouse Point | 1 |
| Off-By-One | A crab who always stands one step to the side | After Array Row | 2 |
| The Overflow | A hermit crab inside a shell inside a shell | After Echo Caves | 2 |
| The Quadratic Whale | Fine with ten fish. Not with ten thousand | After Sorting Sands | 2 |
| The Tangle | An octopus holding every edge of a cycle | After Graph City | 4 |
| The Null | An empty outline where a boss should be | After Binary Canopy | 3 |

## Minigames

Each one drills a single idea, runs for 30 to 60 seconds, and can be played with a keyboard. Each opens with its island, then stays in the arcade.

| Id | Name | How it plays | Drills | Island | Phase |
|---|---|---|---|---|---|
| `any-invasion` | Any Invasion | Pop every `any` before it floats away; leave real types alone | Reading types | Type Cove | 1 |
| `big-o-race` | Big O Race | Pick n, guess who finishes last, fire the starting gun | How growth feels | Array Row | 1 |
| `bracket-stack` | Bracket Stack | Close the bracket on top before the tide comes in | Last in, first out | Stack Tower | 1 |
| `hash-harbour` | Hash Harbour | Send cargo to the right bucket by its hash; chain collisions | Hashing | Bucket Bay | 2 |
| `pointer-panic` | Pointer Panic | Rewire boats tied by ropes without letting one drift away | Order of pointer changes | Linked Lagoon | 2 |
| `heap-hop` | Heap Hop | Swap numbered crabs up or down until the smallest is on top | Sift up and down | Heap Peak | 3 |
| `lantern-paths` | Lantern Paths | Light a graph in BFS or DFS order before the lamps burn out | Traversal order | Graph City | 4 |

### Rules for the four new games

- **Hash Harbour.** Each crate shows a key and its hash. The bucket is `hash % buckets`. A full bucket makes the crate join a chain, and later lookups there take longer. Halfway through, the harbour doubles its buckets and everything must be placed again, which shows why resizing costs something.
- **Pointer Panic.** A goal is shown, such as "put 7 between 4 and 9". The player moves one rope at a time. A boat with no rope to it drifts away and cannot be recovered, which is exactly the bug it teaches.
- **Heap Hop.** Crabs stand on a triangle of rocks. Only a parent and child can swap. Fewest swaps scores best. Later rounds alternate insert and remove-smallest.
- **Lantern Paths.** The order is named at the start, neighbours go in alphabetical order, and the current queue or stack is drawn at the side. It fades out in later rounds.

## Naming rules

- Island names pair a structure or idea with a coastal place.
- British spelling in names and text: Harbour, Memoisation.
- Say "Fix", "Order", "Library". Do not make up a themed word where a plain one is clearer.
- Nothing copies the TypeScript logo or claims to be an official TypeScript project.

New islands, bosses and names are Morgan's decision. Agents may suggest them in `decisions.md` under open questions.
