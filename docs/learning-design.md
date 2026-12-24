# Learning design

## Shape of an island

- 2 to 4 lessons, each about one idea
- each lesson has the same six steps, in the same order. Type Cove leaves out Estimate, because growth is first taught in Array Row
- one Build challenge at the end: a blank function and a set of tests. It is a bonus with its own mark, and the lessons alone finish the island
- the island's minigame, open from its first finished lesson

The steps move from watching to doing. Players may jump ahead, but the "Next" button follows this order.

| Step | The player… | It proves they can… |
|---|---|---|
| 1. Learn | watches and controls the idea | follow it |
| 2. Estimate | picks how it grows | judge its cost |
| 3. Predict | says what happens next | run it in their head |
| 4. Order | rebuilds the code from its lines | see its structure |
| 5. Explain | writes why it works | put it in words |
| 6. Fix | repairs real code against tests | work with it |

## The steps

### Learn

A visual with Play, Pause, Step, Back and Restart. The player can change the input. The matching line of code is highlighted at every step, and a sentence says what just happened. It ends by comparing the cost with the obvious approach.

### Estimate

One short function and four growth options. Each option has its own explanation, right or wrong. Beginner lessons use only O(1), O(log n), O(n), O(n log n) and O(n²).

### Predict

Two kinds. Each lesson uses at least one, and lessons about an algorithm should use `trace`.

**Trace.** The player runs the algorithm by hand. The visual freezes and they fill in the next values, such as `lo`, `mid` and `hi`.

- Fields are filled from the visual by tapping a cell, or by typing a number.
- After each round the visual plays that step, and any wrong field shows the right value and the reason.
- A round is right only if every field is right. A lesson has 3 to 5 rounds.
- Values that do not apply have a "none" choice. For example, `mid` when the search has ended.
- The step is finished after the last round, whatever the score. The player can start again.
- Example for `[2, 5, 8, 12, 16, 23, 31]`, target 23: round 1 is lo 0, hi 6, mid 3; round 2 is lo 4, hi 6, mid 5, found.

**Output.** What does this print? Four options. Best for TypeScript surprises, such as `[10, 9, 1].sort()`.

The game never checks types in player code. Type Cove teaches errors with real TypeScript messages saved in the lesson.

### Order

Shuffled lines to put back in order.

- Lines can be dragged by mouse or touch, moved with up and down buttons, or moved by keyboard: focus a line, Space to lift, arrows to move, Space to drop, Escape to cancel.
- 5 to 9 lines. Indentation is kept, because it is a fair clue.
- **Only one order may be correct.** If two lines could swap and still work, list both orders in `alsoCorrect` or rewrite the lines. Lines that differ only in their indent, such as two closing braces, may always swap. The content check runs every accepted order.
- Checking marks each line and leaves correct ones in place. A mark goes away when its line moves.
- Drag by mouse from anywhere on a line, or by finger from its dots, so the rest of the line still scrolls the page.
- Later lessons may add one or two lines that do not belong. The player is told how many, and leaves them at the bottom.

### Explain

An open question answered in a few sentences. After writing at least one real sentence, the player sees a model answer and marks their own against 2 to 4 points.

The game does not judge the text. Say so honestly. The answer is saved so they can compare it with their next one.

### Fix

A function with exactly one bug, and tests that show it. The bug must be a mistake people really make. Test results show the call, the expected value and what came back, or "never finished".

### Build

An empty function with its signature and tests. Players can open the lesson's visual beside it. Three hints, each more specific than the last. The final one is the approach in words, never the code.

## Hints

Every step has 2 or 3 hints, in order. Using a hint costs nothing and is not recorded against the player.

## Review

A finished lesson comes back after 1, 3, 7, 21 and 60 days. A review is one Predict and one Fix or Order from that lesson. A trace gets new numbers. After the 60-day review, the lesson counts as learned and stops coming back.

- Right: move to the next interval. Wrong: go back one.
- Nothing expires, and missing a day has no penalty. An island with a review due shows light mist, with a plain "Review" label.
- The logbook shows days played, not a streak that breaks.

## XP

XP is only for celebration. It unlocks nothing but looks for Genny: three new colours in the first release, while the five she has stay free. A step gives 10, a Build 30 and the boss 100, the first time only. Minigames give none.

## The Library

A page of outside study material for each island, chosen by hand.

- Two kinds: **free articles and docs**, and **practice sites** with matching problems.
- 3 to 6 links per island. Each has a title, the site, the kind, the level, one sentence on why it is worth the time, and the date someone last checked it.
- Free to read without an account. If a practice site needs one, say so.
- Links only. Never copy text, problems or images from other sites. No affiliate links.
- Good sources to start from: MDN and the TypeScript handbook.
- Every link must be opened by a person or fetched by an agent before it is added. Never add a URL from memory.
- A monthly CI job reports dead links. It does not remove them.
- Links open in a new tab with `rel="noopener noreferrer"`.

## Later: the interview track

Parked until the beginner islands are done. See `roadmap.md`.
