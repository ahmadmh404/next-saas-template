# CLAUDE.md

Status: Approved (Gate 0, 2026-12-12). Revised 2026-12-13 (generator premise, bun, Vercel); approved 2026-12-26. This file is the master document where others differ. Always-true rules for the coding agent. Reasons live in `docs/project-doc.md`.

## What this is
A Next.js SaaS template. One CLI command creates a new app with auth, organizations, email and billing already configured, so the developer only builds their core product. It is never installed into an existing app.

## The rule everything rests on
- The developer must never need to maintain or debug the template's auth, org, email or billing code. Prefer boring, fewer moving parts.
- No request touches tenant data without a server-side check that the user is an active member of the active organization. If unsure, return nothing (empty or error state). Never fall back to showing data.
- Client-side checks are for UX only, never for security.
- Email must be verified before a user can create or join an organization.
- A missing active organization routes to an explicit create/select-organization screen. It must never redirect in a loop.

## Stack
Current Next.js (App Router), TypeScript, bun (package manager), Better Auth, Drizzle + Postgres (Neon or local, URL from env), Stripe via Better Auth's Stripe integration, Resend + React Email, shadcn/ui, Tailwind with design tokens, Zod + React Hook Form. Deployed on Vercel.

## How we work
- The interface is designed in stages: a design system and screen list first, visuals generated in an external design tool, then UI-only components built before any backend exists. Reason: the UI can be reviewed and fixed while it is still cheap.
- Backend is specified before it is coded: requirements, domain, architecture, database and API contracts are approved in writing first.
- Interface components are presentational and typed from a shared data contract; they are fed mock data until the real backend replaces it. One seam to swap later.
- No data fetching, state management or business logic inside interface components during the UI phase.
- Do not invent requirements. If something is unclear, ask or log it as an open issue.
- Never import a screen or module that does not exist. Every import must resolve before work is called done.
- Check Better Auth's current docs before using its APIs. Do not rely on memory of older versions.

## Conventions
- Colors, fonts and radii come from design tokens, never hard-coded.
- Use logical Tailwind properties (`ms-`, `me-`, `ps-`, `pe-`) so RTL can be added later.
- All input is validated with Zod on the server, even if validated on the client.
- Roles, plans and similar product behaviour are read from the single config file with documented defaults. Never hard-code a role name, plan id or limit anywhere else.
- Secrets only in the env file, which is kept out of version control. The generator writes placeholders, prints what to fill in, and never asks for secrets in the terminal.
- The generator is atomic: it creates a complete project (directory and git repository) or leaves nothing behind. It never overwrites an existing directory.
- Use bun for every command. Default email templates are React Email files in the project; customizing an email means editing its file.
- Screen ids are `NN-kebab-slug`, and are used consistently for files and folders.

## Out of scope
The developer's own product code and data. Template code must not read, import or assume it, even though both live in the same generated project.
