# Project doc: Next.js SaaS template

Status: Approved (Gate 0, 2026-12-12). Revised 2026-12-13 and approved 2026-12-26 from your decision that the template creates a new app instead of installing into an existing one (see "What it is" and "Generator behaviour"). Target location in repo: `docs/project-doc.md`.
Provenance: every line is from the product brief or the four install-time answers (marked "decided"). Items marked "proposed" are mine and need your approval.

## What it is

A personal Next.js template. One command creates a new Next.js app that already has authentication, organizations, email and billing configured and plugged in, with no conflict management because there is no existing app to conflict with. The developer puts keys in the env file and then works only on their core product, inside the generated project, which they own from then on.

## Who it's for

A developer (the template's owner first) starting a SaaS product who wants the multi-tenant plumbing solved once and copied into every product.

## The problem

Auth, org, email and billing code is repeated in every SaaS and is where the dangerous bugs live. The previous version stalled in Feb 2026 on a "no active organization" loop, and its UI shells imported screens that never existed. Better Auth has since updated, so the old code cannot be relied on. Everything is rebuilt from scratch: foundation docs, design system, screens, backend spec, build.

## The rule everything rests on

**Success test.** If the developer has to maintain or debug the template's auth, org, email or billing code (without custom requirements of their own), the template has failed.

**Default behaviour.** No request touches tenant data without a server-side check that the user is an active member of the active organization. If unsure, show nothing. A silent cross-tenant leak in a template copied into every product is the worst failure; an empty or error state is loud and fixable.

## Scope

### Base (always included, with or without keys)
- Authentication
- Organizations: create, switch, invite, members, roles
- Email: verification, password reset, invites
- Billing: Better Auth's Stripe integration

### Optional (asked when the project is created, included only if chosen)
- 2FA
- AI-agent auth
- Social login
- Audit logs
- API keys
- Admin dashboard

### Generator behaviour
- Decided (2026-12-13): one command from the template's own CLI creates a new Next.js app. It is never installed into an existing app and does no conflict management. It refuses a target directory that is already in use and never overwrites anything.
- Decided: **bun** is the package manager (other package managers can be added later).
- Decided: the project is built to be deployed on **Vercel**.
- Decided: the command creates a **git repository named after the app**.
- Creates the env file with placeholders, prints exactly what to fill in and the next steps.
- Asks no secrets in the terminal.
- Never half-creates: it produces a complete project or leaves nothing behind.

### Decisions made for this draft
- Decided: billing attaches to the **organization** (plan and seats belong to the org).
- Decided: email via **Resend + React Email**.
- Decided: **English, LTR only**; logical Tailwind properties used so RTL can be added later.
- Decided: **one config file** in the generated project drives roles, plans and similar product behaviour. The template ships working defaults; the developer changes values in that file and edits nothing else. Proposed defaults: roles owner / admin / member; plans a free tier plus one paid placeholder.
- Decided: **email must be verified** before a user can create or join an organization.
- Decided: default email templates ship for every email (verification, password reset, invitation) as React Email files in the project; the developer customizes them by editing those files (2026-12-13).
- Decided (working name): the CLI is `next-saas`. Placeholder only; availability is not yet checked.

## Stack
Current Next.js (App Router), TypeScript, bun, Better Auth, Drizzle + Postgres (Neon or local, developer-supplied URL), Stripe, Resend + React Email, shadcn/ui with Tailwind design tokens, Zod + React Hook Form. Deployment target: Vercel. Where documents differ, `CLAUDE.md` is the master.

## The interface

Proposed (not in the brief): calm, utilitarian, trustworthy. Color only for state and primary action; motion only for feedback. Keywords: *neutral, precise, quiet, legible*. Empty and error states are first-class designs, because "show nothing" is the safe default.

Screen candidates (from scope, 7 max for a first version):
1. Sign in / sign up / verify / reset
2. Create organization (first-run, "no active organization" lands here, never loops)
3. Organization switcher and active-org shell
4. Members and roles
5. Invites (send, pending, accept)
6. Billing (plan, seats, portal link)
7. Account and security (2FA, if installed)

## Out of scope, and why
- The developer's core product screens and data: the template must not know about them.
- Custom roles/permissions beyond the defined roles: only on the developer's custom requirement.
- Secrets handled by the generator: keys live only in the env file, which is kept out of version control.
- RTL / other languages (this version): decided, revisit later.

## Open questions
1. Final CLI package name (availability not yet checked).
2. Resolved 2026-12-26: the command only prepares the project (local git repository, ready for Vercel); it does not create a remote repository or deploy. Your Vercel project already exists and its main branch is deployed, still empty (ISS-038).

Settled since the first draft: default social providers (Google and GitHub, others via the config file) and default role permissions and plan limits.
