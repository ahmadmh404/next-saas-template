# 0001. Phase zero foundation: rationale

## Context

The project is a bare Next.js 16 App Router scaffold (`cacheComponents` and `reactCompiler` on). The scope lists 18 planned features and `AGENTS.md` records the conventions, but none of the guard rails exist yet. The goal is a template copied into every generated SaaS product; a broken type, a lint error or a stale library assumption reaches every product built from it.

The developer asked for the missing foundation pieces to be designed as phase zero: Agent Skills, MCP servers, CI, and the other missing scaffolding, with anything current chosen over memory.

## Options considered

### Option 1: ESLint 9 + Prettier + eslint-config-prettier, lefthook, GitHub Actions

Keep the installed `eslint-config-next` flat config for Next.js and React rules, add Prettier for formatting and `eslint-config-prettier` to disable conflicting stylistic rules. Use lefthook for the pre-commit hook and a GitHub Actions workflow for CI.

- Pros: follows the Next.js 16 docs (they still recommend `eslint-config-next`); keeps Next.js specific rules like Core Web Vitals and React Compiler checks; both tools are mature.
- Cons: two tools and two configs; Prettier and ESLint need the conflict package.

### Option 2: Biome 2 all-in-one

One fast binary for lint, format and import sorting, replacing ESLint and Prettier.

- Pros: very fast; one config; fewer moving parts locally.
- Cons: loses the Next.js specific rules that `eslint-config-next` provides; for Next.js 16 with the React Compiler enabled, that is the wrong trade.

### Option 3: oxlint + Prettier

Very fast lint with Prettier for formatting.

- Pros: fast; catches common bugs early.
- Cons: does not cover the Next.js rules; the project would still need ESLint for those, so it would run three tools.

### Hook options

- **lefthook**: fast, cross platform, one binary, one yml file. Chosen.
- **husky + lint-staged**: most common historically, but more packages, slower, adds a `prepare` script to every install.
- **No hook**: rely on CI only; slower feedback.

### CI options

- **GitHub Actions workflow**: built in, mirrors local checks, no new service. Chosen.
- **GitHub Actions plus Vercel preview checks**: adds a Vercel build check on pull requests; that is the Vercel GitHub integration, not code, and can be added later.
- **No CI**: not acceptable for a template that claims a GA workflow.

### Skills and MCP

Agent Skills were installed from the official or near official sources for the stack: `vercel-labs/agent-skills`, `better-auth/skills`, `honra-io/drizzle-best-practices`, `neondatabase/ai-rules`, `stripe/ai`, `shadcn-ui/ui`. The registry has no complete Next.js skill in a dedicated repo; `vercel/next.js` was tried and skipped for now. MCP servers are documented only; connecting is a per-agent user setting.

## Rationale

The template's value is boring reliability. Next.js 16's own rules are the gap Biome and oxlint leave open, so ESLint stays. Prettier is the default formatter everyone knows. lefthook runs a few seconds on staged files instead of a few minutes of waiting. GitHub Actions is the one CI service already available to a GitHub repo. bun is fixed by `CLAUDE.md`, so the two lockfiles must not both live in the repo.

## References

**Project sources**:

- `CLAUDE.md` (stack and conventions; bun, Better Auth, Drizzle, Stripe, Resend, shadcn/ui, Tailwind)
- `AGENTS.md` (build approach, tooling record, conventions)
- `docs/scope/scope.md` (build approach Tracer Bullet, workflow GA)
- `docs/project-doc.md` (stack and decisions)

**Practices & standards**:

- Next.js 16 ESLint documentation (`eslint-config-next` is the recommended package)
- Fast feedback loops: pre-commit hook for staged files, CI for the whole change
- One package manager and one lockfile per repo
- Current library documentation over model memory (Better Auth docs are version aware)

**Links** (web verified during the design conversation):

- Next.js ESLint: https://nextjs.org/docs/app/api-reference/config/eslint
- Stripe MCP: https://docs.stripe.com/mcp
