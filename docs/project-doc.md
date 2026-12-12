# Project doc: Next.js SaaS template

Status: DRAFT for Gate 0. Target location in repo: `docs/project-doc.md`.
Provenance: every line is from the product brief or the four install-time answers (marked "decided"). Items marked "proposed" are mine and need your approval.

## What it is

A personal template that adds authentication, organizations, email and billing to a developer's existing Next.js app with one install command. The developer puts keys in the env file and then works only on their core product.

## Who it's for

A developer (the template's owner first) starting a SaaS product who wants the multi-tenant plumbing solved once and copied into every product.

## The problem

Auth, org, email and billing code is repeated in every SaaS and is where the dangerous bugs live. The previous version stalled in Feb 2026 on a "no active organization" loop, and its UI shells imported screens that never existed. Better Auth has since updated, so the old code cannot be relied on. Everything is rebuilt from scratch: foundation docs, design system, screens, backend spec, build.

## The rule everything rests on

**Success test.** If the developer has to maintain or debug the template's auth, org, email or billing code (without custom requirements of their own), the template has failed.

**Default behaviour.** No request touches tenant data without a server-side check that the user is an active member of the active organization. If unsure, show nothing. A silent cross-tenant leak in a template copied into every product is the worst failure; an empty or error state is loud and fixable.

## Scope

### Base (always installed, with or without keys)

- Authentication
- Organizations: create, switch, invite, members, roles
- Email: verification, password reset, invites
- Billing: Better Auth's Stripe integration

### Optional (asked at install, installed only if chosen)

- 2FA
- AI-agent auth
- Social login
- Audit logs
- API keys
- Admin dashboard

### Installer behaviour

- Decided: one command from the template's own CLI, run inside an existing Next.js app.
- Creates env entries with placeholders, prints exactly what to fill in.
- Asks no secrets in the terminal.
- Never half-installs: it fully completes or leaves the app untouched.

### Decisions made for this draft

- Decided: billing attaches to the **organization** (plan and seats belong to the org).
- Decided: email via **Resend + React Email**.
- Decided: **English, LTR only**; logical Tailwind properties used so RTL can be added later.
- Decided: **one config file** in the developer's app drives roles, plans and similar product behaviour. The template ships working defaults; the developer changes values in that file and edits nothing else. Proposed defaults: roles owner / admin / member; plans a free tier plus one paid placeholder.
- Decided: **email must be verified** before a user can create or join an organization.
- Decided (working name): the CLI is `next-saas`. Placeholder only; npm availability is not yet checked.

## Stack

Current Next.js, Better Auth, Drizzle + Postgres (Neon or local, developer-supplied URL), Stripe, Resend + React Email, shadcn/ui with Tailwind design tokens, Zod + React Hook Form, Vitest + Testing Library + jsdom for testing.

## The interface

Proposed (not in the brief): calm, utilitarian, trustworthy. Color only for state and primary action; motion only for feedback. Keywords: _neutral, precise, quiet, legible_. Empty and error states are first-class designs, because "show nothing" is the safe default.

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
- Secrets handled by the installer: keys live only in the env file.
- RTL / other languages (this version): decided, revisit later.

## Open questions

1. Which social login providers ship by default (proposed: Google and GitHub, others via the config file)?
2. Exact default role permissions and default plan limits (proposed in the backend requirements step, approved there).
3. Final CLI package name (npm availability not yet checked).
