# Scope: Next.js SaaS template (v1.0)

A Next.js template for developers starting a SaaS product. One command creates a new project with sign in, organizations, email and billing already working, so the developer builds only their own product.

**Build approach:** Tracer Bullet (prove the whole pipe works end to end before building any part of it fully). The first slice is the spine of the template: one command creates a project, a person signs up and verifies their email, creates an organization, and that organization's data is reachable only by its active members.
**Workflow:** GA (after `/develop`: `/check verify`, `/test`, `/check review`, `/document`). The template carries authentication, payments, tenant isolation and secrets, and a mistake is copied into every product built from it.

_These are recommendations to keep your build orderly, not requirements. Skip anything that does not fit: if you already know how to build a feature, use `/develop` and skip `/architect`. You decide when a feature is `done`._

## At a glance

| #   | Feature                               | Phase      | Status      |
| --- | ------------------------------------- | ---------- | ----------- |
| 1   | Phase zero foundation                 | Foundation | done        |
| 2   | Generator foundation                  | Foundation | planned     |
| 3   | Configuration and startup validation  | Foundation | planned     |
| 4   | Data model and schema                 | Foundation | planned     |
| 5   | Design system and UI foundation       | Foundation | planned     |
| 6   | Project creation, the skeleton        | Skeleton   | planned     |
| 7   | Email delivery                        | Slice 1    | planned     |
| 8   | Sign up, verify email, sign in        | Slice 1    | planned     |
| 9   | Organizations and active organization | Slice 1    | planned     |
| 10  | Tenant isolation guard                | Slice 1    | planned     |
| 11  | Members and roles                     | Slice 2    | planned     |
| 12  | Invitations                           | Slice 2    | planned     |
| 13  | Password reset and account security   | Slice 3    | planned     |
| 14  | Social login, optional module         | Slice 3    | planned     |
| 15  | Billing plans                         | Slice 4    | planned     |
| 16  | Billing payments and events           | Slice 4    | planned     |
| 17  | Seat limits and past due handling     | Slice 4    | planned     |
| 18  | Rate limits and cross cutting checks  | Slice 5    | planned     |
| 19  | Vercel readiness and template release | Slice 5    | planned     |

## Foundations

### 1. Phase zero foundation · done

The tooling every later feature relies on: lint and format, pre-commit checks, CI, one package manager, and the agent skills and MCP servers for the stack.
**Done when:** lint, format, typecheck and test run in the pre-commit hook and in CI on push, bun is the only package manager, and the agent skills and MCP servers are recorded in `AGENTS.md`.

- [x] Design it (spec): `/architect phase zero foundation`
- [x] Build it: `/develop phase zero foundation`
  - [x] Bun only: lockfile replaced, `typecheck`, `format` and `format:check` scripts (AC-2, AC-5)
  - [x] Prettier, `eslint-config-prettier` and lefthook pre-commit hook (AC-1, AC-3)
  - [x] GitHub Actions CI: lint, typecheck, test on push and pull request (AC-4)
  - [x] Skills and MCP servers recorded in `AGENTS.md`; Tooling section updated (AC-6, AC-7, AC-8)
- [x] Verify it: `/check verify phase zero foundation`
- [x] Test it: `/test phase zero foundation`
- [x] Review it (fresh model): `/check review phase zero foundation`
- [x] Document it: `/document phase zero foundation`
Spec [0001](../specs/0001-phase-zero-foundation/index.md) · code in `package.json`, `eslint.config.mjs`, `lefthook.yml`, `.github/workflows/ci.yml`

### 2. Generator foundation

The generator that creates a project, and the template project it creates, set up as two pieces with a clean shared boundary. The generator never asks for secrets in the terminal and never overwrites anything.
**Done when:** a generator command and the app scaffold build with bun, and the scaffold already holds the stack from `CLAUDE.md`, the shared data contract and the route list.

- [ ] Design it (spec): `/architect generator foundation`

### 3. Configuration and startup validation

One configuration file in the generated project drives roles, capabilities, plans, social providers, limits and the product name. Startup refuses to run with missing or invalid values and names each problem without printing a secret.
**Done when:** changing a role, plan or seat limit in the config file changes running behavior with no other code edit; the config carries warning comments beside roles and plans about values that are in use; starting with a missing key or invalid config names every problem and no template feature serves partial behavior.

- [ ] Design it (spec): `/architect configuration and startup validation`

### 4. Data model and schema

The storage layer for users, sign in methods, sessions, email proof links, organizations, memberships, invitations, subscriptions and the technical records of applied provider events. The template applies its own migrations, and the developer runs them with bun.
**Done when:** the schema enforces one membership per user and organization, one pending invitation per address, at most one subscription per organization, unique emails, unique organization slugs, an organization always keeps an owner and repeated provider events never apply twice; shipped migrations apply on a clean database with bun.

