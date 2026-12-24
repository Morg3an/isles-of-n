# Security

The game has no server and no accounts, so there is little to steal. The real risks are running code on the page's origin, trusting an imported file, and our own supply chain.

## Threats

| Threat | Example | Defence |
|---|---|---|
| Player code reaches the page | Pasted "solution" that reads saved data | Sandboxed frame with its own opaque origin |
| Player code reaches the network | Code that sends something out | The frame's CSP blocks every connection |
| Player code never ends | `while (true) {}` | A worker that is terminated |
| A flood of messages or a huge result | `while (true) postMessage(…)` | Caps on count and size |
| A crafted save file | Script in a draft, an enormous file | Size limit, strict schema, text-only rendering |
| A bad dependency | A compromised package | Lockfile, `bun ci`, few dependencies, reviewed updates |
| A misleading library link | An expired domain | Checked dates, monthly link check |

Code that a player writes can fake its own test results. That is fine, because it only fools them. It also means **results must never feed a leaderboard**.

## Running player code

```
game page ── postMessage ──► /runner frame ── creates ──► worker
 (our origin)                (opaque origin)              (player code)
```

1. The page embeds `/runner` in `<iframe sandbox="allow-scripts">`. **Never add `allow-same-origin`.** Together they would undo the sandbox.
2. Types, and any `export` before a declaration, are stripped on the page. The frame receives plain JavaScript.
3. The frame runs one test at a time, each in a new worker from a `blob:` URL. One test cannot change the next.
4. A test that takes over 1 second is stopped and its worker is terminated. The clock starts when the worker is ready.
5. The worker cuts results to size and sends them as plain data. It then blocks `postMessage`, so player code cannot send anything itself. If a stray message still gets out, it ends that test.
6. Each run gets a new frame. Cancelling removes it, which stops everything inside. If the frame is silent for 10 seconds, the run ends as `failed`, so a lost connection never leaves the player waiting.
7. Player code runs in strict mode, like a TypeScript module, so a misspelt variable is an error.

### Headers for `/runner`

```
Content-Security-Policy: default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; connect-src 'none'; frame-ancestors 'self'; sandbox allow-scripts
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
```

`'unsafe-inline'` is acceptable here because this page exists to run untrusted code and holds nothing. The `sandbox` directive keeps it isolated even if someone opens `/runner` directly.

### What was tested

`tests/e2e/runner.spec.ts` runs each of these inside the worker, in Chromium, Firefox and WebKit, against a production build. All passed on 22 December 2026.

| Attempt | Result |
|---|---|
| `1 + 1` | Returned 2; the page saw the origin as `null` |
| `while (true) {}` | Terminated; the next run worked |
| `fetch` to our own site | Blocked |
| `WebSocket` | Blocked |
| `importScripts` | Blocked |
| `import()` | Blocked |
| `XMLHttpRequest`, `EventSource`, `eval` | Blocked |
| `postMessage`, called three ways | Not available |
| `indexedDB.open` | Denied |
| `caches` | Chromium and Firefox deny it. WebKit gives the frame an empty store of its own: it cannot see ours, and it is gone by the next run |

Vercel's own headers are **not tested yet**. The steps are in `testing.md`.

### Protocol

```ts
type ToFrame   = { type: 'run'; runId: string; js: string; entry: string; argsList: Json[][] };
type FromFrame =
  | { type: 'ready' }
  | { type: 'result'; runId: string; index: number; outcome: Outcome; logs: string[] }
  | { type: 'finished'; runId: string };
type Outcome =
  | { kind: 'returned'; json: string }
  | { kind: 'threw'; message: string }
  | { kind: 'timed-out' };
```

- The page accepts a message only if `event.source` is its own frame. The origin is `"null"`, so it cannot be used as the check.
- The frame accepts a message only if `event.source` is its parent.
- Both sides check the shape and ignore anything unexpected, including an old `runId`.
- Only each test's `args` go to the frame. Expected values stay on the page, and the comparison happens there. `src/runner/protocol.ts` defines its own types, because `runner` must not import `content`.
- Limits: code 50 KB, one result 10 KB, 100 log lines of 1,000 characters for each test, one run at a time. Longer code is refused. Longer results and logs are cut and labelled.
- `json` is text to show and compare. For `undefined`, `NaN` or a cut result it is not valid JSON, so such a result never matches an expected value. A test that times out has no logs.
- Syntax errors that Sucrase misses arrive as `threw`, with the line at the start of the message. Firefox and WebKit give no line and no reason for these.
- `console.log` never fails a test. A value JSON cannot hold, such as a looped list, is logged as `String(value)`. Returning one is still an error.
- Show results as text. Never as HTML.

## Reading player code

`src/detect/` parses code and never runs it. It works in its own worker on our origin, so a rule must never evaluate, import or build code from what it reads. Input of 50,000 characters or more is skipped.

## Headers for every other page

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

`'unsafe-inline'` for scripts is a known compromise. Next.js puts inline scripts in its static pages, and nonces need a server for each request. We make up for it by having no HTML injection at all (rule 5 in `AGENTS.md`). Look at hash-based CSP again before the public release.

The development server may need `'unsafe-eval'`. It must never appear in a production header, and a test checks that.

## Importing a save

1. Refuse files over 1 MB before reading them.
2. Parse the JSON, then check it with a strict Zod schema that rejects unknown keys.
3. Drop progress for ids that do not exist. Minigame and boss ids have no list to check against yet: tasks 040 and 043 add one. Rebuild objects key by key, so names like `__proto__` never get through.
4. Limit every string and list. Colours go into CSS, so accept only `/^#[0-9a-f]{6}$/i`. Numbers must be inside their slider's limits.
5. Show a summary, ask, back up the current save, then replace it.

## Dependencies

- Ask before adding a runtime package.
- `bunfig.toml` refuses releases less than a week old. Do not lower that to get a newer version; ask.
- Bun blocks install scripts from packages by default. Do not run `bun pm trust` or add `trustedDependencies` without asking. `@swc/core` asks for one, and the build works without it.
- CI runs `bun ci` and `bun audit --prod --audit-level=high`. Any finding fails the build.
- CI tokens are read-only. GitHub Actions are pinned to a commit.

## Outside contributions

`check:content` runs solutions in Node, so a pull request can contain code that runs on the CI machine, or on yours.

- CI uses the `pull_request` trigger, never `pull_request_target`, with a read-only token and no secrets.
- Turn on GitHub's setting that requires approval before workflows run for outside contributors.
- Read a contributor's diff, including tests, config and `bun.lock`, before running it locally.

## Reporting a problem

Before the public release, add a `SECURITY.md` with a private way to report issues, and turn on GitHub's private vulnerability reporting.

## If AI is added later

It needs its own design first: a server route, a protected key, rate limits, a spending cap, clear consent before any code leaves the device, and treating player code as untrusted text in the prompt.
