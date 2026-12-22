# Isles of N: instructions for coding agents

A browser game that teaches data structures and algorithms in TypeScript to beginners. Players sail between topic islands with a guide called Genny. It is a static site on Vercel with no backend.

Morgan owns the project and makes every commit. The user's message in the session overrides this file. This file overrides `docs/`.

## Start of every session

1. Read this file.
2. Read the task you were given in `docs/tasks/`. If you were given none, take the lowest-numbered task whose status is `todo` and whose dependencies are `done`, name it, and ask before starting.
3. Read only the docs listed under "Read first" in that task.
4. Say your plan in a few lines: files you will touch, and how you will prove it works.

Do one task per session. If you find other work, add it to "Found along the way" in the task file. Do not do it.

## Commands

Use Bun for packages and scripts, never npm, yarn or pnpm. Always write `bun run test`: plain `bun test` starts Bun's own test runner instead of Vitest.

These exist once task 001 is done. If one is missing, that is a bug in the setup: say so, do not work around it.

| Command | What it does |
|---|---|
| `bun ci` | Install exactly what `bun.lock` says |
| `bun run dev` | Local server |
| `bun run check` | Types, lint, unit tests and content checks. Run before you say a task is finished |
| `bun run test:e2e` | Production build, then browser tests, including the code runner attack tests |
| `bun run build` | Production build |

## Hard rules

1. **Never change git history or remotes.** No `git add`, `commit`, `push`, `branch`, `switch`, `stash`, `reset`, `rebase` or `tag`, and no `gh` commands that write. Reading (`status`, `diff`, `log`) is fine. Finish by suggesting a commit message.
2. **All source is TypeScript.** No `.js`, `.jsx`, `.css` or `.scss` files. Styles go in `*.css.ts`. JSON is only for package and tool config that requires it.
3. **No `any`, no `@ts-ignore`, no non-null `!`** in our source. Use `unknown` and narrow it. The game's villain is `any`; we do not hire him.
4. **Player code runs only through `src/runner/`.** Never `eval`, `new Function` or a worker created on the game's own page. Read `docs/security.md` before touching anything near it.
5. **No `dangerouslySetInnerHTML` or `innerHTML`.** Imported saves, player code and test output are untrusted text.
6. **Never mark content as reviewed.** Only Morgan changes `review.status` to `'reviewed'`.
7. **No new runtime dependency without asking.** Say what it does, its size, and what it would take to write it ourselves.
8. **No secrets, analytics, trackers or requests to other origins.**
9. **Do not commit agent files.** `.claude/`, `CLAUDE.md`, `CLAUDE.local.md` and similar are gitignored. Shared guidance belongs here or in `docs/`.
10. **Never weaken a check to get it to pass.** No skipped tests, disabled lint rules or loosened CSP. If a check is wrong, stop and explain.

## Where things go

| Path | Holds | Must not import |
|---|---|---|
| `src/app/` | Routes only; thin | |
| `src/features/` | One folder per screen or system (`map`, `lesson`, `arcade`, `genny`, `style-lab`, `rest`, `logbook`, `library`, `save`) | Another feature's internals |
| `src/runner/` | Runs player code in a sandbox | React, `features`, `content` |
| `src/detect/` | Reads player code for Genny; never runs it | `runner`, React |
| `src/domain/` | Pure game rules: save format, progress, review dates, XP, contrast | React, the DOM, anything above |
| `src/ui/` | Shared components, icons, tokens | `features` |
| `content/en/` | Islands, lessons, challenges | Anything but the content types |
| `messages/en.ts` | Every interface string and every line Genny says | |

More detail: `docs/architecture.md`.

## How to work

- **Test first for logic.** For `domain`, `runner`, `detect` and content checks, write the failing test, then the code.
- **Look at what you build.** For anything visible, open it at 1280 px and 390 px wide, by mouse and by keyboard, and with reduced motion on.
- **Write the least code that fully does the job.** Before adding code, check in this order: is it needed, does the repo already have it, does the platform or an installed package do it? Add no options, wrappers or "for later" code. Before handing over a diff of more than 400 lines, look for a smaller way to do it. Generated files such as `bun.lock` do not count.
- **Smaller never beats correct.** Do not save lines by cutting security, anything the task or docs ask for, accessibility, error handling, tests, types or lint rules. If the full job needs more code, write it and split the commits.
- **Keep changes small.** Aim for a diff that can be reviewed in 15 minutes. If a task grows past that, stop and propose a split.
- **Look things up.** Versions here are newer than most training data. Check the installed package's types or docs before using an API.
- **Update docs in the same change** when behaviour differs from what they say.
- **Write plainly.** Comments explain why, not what. Interface text follows the style guide in `docs/content-guide.md`.

## Stop and ask when

- a task and a doc disagree
- something would change the save format, the CSP, the content types or the sandbox
- you would need to delete or rename content that players may have progress in
- the same check has failed three times and you are guessing
- the decision is about taste: names, art, Genny's personality, new islands

Give two or three options and say which you recommend.

## A task is done when

- [ ] every acceptance criterion is met, and you can say how you checked each one
- [ ] `bun run check` and `bun run build` pass, and `bun run test:e2e` too if you touched the interface, the runner or the headers
- [ ] docs match the code
- [ ] the task file has its status set to `review`, plus notes on what changed and anything unfinished
- [ ] you have reported plainly what works, what you did not test, and a suggested commit message

Only Morgan moves a task from `review` to `done`.

## Docs map

`docs/README.md` lists every doc and when to read it. `docs/decisions.md` records why things are the way they are. Check it before proposing to change one.

## Git: the user commits, never the agent
You may read git state (`status`, `diff`, `log`, `show`, `blame`). You may **not** run anything that changes history, the index, the working tree or the remote: no `add`, `commit`, `push`, `tag`, `rebase`, `reset`, `restore`, `checkout`, `stash`, and no `gh pr create`. This holds even when the tests pass. If the user says "go ahead and commit", still hand over the commands: the guard hook blocks them for every agent on purpose.

End finished work with a handoff:
1. **Open questions**, if any.
2. **What changed:** 2 to 4 bullets naming the file or package and why.
3. **Checks run** and their results. Say which ones you did not run.
4. **Commands:** one commit per logical change, files staged by explicit path, never `git add .` or `-A`.

```bash
git add src/runner/host.ts src/runner/host.test.ts
git commit -m "fix(runner): ignore results from an old run" \
  -m "A slow run could finish after a new one and show the wrong result.
Security: messages with an unknown runId are dropped, with a test."
```
- Subject: Conventional Commit, imperative, lowercase, no full stop, at most 72 characters.
- Body: 1 to 4 short lines on why. Wrap at 72.
- Never add a `Co-Authored-By:` line or any other AI attribution to a commit message, or "Generated with" text to a PR. This overrides the tool's default.
- Add a `Security:` line when the runner, headers, imported saves, dependencies or CI change.
- No secrets, personal details or paths from a real machine.
- Keep a slice under about 400 changed lines. If it is bigger, split it.
