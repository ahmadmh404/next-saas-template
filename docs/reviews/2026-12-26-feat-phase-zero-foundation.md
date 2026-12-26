# Review, feat/phase-zero-foundation, 2026-12-26

**Reviewed by**: same model as author (no subagent spawn available; cross model guarantee not met)
**Scope**: 9 files, feat/phase-zero-foundation vs main
**Verdict**: Approve with nits

## Summary

The change adds the phase zero tooling: bun lockfile and scripts, Prettier with a conflict package, a lefthook pre-commit hook, a GitHub Actions CI workflow, agent skill records, and a test suite that pins those configs against spec 0001. The work is small, focused, and matches the spec's acceptance criteria. Two issues worth noting: the CI workflow pins no Node or bun version for reproducibility, and the pre-commit hook glob may not match files outside the listed extensions on Windows paths. Neither blocks merge.

## Major

### 🟠 CI uses `bun-version: latest`, not a pinned version
`​.github/workflows/ci.yml:12`

**Problem**: `oven-sh/setup-bun@v2` with `bun-version: latest` makes CI depend on whatever bun releases today. A bun release that changes install or lockfile behavior can break CI without a code change.

**Why it matters**: The template claims reproducible builds on bun. Reproducibility starts with pinning the toolchain version in CI.

**Suggested fix**: Pin `bun-version` to the version the project uses locally (or a minor pin), and bump it deliberately.

## Minor

### 🟡 `.prettierignore` excludes `*.md`, but the source of truth for formatting docs is not stated
`.prettierignore:14`

**Problem**: The `.prettierignore` excludes all markdown, docs, `.kilo`, and `public`. That is a deliberate scope choice, but it means `bun run format:check` never checks the docs, and the docs could drift in formatting. It also silently excludes any future app code in a `.md`-heavy format, if one appears.

**Why it matters**: A future contributor may assume `format:check` covers every tracked file. It covers code only. The ignore file comment helps, but the CI does not fail on unformatted docs.

**Suggested fix**: Keep the current scope for now; note it in the `AGENTS.md` tooling line ("Prettier covers code; docs are hand formatted"). Optional: split docs into their own formatting rule later.

### 🟡 The lefthook format job glob misses `json` under `src` or `docs` if those are ever formatted
`​lefthook.yml:6`

**Problem**: The format job glob is a fixed set of extensions and uses `bunx prettier --check {staged_files}`. It matches `.json` files, including `package.json`, `tsconfig.json`, and `test-preferences.json`. That is fine now. But the glob also matches `.md`, which `.prettierignore` excludes, so Prettier will warn about ignored staged files if a `.md` is staged. The hook still passes on an ignored file but the output is noisy.

**Why it matters**: Minor noise, no functional failure. Worth knowing before the next contributor stages a doc.

**Suggested fix**: Either drop `md` from the glob (since `.prettierignore` excludes it) or remove `*.md` from `.prettierignore` and let Prettier format docs. Choosing one keeps the two configs consistent.

## Nits

- ⚪ `package.json:12`, the new scripts (`format`, `format:check`, `typecheck`) are good; `typecheck` is what both the hook and CI call, so the two stay in sync.
- ⚪ `src/test/tooling-phase-zero.test.ts:10`, `__dirname` works in Vitest's CJS transform; no change needed, just noting it depends on that config.
- ⚪ `test-preferences.json:4`, `testDir: "beside the source"` is descriptive text, not a path. That matches the setup.md convention table, so it is consistent.

## Strengths

- The test suite pins real config files against the spec's acceptance criteria rather than testing mocks. It would catch a regression if someone removes `eslint-config-prettier` or the lefthook jobs.
- `AGENTS.md` agent skills list is complete and the MCP line is compact, matching the audit convention.

## Test coverage

`TESTS = configured`. The test files assert the config files exist and contain the expected keys. They do not exercise `bun run lint` or `bun run format:check` as subprocesses (that would be slow and environment dependent). CI runs those commands for real, so the gap is acceptable for a scaffold config change.
