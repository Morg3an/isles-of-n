# Content guide

Content is typed data in `content/en/`. A mistake in its shape fails the type check, and a mistake in its facts should fail `bun run check:content`.

## Layout

```
content/
  types.ts
  published.ts           what pages read: leaves drafts out of the live site
  en/
    islands.ts             every island on the map, in the order of world.md
    lighthouse-point/
      island.ts            lessons, order, review status
      halving.lesson.ts    one lesson: six steps
      first-match.lesson.ts
      build.ts
      library.ts
```

## Types

This is the agreed shape. Changing it needs a decision in `decisions.md`.

```ts
export type Growth = 'O(1)' | 'O(log n)' | 'O(n)' | 'O(n log n)' | 'O(n²)';
export type Json = null | boolean | number | string | readonly Json[] | { readonly [key: string]: Json };

export interface Review {
  status: 'draft' | 'reviewed';
  reviewedOn?: string; // ISO date. Set by Morgan only.
}

export interface TestCase { args: readonly Json[]; expected: Json; note?: string }
export interface Option { text: string; correct?: true; why: string }

interface StepBase { id: string; hints: readonly string[] }

export type Step =
  | (StepBase & { kind: 'learn'; visual: VisualId; intro: string })
  | (StepBase & { kind: 'estimate'; code: string; answer: Growth; why: Partial<Record<Growth, string>> })
  | (StepBase & { kind: 'predict'; mode: 'output'; code: string; options: readonly Option[] })
  | (StepBase & { kind: 'predict'; mode: 'trace'; visual: VisualId; input: Json; fields: readonly string[]; rounds: number })
  | (StepBase & { kind: 'order'; prompt: string; lines: readonly string[]; entry: string; tests: readonly TestCase[]; alsoCorrect?: readonly (readonly number[])[]; extra?: readonly string[] })
  | (StepBase & { kind: 'explain'; question: string; model: string; points: readonly string[] })
  | (StepBase & { kind: 'fix' | 'build'; prompt: string; entry: string; starter: string; solution: string; tests: readonly TestCase[] });

export interface Lesson { id: string; title: string; minutes: number; steps: readonly Step[]; review: Review }
```

`content/types.ts` also holds `VisualId`, `Link` and `Island`.

A lesson's file is named after its id, and its island must list it. Otherwise the check fails, because a lesson nobody lists is a lesson nobody checks.

Trace answers are not written by hand. The visual's own trace function produces them, so the picture and the answer cannot disagree.

To add a visual, write a `Visual` (see `src/features/lesson/player.tsx`): a pure trace function, the code, a sentence for each state and a picture. Then add its name to `VisualId` and to `PLAYERS` in `learn.tsx`. For Predict, add it to `ROUNDS` in `rounds.ts` and `PICTURES` in `trace.tsx`. The player itself does not change.

Ids are permanent once released. Use lower case with hyphens.

## Who does what

1. An agent drafts a lesson with `status: 'draft'`.
2. `bun run check:content` passes.
3. Morgan plays it and edits it.
4. Morgan sets `status: 'reviewed'` and the date.

Drafts appear in development and on Vercel previews, with a "Draft" label. The live site leaves them out. Pages must read `content/published.ts` in a server component: a client component would carry every draft in its script. The one exception is `/logbook`, which takes only the step ids of every lesson, so that importing a save keeps progress in a lesson that is back in draft. If a reviewed lesson's content changes later, it goes back to `draft`.

Lessons from outside contributors follow the same four steps, whether or not AI helped write them. Read their code before running it: see `security.md`.

Agents: never set `reviewed`. When you hand over a draft, list anything you were unsure about.

### What we tell players

The About page carries this line:

> Lessons are drafted with AI, then checked and edited by a person before they're published.

Say only "AI". Do not name a company, model or product, on the site or in the README. The line must stay true: it is why drafts never reach the live site.

## What the content check proves

- ids are unique, and every reference points at something
- every `solution` passes all its tests
- every `fix` starter fails at least one test, and passes at least one. A `build` starter fails at least one
- every accepted order in `order` steps passes a real run, and swapping any two neighbouring lines gives a program that fails, or an order that is listed. The program calls the function many times, so a variable moved above the function is caught
- the `output` answer matches what the code really prints
- each `trace` step has 3 to 5 rounds, no more than the visual has, and its input and fields are ones the visual knows (binary search needs sorted numbers)
- each `order` step has 5 to 9 lines
- each `output` step has four options and exactly one correct option, and every option has its own `why` and its own text
- no `extra` line in an `order` step is also a real line, or passes the tests in place of one
- every `estimate` step has four growth options, each with its own `why`, and one is the answer
- every `explain` step has a model answer and 2 to 4 points, none of them blank
- each step has 2 or 3 hints, and no hint contains the solution: the growth, the right option, the model answer, or any line of code the player has to write
- solutions, `fix` starters and example code compile in strict mode. A `build` starter may be unfinished, but it must be readable
- solutions contain no `any`
- no line of code is over 60 characters
- every lesson has at least one step, and a `reviewed` lesson has a real `reviewedOn` date
- library links start with `https://` and have a real `checkedOn` date

Content code is ours, so this check may run it in Node. It runs inside the same wrapper as player code (`src/runner/worker.ts`), so `output` options must match what the game prints: arrays and objects are shown as JSON, like `[1,10,9]`. Player code never runs in Node.

## Writing style

Write for someone clever who is new to this.

- Short sentences and common words. One new idea at a time.
- Say what a term means the first time it appears.
- Start with the concrete example, then the rule.
- Learn uses plain numbers. Sea stories belong in Fix and Build.
- Assume no particular language. Explain `const`, `=>` and `===` where each first appears.
- Never write "simply", "just", "obviously" or "easy".
- British spelling. Sentence case for headings and buttons. No emoji.
- Buttons say what they do: "Run the tests", not "Submit".
- Errors say what happened and what to try.

For code:

- strict TypeScript, with types on every parameter and return value
- real names (`target`, `lowest`), except well-known ones such as `lo`, `hi`, `mid`, `i`
- no line over 60 characters, so it fits a phone
- never `any`, except where the lesson is about it

## Accuracy

- Run the code before you say what it does.
- Separate the language rule from what engines usually do. `shift()` is "usually O(n)", because the specification does not promise a cost.
- Say "average" or "worst case" when they differ. Hash map lookup is O(1) on average.
- Problems must be our own. Classic ideas are fine. Do not copy wording or examples from LeetCode, books or courses.

## Translation

English is the only language for now, but nothing should block another one.

- Interface text and Genny's lines live in `messages/en.ts`. No visible string in a component.
- Lesson text lives in `content/en/`. Another language gets its own folder with the same ids, and falls back to English lesson by lesson.
- Never build a sentence by joining pieces. Use a function in `messages/en.ts` that takes the values, including for plurals.
- Code, identifiers and Big O stay in English.
- Leave room: text should fit when it is 40% longer.
- Kiswahili is the likely second language.
