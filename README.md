# Backend documents: Next.js SaaS template

Version: 0.1 · Status: Draft
Source documents: `docs/project-doc.md`, `CLAUDE.md`, `docs/design/brief.md`, `screens-manifest.json`, `types.ts`, `design-system.md`
Changelog: 0.1 created in Step 00. 0.2 (2026-12-13): premise changed to a project generator (new Next.js project, bun, Vercel, git repository); documents 01, 02, 02b, 03 revised and approved 2026-12-26.

Location: all backend documents are in `docs/backend/`. The issues log is `issues-log.md`.

## Inputs (Step 00)

| Input | State |
|---|---|
| `docs/project-doc.md` | Present; revised 2026-12-13, approved 2026-12-26 |
| `CLAUDE.md` | Present; master document; revised 2026-12-13, approved 2026-12-26 |
| `docs/design/brief.md` | Present, draft |
| `screens-manifest.json`, `types.ts`, `design-system.md` | Present; Gate A approved 2026-12-12 |
| Existing repo, schema or API | None. New product |

Stack check: `CLAUDE.md` and the project doc agree. `CLAUDE.md` is more specific (App Router, TypeScript). See ISS-005.
AI features: none in the base product. See ISS-006.

## Documents

| Document | Status | Read this when |
|---|---|---|
| `issues-log.md` | Draft | You need open questions, assumptions or conflicts |
| `01-project-analysis.md` | Approved (v0.2); v0.3 approved 2026-12-26 | You need the product understood before requirements |
| `02-requirements-specification.md` | Approved (v0.2); v0.3 approved 2026-12-26 | You need what the system must do |
| `02b-mvp-scope.md` | Approved, scope frozen (v0.2); v0.3 approved 2026-12-26 | You need to know what is in v1 |
| `03-domain-specification.md`, `03-domain-model.mmd`, `03-domain-model-review.md` | Approved (v0.1, 2026-12-13); v0.2 approved 2026-12-26 | You need entities, relationships and rules |
| `03b-technical-baseline.md` | Not started | You need the stack decisions and constraints |
| `04-backend-architecture.md` | Not started | You need how the pieces fit |
| `05-database-design.md` | Not started | You need tables and migrations |
| `06-api-data-contracts.md`, `06-api-coverage-matrix.md`, `06-screen-to-api-mapping.md` | Not started | You need operations and screen data needs |
| `07-technical-decisions.md` | Not started | You need the reasons behind technical choices |
| `phases/NN-slug.md`, build plan | Not started | You are about to build |