- [ ] Design it (spec): `/architect data model and schema`

### 5. Design system and UI foundation

The visual language, layout primitives, screen shells and presentational components for the seven screens, typed from the shared data contract and fed mock data until real data replaces it.
**Done when:** the design tokens, fonts, colors and radii match `docs/ui/design-system.md`; the seven screen ids (`01-auth` to `07-account-security`) render with empty, loading, error and permission states; components hold no data fetching, state management or business logic; every import resolves.

- [ ] Design it (spec): `/architect design system and UI foundation`

## Skeleton

### 6. Project creation, the skeleton

One command creates a complete new project: it validates the target, installs with bun, copies only the base, writes the env file with a placeholder for every required key, creates a git repository named after the app with one initial commit, and prints exactly what to fill in and the next steps. Any failure removes everything it created.
**Done when:** one command on a clean machine produces a project that builds, the printed list of values matches the env placeholders exactly, no secret is asked in the terminal, a used directory, an invalid name or a missing bun stops with zero changes, a failure at each creation step leaves no directory and no repository, and the two optional modules are offered only when they exist.

- [ ] Design it (spec): `/architect project creation, the skeleton`

## Slice 1: Sign in to a working organization

### 7. Email delivery

The three transactional emails, email verification, password reset and invitation, sent with an HTML and a plain text version from the configured sender. Each ships as an editable template file in the project, and the product name comes from the config file. A failed send never blocks the action that caused it.
**Done when:** each email event sends one email with a working link to the right recipient; with the email provider unavailable sign up still creates the account, shows a non blocking message with a retry, and records a failure code; the developer changes wording by editing the template file.

- [ ] Design it (spec): `/architect email delivery`

### 8. Sign up, verify email, sign in

Account creation, email verification with a resend cooldown, sign in, sign out and the routing that follows sign in: unverified goes to verify email, verified with no organization goes to create or select organization, verified with one goes straight in. A person's sign up, sign in and reset responses never reveal whether an address has an account.
**Done when:** a valid sign up creates an account and sends one verification email; a valid link marks the email verified while an expired or used link shows the expired state with a resend; a resend inside the cooldown is refused with the remaining time; sign in with zero, one or several memberships lands on exactly one destination with no repeated redirect; wrong credentials show one generic error.

- [ ] Design it (spec): `/architect sign up, verify email, sign in`

### 9. Organizations and active organization

A verified user creates an organization with a unique slug and becomes its first owner; a user lists and selects among only the organizations where they are an active member. Every request checks the active organization against memberships again and never trusts the value from the client.
**Done when:** an unverified user is refused; a duplicate or invalid slug returns a slug taken error; a created organization becomes active; only the user's own organizations are listed; a forged active organization value is refused and changes nothing; a missing or invalid active organization always reaches the create or select screen and never loops.

- [ ] Design it (spec): `/architect organizations and active organization`

### 10. Tenant isolation guard

The server side check every tenant request passes: signed in, verified email, a named active organization, and a current membership in it. If anything is missing, ambiguous or fails to load the result is deny and no data. The same check is offered to the developer's own tenant data.
**Done when:** requests from a non member, a removed member, an unverified user and a forged organization each receive no tenant data; with the membership lookup unavailable every tenant operation returns an empty or error result and logs a code; a documented example operation using the check denies a non member and allows an active member; the shipped test suite runs and passes on a clean install.

- [ ] Design it (spec): `/architect tenant isolation guard`

## Slice 2: Members and invitations

### 11. Members and roles

Active members see the members of the active organization and the permitted roles act on them within the grant ceiling. An owner changes a member's role to owner to hand over ownership. The last owner can never be removed, demoted or leave.
**Done when:** the list shows only the active organization's members; a member without the capability is refused; an unknown role is refused; an admin cannot change or remove an admin or owner; demoting, removing or leaving as the last owner is refused with a reason; a removed member's next tenant request is denied.

- [ ] Design it (spec): `/architect members and roles`

### 12. Invitations

An allowed role invites an address to the active organization with a role and sends the invitation email. The invitee previews the invitation with only the organization name, logo, inviter, role and expiry, then accepts, declines or ignores it until it expires.
**Done when:** inviting an existing member is refused; inviting a pending address again resends the first invitation instead of duplicating it; a role above the inviter's ceiling is refused; a resend inside the cooldown is refused and renews the expiry; the preview contains no other organization data; a mismatched signed in account sees the wrong account state and nothing changes; an expired, declined, revoked or accepted invitation cannot be accepted; a revoked link shows the invalid state.

- [ ] Design it (spec): `/architect invitations`

## Slice 3: Account security

### 13. Password reset and account security

