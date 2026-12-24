# Product

## Who it is for

People who know basic programming in any language (variables, loops, functions) and have never studied data structures or algorithms. They may never have used TypeScript.

Interview preparation is a later track. When a choice helps interview candidates but confuses beginners, choose beginners.

## What a player should get

After an island, a player can explain the idea in their own words, trace it by hand, write it in TypeScript, and say roughly how it scales.

## The loop

1. Choose an island on the map.
2. Go through a lesson: Learn, Estimate, Predict, Order, Explain, Fix.
3. For a bonus mark, build the thing from a blank function.
4. Play the island's minigame, or meet a boss.
5. Come back when a topic is due for review.

A lesson should take 10 to 15 minutes. Every step saves on its own, so a player can leave at any point.

## Principles

1. **See it, then say it, then write it.** No blank editor before a player has watched the idea work.
2. **Wrong answers teach.** Every wrong option has its own explanation. Nothing says only "incorrect".
3. **TypeScript is part of the subject.** Teach what really happens: `sort()` compares as strings, `shift()` can cost O(n), there is no built-in heap.
4. **Fun never blocks learning.** Genny's moods, games and animation can all be ignored or turned off. Hints are always available, even when she is sulking.
5. **Respect the player.** No accounts, tracking, lives that lock you out, or streak threats. Rest is encouraged.
6. **Works on a phone.** Reading and quizzes are first-class on a phone. Code editing works there but is not the focus.

## First public release

Four islands, complete and reviewed: Type Cove (warm-up), Array Row, Stack Tower and Lighthouse Point. Also:

- the map, with the other islands visible and locked
- Any Invasion, Bracket Stack and Big O Race
- one boss, The Infinite Loop
- a map that moves, and short sounds with a mute button
- Genny, scripted, with 13 moods
- the style lab with the contrast guard, and rest reminders
- progress in the browser, with export and import
- the logbook with review dates
- the Library for those four islands
- an About page

## Not in the first release

Accounts, cloud sync, leaderboards, AI help, the interview track, other languages, sound tracks, native apps. See the parked list in `roadmap.md`.

## How we will know it works

There is no tracking, so we ask. Two beginners play after Array Row is written. Before release, watch at least five beginners play Array Row. Success is that four of five finish it without help and can then explain in a sentence why reading `nums[500]` is as fast as reading `nums[0]`.
