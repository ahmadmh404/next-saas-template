# Foundation Spec: Codebase Cleanup & Stack Completion

Status: DRAFT for approval.
Source: docs/project-doc.md, docs/CLAUDE.md, docs/design-system.md, repository evidence.

## Purpose

Bring the codebase into alignment with the project doc, CLAUDE.md rules, and design system. Install missing stack packages, including testing libraries, and document them in the stack sections.

## Gap Analysis

The following items were found by inspecting the repository. Each is a deviation from the project doc, CLAUDE.md, or design system.

### 1. Missing testing libraries (blocking)

| Item | Required | Status |
|------|----------|--------|
| Unit test runner | vitest | Not installed |
| React testing utilities | @testing-library/react | Not installed |
| DOM matchers | @testing-library/jest-dom | Not installed |
| DOM environment | jsdom | Not installed |
| Test script in package.json | `test`, `test:watch`, `test:coverage` | Not present |

No tests exist anywhere. The stack sections in `docs/project-doc.md` and `docs/CLAUDE.md` do not list any testing tooling.

### 2. globals.css contradicts design-system.md

| Area | design-system.md requires | globals.css currently has |
|------|---------------------------|---------------------------|
| Font sans | Inter (via next/font/google) | Geist (via next/font/google) in layout.tsx; Outfit in globals.css |
| Font mono | JetBrains Mono | monospace fallback only |
| Colors | Hex values (e.g. `--background: #FFFFFF`) | oklch values |
| Shadows | No shadows on cards; only popovers/dropdowns/dialogs shadow | Multiple shadow tokens defined and applied |
| Extra tokens | chart-1..5, sidebar-* not in design system | Present in globals.css |

### 3. layout.tsx font mismatch

`src/app/layout.tsx` imports Geist and Geist_Mono and applies `font-sans` from Geist. The design system requires Inter + JetBrains Mono loaded with `next/font/google`, `display: swap`.

### 4. auth.ts email verification disabled

`src/auth.ts:47`: `requireEmailVerification: false`.

docs/project-doc.md line 51: "email must be verified before a user can create or join an organization."
docs/CLAUDE.md line 12: "Email must be verified before a user can create or join an organization."

### 5. drizzle schema typo

`src/drizzle/schema/tow-factor.ts` — filename should be `two-factor.ts`. Referenced in `src/drizzle/schema.ts:6` as `tow-factor`.

### 6. Missing Stripe package

docs/project-doc.md line 30: "Billing: Better Auth's Stripe integration." `package.json` has no `stripe` dependency and no `better-auth` stripe plugin import is present in `src/auth.ts`.

### 7. No root AGENTS.md

Global configuration expects an AGENTS.md at the repo root. Only `docs/CLAUDE.md` and `docs/project-doc.md` exist. No `docs/specs/` or `docs/reviews/` directories existed before this spec.

### 8. routes.ts has stale entries

`src/routes.ts` lists `/reset`, `new-password`, `new-verification`, `/two-factor-confirmation` as auth routes, but the app router uses `/(auth)/reset/`, `/(auth)/new-password/`, etc. These are string-prefix mismatches that will never match.

## Cleanup Plan

### Phase 1: Install missing stack packages

Install testing libraries and the Stripe package:

- `vitest` — test runner
- `@testing-library/react` — React component testing
- `@testing-library/jest-dom` — DOM assertions
- `jsdom` — DOM environment for vitest
- `stripe` — Stripe SDK for Better Auth Stripe integration

Add scripts to package.json:
- `test` — `vitest run`
- `test:watch` — `vitest`
- `test:coverage` — `vitest run --coverage`

Create `vitest.config.ts` at repo root with jsdom environment and `@/*` path alias.

### Phase 2: Fix globals.css to match design-system.md

- Replace Geist font imports with Inter + JetBrains Mono via `next/font/google`
- Replace oklch color values with the hex values from design-system.md
- Remove chart-1..5 and sidebar-* tokens not in the design system
- Remove shadow tokens (design system: no shadows on cards)
- Keep `@import "tailwindcss"`, `@import "tw-animate-css"`, `@custom-variant dark`, `@theme inline`

### Phase 3: Fix layout.tsx font

Replace Geist/Geist_Mono with Inter/JetBrains Mono from `next/font/google`, `display: swap`.

### Phase 4: Fix auth.ts email verification

Set `requireEmailVerification: true` in `src/auth.ts`.

### Phase 5: Fix drizzle schema typo

Rename `src/drizzle/schema/tow-factor.ts` to `src/drizzle/schema/two-factor.ts`.
Update `src/drizzle/schema.ts` import from `tow-factor` to `two-factor`.

### Phase 6: Fix routes.ts

Update auth route strings to match actual App Router paths: `/(auth)/reset`, `/(auth)/new-password`, `/(auth)/new-verification`, `/(auth)/two-factor-confirmation`. Or remove stale entries.

### Phase 7: Add root AGENTS.md

Create `AGENTS.md` at repo root pointing to `docs/CLAUDE.md` and `docs/project-doc.md`, summarizing the always-true rules.

## Updated Stack Section

Add to both `docs/project-doc.md` (## Stack) and `docs/CLAUDE.md` (## Stack):

```
Current Next.js, Better Auth, Drizzle + Postgres (Neon or local, developer-supplied URL), Stripe, Resend + React Email, shadcn/ui with Tailwind design tokens, Zod + React Hook Form, Vitest + Testing Library + jsdom for testing.
```

## Acceptance Criteria

- [ ] Testing libraries installed and `npm test` runs without error
- [ ] `vitest.config.ts` exists with jsdom environment and path alias
- [ ] `globals.css` matches design-system.md colors and fonts
- [ ] `layout.tsx` uses Inter + JetBrains Mono
- [ ] `src/auth.ts` has `requireEmailVerification: true`
- [ ] `tow-factor.ts` renamed to `two-factor.ts`, import updated
- [ ] `stripe` package installed
- [ ] Root `AGENTS.md` exists
- [ ] Stack sections in both docs files list testing libs
