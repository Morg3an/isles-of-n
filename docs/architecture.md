# Architecture

A static Next.js site. Every page is built ahead of time. There is no server code, database or account.

## Stack

Versions were current on 22 December 2026. "Proven" means it worked in a small test app that day.

| Part | Choice | Notes |
|---|---|---|
| Packages and scripts | Bun 1.5 | Proven. Commit `bun.lock`, and pin the version in `packageManager` |
| Tool runtime | Node 22 | Bun starts Next.js and Vitest, and they run on Node. Next.js 16 needs 20.9 or later |
| Framework | Next.js 16, App Router, React 19 | Proven |
| Language | **TypeScript 6.0, not 7** | See below |
| Styles | vanilla-extract | Proven, with a flag. See below |
| Code editor | CodeMirror 6 | Lighter than Monaco and usable on phones |
| Stripping types | Sucrase | Fast, but does not check types |
| Reading code | Lezer (`@lezer/javascript`), loaded on demand | In `src/detect/`. CodeMirror uses it too |
| Checking untrusted data | Zod 4, `zod/mini` only | Saves. The full `zod` is three times the size and tries `new Function`, which our CSP blocks |
| Unit tests | Vitest | |
| Browser tests | Playwright | |
| Icons | Material Symbols Rounded, as inline SVG | Only the ones we use |
| Fonts | Fredoka, JetBrains Mono, self-hosted | |

### Three traps

**vanilla-extract and Turbopack.** Next.js 16 builds with Turbopack by default, and the vanilla-extract plugin then stops the build with an error about a webpack config. Building with `--webpack` works, so use `next dev --webpack` and `next build --webpack`. The plugin's `unstable_turbopack: { mode: 'on' }` option also built correctly, but its name says what it is. Revisit when it is stable.

**TypeScript 7.** Stay on 6.0, because `typescript-eslint` 8.77 accepts versions below 6.1 only.

**`bun test` is not `bun run test`.** The first is Bun's own test runner and ignores the Vitest setup. Always use `bun run test`.

We do not use Bun-only APIs or set `bunVersion` for Vercel. The site is static, so nothing runs on a server, and staying neutral keeps the tools replaceable.

## Folders

```
src/
  app/            routes: /, /map, /island/[id]/[lesson], /arcade/[game],
                  /boss/[id], /logbook, /library, /style, /runner
  features/       map, lesson, arcade, boss, genny, logbook, library, style-lab, rest, save
  runner/         host.ts (page side), frame.ts, worker.ts, protocol.ts
  detect/         rules/, detect.ts, worker.ts, watch.ts (page side)
  domain/         progress (also which islands are open), review, xp, contrast, save
  ui/             components, icons, tokens.css.ts
content/          see content-guide.md
messages/en.ts
tests/e2e/
```

Imports go one way: `app` → `features` → `ui`, `runner`, `detect`, `domain`. Content types may be used by all of these except `runner`, which defines its own. A lint rule enforces the table in `AGENTS.md`.

## Running and reading are separate

Player code takes two paths that never meet.

| | Run (`src/runner/`) | Read (`src/detect/`) |
|---|---|---|
| Question | Does it work? | What would Genny say about it? |
| When | On "Run the tests" | 600 ms after typing stops |
| How | Sucrase strips types, then a sandboxed worker runs it | Lezer parses it into a syntax tree, and rules look at the tree |
| Executes player code | Yes | Never |
| Where | A worker inside the sandboxed frame, killed on timeout | Our own worker, on our own page |
| If it fails | The player sees why | Genny stays quiet, and nothing else changes |

Two reasons for the split. The stripper throws types away, so it cannot notice `nums: any`. And the runner's worker is killed when a loop never ends, so detection placed in there would die at the moment it is most useful.

Detection uses the syntax tree, not text matching. A regular expression would react to `any` inside a comment, a string or a name like `company`.

Rules for the first release: `any` in a type position, `sort()` with no comparator, `while (true)` with no `break`, `return`, `throw` or `yield`, and a loop nested directly in a loop. Each rule is one small function with tests for what it must catch and must ignore. A `break` counts only if it leaves that loop and can be reached. A nested loop counts only as a statement of the outer loop, not behind an `if` or in a function.

The tree has no types, so `sort()` on a list of words is remarked on too.

## State

- React state for what is on screen.
- One small store for progress and settings, in `src/features/save/`, read with `useSyncExternalStore`. It alone touches `localStorage`. The rules for checking and upgrading a save are pure functions in `domain`. No state library.
- Pages render without saved data first, then fill it in, so the static HTML always matches.

## Saved data

`localStorage`, under one key: `isles-of-n`.

```ts
interface Save {
  version: 2;
  updatedAt: string;
  steps: Record<string, { doneAt: string }>;              // "lighthouse-point/halving/fix"
  reviews: Record<string, { stage: 0 | 1 | 2 | 3 | 4; dueOn: string } | { stage: 5 }>; // 5 is learned
  drafts: Record<string, string>;                         // half-done work: code, or JSON that the step checks
  daysPlayed: string[];                                   // local dates
  skipped: string[];                                      // islands opened by a skip check
  best: Record<string, number>;                           // best score per minigame
  bosses: Record<string, { beatenAt: string }>;
  settings: {
    look: Look;                                           // in domain/style.ts
    genny: 'on' | 'calm' | 'off';
    sound: boolean;
    rest: number | 'off';                                 // minutes, 10 to 60
  };
}
```

- Every read and write is wrapped, because storage can be missing, full or blocked. The game must still play, with a notice that progress will not be kept.
- Dates are the player's local date, never a UTC date cut from `toISOString()`.
- A save from version 1 is upgraded when it is read, and stored as version 2 at the next change. What it lacked starts as it does for a new player. Its `xp` number is dropped.
- XP is not saved. It is worked out from the finished steps and beaten bosses, so the two can never disagree.
- A new version ships with a function that upgrades the old one, and a test using a real old save.
- A new setting changes the save format, because unknown and missing keys are refused. It needs a new version once players have saves.
- An unreadable save is copied to `isles-of-n-damaged` before a new one is written, and a notice says so. An import copies the save it replaces to `isles-of-n-backup`.

**Export** downloads `isles-of-n-save.json`. **Import** treats the file as hostile: see `security.md`. The player sees a summary of what will be replaced, and confirms. Both are on `/logbook`.

Every screen uses `GameShell` from `features/save`, which applies the saved look and shows the notices when progress is damaged or not kept.

### Address

The site launches on a `vercel.app` address. Browsers keep saved data separately for each address, so changing it later would leave every player's progress behind. If that day comes, keep the old address running with a notice and the export button before redirecting anyone. For the same reason, preview deployments never share progress with the live site.

## Performance

- The map is usable within 2.5 s on a mid-range phone on 4G.
- The map and lesson pages send no more than 200 KB of compressed JavaScript before the editor loads. Editor, stripper and parser load when a coding step opens.
- Animate only `transform` and `opacity`. Never animate something with a backdrop blur.
- Turn blur off while a minigame is running.
