# 0001. Phase zero foundation: tooling, CI and agent context

**Date**: 2026-12-26
**Status**: Accepted

## Summary

This decision sets the tooling every later feature relies on: how code is formatted and linted, what runs before each commit and on every push, and which agent skills and MCP servers guide the build. It keeps ESLint for the Next.js rules, adds Prettier, a pre-commit hook and a GitHub Actions check, and makes bun the only package manager. It also records the agent skills already installed in the repo, so the build follows the real conventions of each library instead of memory.

## Context

The repo is a bare Next.js 16 scaffold. The scope (`docs/scope/scope.md`) has 18 planned features, the stack is fixed in `CLAUDE.md`, and `AGENTS.md` records the conventions, but none of the tooling that protects those conventions exists yet: no formatter, no pre-commit check, no CI workflow, no `typecheck` script, and two competing lockfiles. A template that ships auth, billing and tenant isolation must not let a broken type or a lint error reach a generated project.

The stack moves fast: Next.js 16, React 19 with the compiler, Better Auth 1.4, Drizzle 1.0 beta, Tailwind v4. The coding agent needs current library conventions, not stale memory, so the project needs an agent context layer (Agent Skills and MCP servers) alongside the automated checks.

## Requirements

**User stories**:

- As the template developer, I want lint, format, typecheck and tests to run automatically before commit and on every push, so a broken change cannot land.
- As the coding agent, I want installed Agent Skills and documented MCP servers for this stack, so I follow current library conventions.
- As the template developer, I want one package manager and one lockfile, so generated projects and CI are reproducible.

**Acceptance criteria**:

- **AC-1**: `bun run lint` passes; Prettier is configured; `eslint-config-prettier` is enabled so ESLint and Prettier do not conflict; `bun run format` and `bun run format:check` scripts exist.
- **AC-2**: `bun run typecheck` runs `tsc --noEmit` and passes.
- **AC-3**: lefthook is installed and configured; the pre-commit hook runs lint, format check and typecheck on staged files, and a failing check blocks the commit.
- **AC-4**: `.github/workflows/ci.yml` runs on push and pull request, installs with bun (frozen lockfile), runs lint, typecheck and test, and fails when any step fails.
- **AC-5**: `package-lock.json` is removed, `bun.lock` is committed, and every documented command uses bun.
- **AC-6**: the installed Agent Skills are listed in `AGENTS.md` under `## Agent skills` (one bullet each with location), and `.agents/skills/` plus `skills-lock.json` are excluded from version control.
- **AC-7**: recommended MCP servers are recorded in `AGENTS.md` as a compact line; connecting them is a user config step, with no secrets in the repo.
- **AC-8**: the `## Tooling` section of `AGENTS.md` describes the installed reality: Prettier, lefthook, GitHub Actions CI, bun, typecheck script, and the skill and MCP lines.

## Decision

**Chosen option**: keep ESLint for Next.js rules, add Prettier and `eslint-config-prettier`, use lefthook for hooks, GitHub Actions for CI, bun as the only package manager, and install the current Agent Skills for the stack with MCP servers documented as user config.

**Implementation skills**: `vercel-react-best-practices` (`vercel-labs/agent-skills`, `.agents/skills/vercel-react-best-practices/`) · `web-design-guidelines` (`vercel-labs/agent-skills`, `.agents/skills/web-design-guidelines/`) · `better-auth-best-practices` (`better-auth/skills`, `.agents/skills/better-auth-best-practices/`) · `better-auth-security-best-practices` (`better-auth/skills`, `.agents/skills/better-auth-security-best-practices/`) · `drizzle-best-practices` (`honra-io/drizzle-best-practices`, `.agents/skills/drizzle-best-practices/`) · `neon-drizzle` (`neondatabase/ai-rules`, `.agents/skills/neon-drizzle/`) · `stripe-best-practices` (`stripe/ai`, `.agents/skills/stripe-best-practices/`) · `shadcn` (`shadcn-ui/ui`, `.agents/skills/shadcn/`)

### Tooling definition

| Layer           | Choice                                                        | Reason                                                                                      |
| --------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Lint            | ESLint 9 with `eslint-config-next` (flat config)              | Next.js 16 ships these rules, including React Compiler and Core Web Vitals checks.          |
| Format          | Prettier with default style, plus `eslint-config-prettier`    | One formatter everyone knows; the conflict package keeps ESLint and Prettier from fighting. |
| Pre-commit      | lefthook                                                      | One fast binary, cross platform, one `lefthook.yml`; runs on staged files.                  |
| CI              | GitHub Actions, `ci.yml` on push and pull request             | Built in, no extra service; mirrors the local checks.                                       |
| Package manager | bun only                                                      | Fixed in `CLAUDE.md`; one lockfile for local, hooks and CI.                                 |
| Typecheck       | `bun run typecheck` running `tsc --noEmit`                    | One command the hook and CI both call.                                                      |
| Agent skills    | 40 skills in `.agents/skills/`, tracked by `skills-lock.json` | Current library conventions; version aware.                                                 |
| MCP servers     | Stripe, Neon, Vercel, Resend, GitHub recorded as recommended  | Live docs and state during the build; user config, no repo secrets.                         |

