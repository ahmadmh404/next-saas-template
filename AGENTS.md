# Next.js SaaS template

## Stack

- **Language / Runtime**: TypeScript (strict), Node 20, Next.js 16 App Router (`cacheComponents` and `reactCompiler` on in `next.config.ts`)
- **Framework**: Next.js 16, React 19
- **Key dependencies**: Better Auth, Drizzle ORM + Postgres, Stripe (through Better Auth), Resend + React Email, shadcn/ui + Tailwind v4, Zod + React Hook Form
- **Package manager**: bun. The scaffold still carries `package-lock.json`; it gets replaced when the scaffold moves to bun.

## Build approach

Tracer Bullet (prove the whole pipe works end to end before building any part of it fully). The first slice is the spine: one command creates a project, a person signs up and verifies their email, creates an organization, and that organization's data is reachable only by its active members.

## Commands

```bash
# Install
bun install

# Dev server
bun run dev

# Build
bun run build

# Test
bun test
```

Other scripts: `lint`, `test:watch`, `test:coverage`, `db:generate`, `db:migrate`, `db:push`, `db:studio`, `email:dev`. Local Postgres: `docker-compose.yml`. Specs are in `docs/specs/`, named `NNNN-title.md`.

## Rules

- The master rules are in [`CLAUDE.md`](./CLAUDE.md). Where documents differ, it wins. The reasons behind them are in `docs/project-doc.md`.
- No request touches tenant data without a server side check that the user is an active member of the active organization. If unsure, return nothing. Client checks are for UX only.
- Email must be verified before a user can create or join an organization. A missing active organization routes to the explicit create or select screen and never loops.
- Interface components are presentational and typed from the shared contract (`docs/types.ts`); they take mock data and hold no data fetching, state management or business logic in the UI phase.
- All input is validated with Zod on the server. Roles, plans, providers and limits come from the single config file, never hard-coded. No `any`. Named exports only. Accessibility baseline WCAG AA.
- Secrets live only in the env file and are never printed. Check Better Auth's current docs before using its APIs.

## Tooling

- **Lint and format**: ESLint 9 (`eslint-config-next`, flat config) plus Prettier (`.prettierrc`) and `eslint-config-prettier`. Scripts `bun run lint`, `bun run format`, `bun run format:check`. No import order or conventional commit rule.
- **Before commit**: lefthook pre-commit hook (`lefthook.yml`) runs lint, format check and typecheck on staged files, plus a full typecheck (`bun run typecheck`).
- **Testing**: Vitest + Testing Library + jsdom (`bun run test`, `src/**/*.{test,spec}.*`, jsdom, `@` alias). Unit tests next to code, integration tests against the real database, tests first for auth, isolation and billing.
- **CI**: GitHub Actions (`.github/workflows/ci.yml`) on push and pull request: bun install (frozen lockfile), lint, typecheck, test.
- **Package manager**: bun only; `bun.lock` is the lockfile.

## Git

- integration: on
- branch prefix: `feat/`
- commit: per milestone

## Agent skills