A reset request by email sets a new password with the link. A signed in user edits their name, changes their password with the current one, and sees their signed in devices to end one or all others.
**Done when:** a reset request for any email shows the same confirmation; a valid link sets the password and an expired or used link shows the invalid link state; a password change with a wrong current password is refused; a revoked session is refused on its next request; the current device is marked and cannot be ended by the end others action.

- [ ] Design it (spec): `/architect password reset and account security`

### 14. Social login, optional module

A person signs in with, links or unlinks an external identity provider when the module was chosen at project creation. Providers come from the config file and the module ships only if chosen.
**Done when:** sign in with each configured provider works; unlinking the last remaining sign in method is refused; a project created without the module has none of its code, routes or buttons; the connected accounts section appears only when the module is installed.

- [ ] Design it (spec): `/architect social login, optional module`

## Slice 4: Billing

### 15. Billing plans

An allowed role sees the plans from the config file, the organization's current plan, status, seat usage and renewal date with the time it was last confirmed. An owner starts an upgrade and can open the provider's billing portal. An organization with no subscription is on the free plan.
**Done when:** only the active organization's state is shown; a member without the billing view capability sees the no access state; a non owner cannot upgrade or open the portal; the state changes only after the provider confirms; an owner reaches the portal for their organization only.

- [ ] Design it (spec): `/architect billing plans`

### 16. Billing payments and events

Subscription state follows the payment provider's events, ignores repeated events, and can be confirmed again on demand when an event was missed.
**Done when:** replaying an event does not change state twice; a reconcile action brings a deliberately stale state up to date; an unknown status or plan is treated as unconfirmed with free limits and is visible to the developer; a subscription state other than confirmed never shows as paid.

- [ ] Design it (spec): `/architect billing payments and events`

### 17. Seat limits and past due handling

A plan's seat limit is hard: invitations and acceptances beyond it are refused with a reason. A failed payment shows a past due notice, keeps the paid plan for the configured grace period, and then holds the organization to the free plan's limits. Plan changes never remove a member or delete data.
**Done when:** at the limit, invite and accept are refused; after a downgrade below current usage nobody is removed and further invites are refused; during grace tenant data is fully available; after grace the limits equal the free plan and no record is removed.

- [ ] Design it (spec): `/architect seat limits and past due handling`

## Slice 5: Release

### 18. Rate limits and cross cutting checks

Numeric auth limits, stable failure codes, secret free logs, server side validation everywhere, and a compatibility check across layout direction, English only copy and the access check benchmark.
**Done when:** attempts beyond each configured limit are refused with a retry later message; failure codes are stable and no log, response or generator transcript contains a secret; every operation rejects malformed input that bypasses the client; an access check benchmark is recorded; the template works with its pinned versions on bun, Postgres and Vercel.

- [ ] Design it (spec): `/architect rate limits and cross cutting checks`

### 19. Vercel readiness and template release

A project created from the template deploys on Vercel with only environment values added, the printed next steps list the Vercel values and the payment provider event address, and the template is ready to publish as v1.0.
**Done when:** a freshly created project deploys on Vercel against the managed database and runs locally against a local database with no code changes; payment provider events reach the deployed app; the post creation checklist for every base feature is completed using only env and config edits; the README and release notes describe v1.0.

- [ ] Design it (spec): `/architect Vercel readiness and template release`

## Deferred

Out of scope for v1.0, kept so the plan stays honest.

- **Preview of what would be created**: see the planned files and env entries before creating anything · needs a decision
- **Delete organization**: an owner deletes an organization with confirmation after billing is stopped · needs a decision
- **Delete account**: a user deletes their account unless they are the sole owner of an organization · needs a decision
- **Transfer ownership flow**: a dedicated hand over flow, an owner can already do it by changing a role · needs a decision
- **Invoices and payment summary**: shown in the provider portal instead · needs a decision
- **Two factor authentication, optional module**: second factor at sign in · needs a decision
- **API keys, optional module**: organization scoped keys · needs a decision
- **Audit logs, optional module**: record sensitive actions per organization · needs a decision
- **Admin dashboard, optional module**: platform aggregates only, no tenant content · needs a decision
- **AI agent auth, optional module**: agents acting within an organization · needs a decision
- **Safe rerun**: superseded, the generator never touches an existing directory · not planned

## Legend

**The decision box.** Every feature carries exactly one, the sub task whose label ends with `(spec)`. Every other box is an execution box and `/architect` never ticks one.

- **Next step** = the first unticked box, always a command or a tracked milestone.
- **needs a decision** = run `/architect` first.
- **Status** `planned` → `in-progress` → `done`.
- **Atomic build tasks live in the spec's `## Build plan`**, the scope carries only the milestone rollup.
- **Pointer line** (`spec <n> · code in <path>`) is added by `/architect` and `/develop` once they exist.