### Installed skills (by source)

| Source                            | Skills                                                                                                                                                                                                                                      |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vercel/next.js`                  | `next-cache-components-adoption`, `next-cache-components-optimizer`, `next-partial-prefetching-adoption`, `next-partial-prefetching-optimizer`, `next-bundle-optimizer`, `next-performance`, `next-dev-loop`, `storm-concurrency`           |
| `vercel-labs/agent-skills`        | `vercel-react-best-practices`, `vercel-composition-patterns`, `vercel-react-view-transitions`, `vercel-react-native-skills`, `vercel-optimize`, `vercel-cli-with-tokens`, `deploy-to-vercel`, `web-design-guidelines`, `writing-guidelines` |
| `better-auth/skills`              | `better-auth-best-practices`, `better-auth-security-best-practices`, `create-auth`                                                                                                                                                          |
| `honra-io/drizzle-best-practices` | `drizzle-best-practices`                                                                                                                                                                                                                    |
| `neondatabase/ai-rules`           | `neon-drizzle`, `neon-auth`, `neon-js`, `neon-serverless`, `neon-toolkit`, `add-neon-docs`, `connect-recommend`, `connect-required-verification-information`                                                                                |
| `stripe/ai`                       | `stripe-best-practices`, `stripe-docs`, `stripe-apps`, `stripe-pay`, `stripe-projects`, `stripe-directory`, `stripe-bfcm-dashboard`, `stripe-implementation-planner`, `metronome`                                                           |
| `shadcn-ui/ui`                    | `shadcn`, `migrate-radix-to-base`                                                                                                                                                                                                           |

### MCP servers recommended (user config, not committed)

| Server     | Why                                                                 |
| ---------- | ------------------------------------------------------------------- |
| Stripe MCP | Read current Stripe API and dashboard state while building billing. |
| Neon MCP   | Inspect the real development database and branches.                 |
| Vercel MCP | Read deployments and project state.                                 |
| Resend MCP | Check sent emails and domains while wiring transactional email.     |
| GitHub MCP | Read issues and pull requests, manage PR state.                     |

## Build plan

1. [x] Switch to bun only: remove `package-lock.json`, generate `bun.lock`, add `typecheck`, `format` and `format:check` scripts to `package.json`, satisfies **AC-2**, **AC-5**.
2. [x] Add Prettier config (`.prettierrc` or `prettier` key) and `eslint-config-prettier` to the ESLint flat config, satisfies **AC-1**.
3. [x] Add `lefthook.yml` (pre-commit: lint, format check, typecheck on staged files) and run `bunx lefthook install`, satisfies **AC-3**.
4. [x] Add `.github/workflows/ci.yml` (bun install with frozen lockfile, lint, typecheck, test on push and pull request), satisfies **AC-4**.
5. [x] Verify installed skills, add `## Agent skills` to `AGENTS.md` with one bullet per skill and the MCP servers line, and keep `.agents/skills/` and `skills-lock.json` out of git, satisfies **AC-6**, **AC-7**.
6. [x] Update the `## Tooling` section of `AGENTS.md` to match the installed tools, satisfies **AC-8**.
7. [x] Verify everything: `bun run lint`, `bun run typecheck`, `bun run format:check`, `bun run test`, and a dry run of the hook, satisfies **AC-1** to **AC-8**.

## Consequences

**Positive**:

- Every commit and push is checked by the same four gates: lint, format, typecheck, test.
- One package manager and one lockfile, matching `CLAUDE.md` and the generated projects.
- The coding agent has current conventions for React, Better Auth, Drizzle, Neon, Stripe and shadcn/ui.

**Negative / tradeoffs**:

- Two tools (ESLint and Prettier) with separate configs instead of one formatter that also lints.
- CI adds a few minutes per push and needs bun on the runner (the `oven-sh/setup-bun` action).
- lefthook needs a one time `lefthook install` per clone; a fresh clone that skips it only loses the local hook, CI still checks.
- Installed skills add context when loaded; only the relevant ones should be listed in `AGENTS.md`.

**Neutral**:

- `bun run test` currently exits with "No test files found" until the first feature adds tests; CI should run test once tests exist, or treat the empty run as passing by passing `--passWithNoTests`.
- MCP servers are per developer and per agent, so they are documented, never enforced.

## Follow-up

- [ ] Connect the MCP servers in your agent settings (Stripe, Neon, Vercel, Resend, GitHub). Nothing installs for this in the repo.

- [ ] Add `.env.example` with placeholders when the env schema is designed in the configuration feature.

## Rationale

Reasoning and options: see [rationale.md](./rationale.md).
