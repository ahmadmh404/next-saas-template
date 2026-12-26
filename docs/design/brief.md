# Design brief

Status: Approved (Gate 0, 2026-12-12); revised 2026-12-13 for the generator premise, approved 2026-12-26. Target location: `docs/design/brief.md`.

- product: Next.js SaaS template; one command creates a new app with auth, orgs, email and billing already plugged in. (project doc: What it is)
- audience: a developer building a SaaS who must never maintain the plumbing; end users are that product's users. (project doc: Who it's for, The problem)
- tech_stack: Next.js App Router, TypeScript, bun, Tailwind, shadcn/ui, Zod + React Hook Form, Better Auth, Drizzle + Postgres, Stripe, Resend, deployed on Vercel. (CLAUDE.md: Stack)
- ux_philosophy: if unsure, show nothing; empty and error states are loud and fixable, never silent. Active-org membership gates all tenant data. (project doc: The rule everything rests on)
- anti_fields: never show data from an organization the user is not an active member of; never show secret values or keys in any screen; never show a redirect loop, always an explicit create/select-organization state. (project doc: rule + Out of scope)
- aesthetic_brief: neutral, precise, quiet, legible. Color only for state and primary action. Motion only for feedback. (proposed, project doc: The interface)
- screen candidates: sign in/up/verify/reset, create organization, org switcher and shell, members and roles, invites, billing, account and security. (project doc: Scope)
- locale: English. (user, this session)
- direction: LTR only, logical properties kept for later RTL. (user, this session)
- platform: responsive web, desktop first; not a native iOS app. (proposed 2026-12-12, accepted at Gate A; web-only confirmed by the Next.js template premise)
- expressiveness: restrained. The template has no marketing or landing screens, so no expressive zones. (default, project doc: The interface)
- screen cap: 7 screens for the first manifest; audit log, API keys, admin dashboard, 2FA and AI-agent auth get a second manifest after the base is proven. (user, 2026-12-12)
