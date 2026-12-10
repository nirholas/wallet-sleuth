# AGENTS.md

Operating notes for AI coding agents (Claude Code, Codex, Cursor, Copilot and others) working in this repository. Everything here is derived from the files actually in the tree, so trust it over guesses, and update it when the facts change.

## What this repository is

Wallet linkage analysis for EVM and Solana. Paste public addresses, get the on-chain evidence that ties them together.

- Source: https://github.com/nirholas/wallet-sleuth
- Primary language: TypeScript
- License: proprietary, all rights reserved (see the LICENSE file); the package is private and not on npm
- Runtime: Node `^22.20.0 || >=24.5.0`, npm workspaces

## Repository layout

- `packages/core/`: the engine (`@wallet-sleuth/core`): providers, the fourteen signals in `src/signals/`, scoring, clustering, exports, chain registry in `src/chains.ts`
- `apps/api/`: Fastify HTTP API, job queue, OpenAPI, serves the built web client (port 8787)
- `apps/web/`: React and Vite client
- `apps/cli/`: the `sleuth` command line (`analyze`, `signals`, `chains`)
- `docs/`: documentation; `docs/signals.md` is generated, run `npm run docs:signals` after changing a signal description
- `scripts/`: maintenance scripts (signal docs, third-party notices)
- `plugins/wallet-sleuth/`: Claude Code plugin with an analyze-wallet-links skill
- `test/`: vitest suites (`npm test` makes no network calls; `npm run test:live` hits real endpoints)
- `Dockerfile`: one container serving API and web client

Tests live in `test/`. Add or update a test next to the code you change.

## Setup

```bash
npm install
```

## Commands

| Task | Command |
|---|---|
| dev | `npm run dev` |
| start | `npm start` |
| build | `npm run build` |
| test | `npm test` |
| lint | `npm run lint` |
| typecheck | `npm run typecheck` |
| format | `npm run format` |
| check | `npm run check` |
| build image | `docker build -t sleuth .` |
| regenerate signal docs | `npm run docs:signals` |
| live tests (network) | `npm run test:live` |

Run the test and lint commands above before you consider a change finished. If a command fails on code you did not touch, say so in your report instead of silently skipping it.

## Conventions

- This is a monorepo (`workspaces` in `package.json`); run scripts from the root unless a package README says otherwise.
- `.env` files are gitignored; never commit credentials, and read configuration from environment variables.
- Commit messages follow Conventional Commits (`type(scope): summary`), matching the existing history.
- Read `CONTRIBUTING.md` before opening a pull request.
- User-visible changes get an entry in `CHANGELOG.md`.
- Read the surrounding code before adding to it, and match its naming, file organisation and error-handling style.
- Keep `README.md` accurate: if a change alters behaviour, commands or configuration, update the docs in the same commit.
- Do not leave TODO comments, stub functions, placeholder data or commented-out code behind. Finish what you start or leave it out.
- Small, focused commits with a subject line that describes the change, not the act of committing.

## Where to raise things

- Bugs and feature requests: https://github.com/nirholas/wallet-sleuth/issues
- Questions and ideas: https://github.com/nirholas/wallet-sleuth/discussions
- Security issues: follow `SECURITY.md`, never a public issue.
