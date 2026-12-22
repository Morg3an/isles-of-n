# 001: Project setup and CI

**Status:** review
**Depends on:** nothing
**Read first:** `docs/architecture.md`, `docs/testing.md`, `docs/security.md` (headers)

## Goal

An empty but complete project: every command in `AGENTS.md` works, and CI runs them.

## Build

- Next.js 16, React 19, TypeScript 6.0 and vanilla-extract, installed with Bun, with `bun.lock` and a pinned `packageManager`
- Scripts: `dev`, `build`, `check`, `check:content` (an empty pass for now) and `test:e2e`
- Strict TypeScript with `noUncheckedIndexedAccess`
- Lint rules for import directions, `any`, `@ts-ignore`, non-null `!` and unsafe HTML
- Page security headers from `security.md`, set in `next.config.ts`
- A GitHub Actions workflow on `push` and `pull_request` (never `pull_request_target`), with read-only permissions and actions pinned to a commit

## Accepted when

- [x] `bun ci`, `check`, `build` and `test:e2e` pass from a clean copy
- [x] A style from a `.css.ts` file shows on the page in the production build
- [x] A deliberate `any` and a deliberate wrong import each fail lint; both are then removed
- [x] A browser test checks the exact production CSP and that it has no `unsafe-eval`
- [x] No `.js` or `.css` file, and no `package-lock.json`, in the repo

## Notes

- `next build` without `--webpack` fails with the style plugin. That is expected.
- ESLint 10 with `eslint-config-next` was not tested. If they clash, use the newest version that works and record it in `decisions.md`.

## Handover

**What changed.** The project skeleton: package and tool config, one placeholder page, page headers in `security-headers.ts`, our import rule in `lint/`, tests, and `.github/workflows/ci.yml`. ESLint 10.17 works with `eslint-config-next` 16.5.1, so no fallback was needed.

**How each point was checked.**

1. Copied only the files git would track to an empty folder, then ran `bun ci`, `check`, `build` and `test:e2e` there. All passed.
2. A browser test reads the `.css.ts` background colour from the production build.
3. Added a file with `any` and a file in `domain` importing from `app`. Each failed lint. Both were removed. `lint/lint-rules.test.ts` keeps checking these rules.
4. `tests/e2e/setup.spec.ts` compares the whole production CSP, on `/` and on a missing page.
5. Listed the files git would track: none end in `.js` or `.css`, and there is no `package-lock.json`. `_reference/` is ignored.

**After an audit.** Lint now also refuses `eval`, more ways of writing HTML, `.js` files, and comments that switch rules off. `test:e2e` builds first, so it cannot pass on an old build. CI runs on pushes to `main` and on pull requests.

**Not tested.** The agent has not seen a CI run. Node 22 is used only in CI; this was run on Node 24. Only Chromium was used.

## Found along the way

- `bun audit --prod` lists three moderate findings in `css-what`, which `@vanilla-extract/css` brings in. They are below the `high` level that fails the build.
- `domain` must not use the DOM, but the store in `architecture.md` lives in `domain` and needs `localStorage`. Lint covers imports only. Settle this in task 008.