Installed in `.agents/skills/` (excluded from git, pinned by `skills-lock.json`). Load only the ones relevant to the task.
- [next-cache-components-adoption](.agents/skills/next-cache-components-adoption/): `vercel/next.js`, `cacheComponents` adoption for App Router
- [next-cache-components-optimizer](.agents/skills/next-cache-components-optimizer/): `vercel/next.js`, caching and `use cache` optimization
- [next-partial-prefetching-adoption](.agents/skills/next-partial-prefetching-adoption/): `vercel/next.js`, Partial Prefetching rollout
- [next-partial-prefetching-optimizer](.agents/skills/next-partial-prefetching-optimizer/): `vercel/next.js`, Partial Prefetching tuning
- [next-bundle-optimizer](.agents/skills/next-bundle-optimizer/): `vercel/next.js`, bundle size reduction
- [next-performance](.agents/skills/next-performance/): `vercel/next.js`, slow route and request diagnosis
- [next-dev-loop](.agents/skills/next-dev-loop/): `vercel/next.js`, local dev and debugging loop
- [storm-concurrency](.agents/skills/storm-concurrency/): `vercel/next.js`, concurrent request handling
- [vercel-react-best-practices](.agents/skills/vercel-react-best-practices/): `vercel-labs/agent-skills`, React 19 and Next.js performance rules
- [vercel-composition-patterns](.agents/skills/vercel-composition-patterns/): `vercel-labs/agent-skills`, component composition patterns
- [vercel-react-view-transitions](.agents/skills/vercel-react-view-transitions/): `vercel-labs/agent-skills`, view transitions
- [vercel-optimize](.agents/skills/vercel-optimize/): `vercel-labs/agent-skills`, deployment optimization
- [deploy-to-vercel](.agents/skills/deploy-to-vercel/): `vercel-labs/agent-skills`, Vercel deploy flow
- [vercel-cli-with-tokens](.agents/skills/vercel-cli-with-tokens/): `vercel-labs/agent-skills`, Vercel CLI with tokens
- [vercel-react-native-skills](.agents/skills/vercel-react-native-skills/): `vercel-labs/agent-skills`, React Native (not used in this project)
- [web-design-guidelines](.agents/skills/web-design-guidelines/): `vercel-labs/agent-skills`, UI review and accessibility
- [writing-guidelines](.agents/skills/writing-guidelines/): `vercel-labs/agent-skills`, plain language writing
- [better-auth-best-practices](.agents/skills/better-auth-best-practices/): `better-auth/skills`, Better Auth config, sessions, plugins
- [better-auth-security-best-practices](.agents/skills/better-auth-security-best-practices/): `better-auth/skills`, CSRF, cookies, session security
- [create-auth](.agents/skills/create-auth/): `better-auth/skills`, new auth setup
- [drizzle-best-practices](.agents/skills/drizzle-best-practices/): `honra-io/drizzle-best-practices`, Drizzle schema, queries, migrations
- [neon-drizzle](.agents/skills/neon-drizzle/): `neondatabase/ai-rules`, Neon with Drizzle
- [neon-auth](.agents/skills/neon-auth/): `neondatabase/ai-rules`, Neon auth
- [neon-js](.agents/skills/neon-js/): `neondatabase/ai-rules`, Neon JS driver
- [neon-serverless](.agents/skills/neon-serverless/): `neondatabase/ai-rules`, Neon serverless driver
- [neon-toolkit](.agents/skills/neon-toolkit/): `neondatabase/ai-rules`, Neon database toolkit
- [add-neon-docs](.agents/skills/add-neon-docs/): `neondatabase/ai-rules`, Neon docs lookup
- [stripe-best-practices](.agents/skills/stripe-best-practices/): `stripe/ai`, Stripe API patterns
- [stripe-docs](.agents/skills/stripe-docs/): `stripe/ai`, Stripe current docs
- [stripe-apps](.agents/skills/stripe-apps/): `stripe/ai`, Stripe apps
- [stripe-pay](.agents/skills/stripe-pay/): `stripe/ai`, Stripe payments
- [stripe-projects](.agents/skills/stripe-projects/): `stripe/ai`, Stripe projects setup
- [stripe-directory](.agents/skills/stripe-directory/): `stripe/ai`, Stripe directory
- [stripe-implementation-planner](.agents/skills/stripe-implementation-planner/): `stripe/ai`, billing change planning
- [stripe-bfcm-dashboard](.agents/skills/stripe-bfcm-dashboard/): `stripe/ai`, Stripe dashboard
- [metronome](.agents/skills/metronome/): `stripe/ai`, metered billing
- [shadcn](.agents/skills/shadcn/): `shadcn-ui/ui`, shadcn/ui component patterns
- [migrate-radix-to-base](.agents/skills/migrate-radix-to-base/): `shadcn-ui/ui`, Radix to Base UI migration
- [connect-recommend](.agents/skills/connect-recommend/): `stripe/ai`, Stripe Connect recommendations
- [connect-required-verification-information](.agents/skills/connect-required-verification-information/): `stripe/ai`, Stripe Connect verification

MCP servers: Stripe (recommended), Neon (recommended), Vercel (recommended), Resend (recommended), GitHub (recommended)

## Context files

- [docs/ui/design-system.md](docs/ui/design-system.md): design tokens, component map, screens
- [docs/backend/README.md](docs/backend/README.md): backend docs reading order
- [docs/scope/scope.md](docs/scope/scope.md): v1.0 feature scope

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
