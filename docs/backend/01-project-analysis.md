# Project Analysis

Version: 0.1
Status: Approved (2026-12-11)
Source documents: `docs/project-doc.md` (draft), `CLAUDE.md` (draft), `docs/design/brief.md` (draft), `screens-manifest.json`, `types.ts`, `design-system.md` (UI Stage 1, Gate A pending)
Changelog: 0.1 created in Step 01.

Evidence labels used throughout: **Explicit** (stated in a source), **Inferred** (reasonable reading, not confirmed), **Unknown** (cannot be determined), **Conflicting** (sources or rules clash). Decision labels: Accepted, Proposed, Deferred, Blocked. Open questions are in `issues-log.md` (`ISS-` IDs); this document only points to them.

---

## 1. Document Information

| Field | Value |
|---|---|
| Project name | Next.js SaaS template (working CLI name `next-saas`, unchecked) |
| Source documents | see header |
| Analysis date | 2026-12-11 |
| Analysis version | 0.1 |
| Analysis status | Draft, ready with open questions |
| Unavailable sources | None referenced and missing. The old pre-rebuild code is deliberately not used (project doc, "The problem") |

## 2. Product Overview

| Item | Finding | Evidence |
|---|---|---|
| Purpose | A personal template that adds authentication, organizations, email and billing to a developer's existing Next.js app with one install command | Explicit |
| Problem | The multi-tenant plumbing is repeated in every SaaS and is where dangerous bugs live. The previous version stalled on a "no active organization" loop, and its UI shells imported screens that never existed. Better Auth has since changed, so old code cannot be trusted | Explicit |
| Target audience | A developer (the template owner first) building a SaaS. End users are that product's users | Explicit (project doc); end-user part Inferred from brief |
| Value proposition | The developer configures keys in an env file and then works only on their core product | Explicit |
| Success test | If the developer has to maintain or debug the template's auth, org, email or billing code (absent custom requirements), the template has failed | Explicit |
| Worst failure | A silent cross-tenant data leak | Explicit |

**Scope**
- Base, always installed: authentication, organizations (create, switch, invite, members, roles), email (verification, reset, invites), billing (Better Auth's Stripe integration). Explicit.
- Optional, asked at install: 2FA, AI-agent auth, social login, audit logs, API keys, admin dashboard. Names Explicit; behaviour Unknown.
- Out of scope: the developer's own product screens and data; custom roles beyond the defined ones (unless the developer needs them); RTL and other languages in this version. Explicit.

**Product nature (important for later steps).** The "backend" is code installed into a host app owned by someone else, plus an installer CLI. It is not a hosted service. Explicit (project doc, CLI decision); consequences are Unknown (see ISS-001, ISS-018).

## 3. Users & Actors

| ID | Actor | Description | Goals | Known permissions or restrictions | Evidence |
|---|---|---|---|---|---|
| ACT-001 | Developer | Owner of the host Next.js app who installs and configures the template | Install in one command, fill keys in env, edit the config file, never maintain template code | Edits env and config file; not an in-app user role | Explicit |
| ACT-002 | End user | A person using the developer's product | Sign up, sign in, verify email, join or create an organization, manage account | Must have a verified email before creating or joining an organization | Explicit |
| ACT-003 | Organization member | An end user with a role in an organization | Work within the active organization | Role set from the config file; proposed defaults owner / admin / member. Per-role permissions Unknown (ISS-003) | Explicit (roles exist); defaults Proposed |
| ACT-004 | Invitee | A person invited by email who may not yet have an account | See the invitation and accept or decline | Must be signed in with a verified email to accept (Inferred, ISS-011) | Explicit (invites exist); rules Inferred |
| ACT-005 | Platform administrator | Operator of the admin dashboard (optional module) | Unknown | Unknown. May conflict with the tenant-isolation rule (ISS-013) | Inferred |
| ACT-006 | AI agent | Non-human caller using AI-agent auth (optional module) | Unknown | Unknown (ISS-014) | Inferred |
| ACT-007 | API client | Caller using API keys (optional module) | Unknown | Unknown (ISS-014) | Inferred |
| ACT-008 | Stripe, Resend, social identity providers, Postgres | External systems | See section 8 | n/a | Explicit (Stripe, Resend, Postgres); providers Unknown |

## 4. Backend-Relevant Features

Feature IDs are `F-NN`. "Required" and "Resulting" information is conceptual only.

| ID | Feature | Actor | Trigger | Expected behavior | Required info | Resulting info | Backend responsibilities | Depends on | Evidence |
|---|---|---|---|---|---|---|---|---|---|
| F-01 | One-command installation | ACT-001 | Developer runs the CLI inside an existing Next.js app | Adds the base, asks which optional modules to install, creates env entries with placeholders, prints exactly what to fill in, asks no secrets in the terminal, never half-installs | Host app state, chosen modules | Installed template files, env placeholders, database setup instructions | Detect host app, apply changes all-or-nothing, report what to fill in | none | Explicit |
| F-02 | Single configuration file | ACT-001 | Developer edits the file | Roles, plans and similar behaviour read from one file with defaults; nothing else needs editing | Config values | Active roles, plans, behaviours | Load and validate config; fail loudly on invalid values | F-01 | Explicit (decision); contents Inferred |
| F-03 | Authentication | ACT-002 | Sign up, sign in, sign out, forgot and reset password | Account creation and credential-based access; password reset by email | Name, email, password | Account, session | Verify credentials, manage sessions, issue reset links | F-10 | Explicit (authentication); password flow Inferred from screens |
| F-04 | Email verification | ACT-002 | After sign up or on resend | Email must be verified before creating or joining an organization | Email address | Verified flag | Send link, confirm, enforce gate | F-03, F-10 | Explicit |
| F-05 | Social login | ACT-002 | User chooses a provider | Sign in or connect via an external provider | Provider identity | Linked account | Delegate to provider, link accounts | F-03 | Explicit (optional); providers Unknown (ISS-004) |
| F-06 | Create and select organization | ACT-002 | After verification, or from the switcher | Create an organization or pick one as active. No active organization leads to an explicit create/select state, never a loop | Org name, slug | Organization, membership, active-organization choice | Create, record active organization, route safely | F-04 | Explicit |
| F-07 | Active-member enforcement | All requests | Any request touching tenant data | Server-side check that the user is an active member of the active organization; if unsure, return nothing | User, active organization | Allow or empty/error | One consistent check before any tenant data is read or written | F-06, F-08 | Explicit |
| F-08 | Members and roles | ACT-003 | Admin views or changes members | List members, change role, remove member | Membership, role list | Updated membership | Authorize by role, apply change | F-02, F-06 | Explicit (members, roles); actions Inferred |
| F-09 | Invitations | ACT-003, ACT-004 | Invite, resend, revoke, accept, decline | Email invitation to join with a role; invitee accepts | Invitee email, role | Invitation, new membership | Create and expire invitations, send email, validate on accept | F-04, F-08, F-10 | Explicit (invite, accept); revoke, resend, decline Inferred |
| F-10 | Transactional email | System | Verification, reset, invite events | Sends verification, reset and invite emails | Recipient, link, template data | Delivered email | Compose and send via the email provider | none | Explicit |
| F-11 | Organization billing | ACT-003 | View plan, upgrade, open billing portal, resume | Billing belongs to the organization; plan and seats from config; Better Auth's Stripe integration | Plan choice, org | Subscription state, seat usage, invoices | Create checkout, reflect subscription state, handle provider events | F-02, F-06 | Explicit (org billing, Stripe via Better Auth); screen details Inferred |
| F-12 | Account and security | ACT-002 | Edit profile, change password, connect providers, revoke sessions | Self-service account management | Profile fields, passwords | Updated account, revoked sessions | Update account, list and revoke sessions | F-03 | Inferred (project doc screen candidate "Account and security") |
| F-13 | Two-factor authentication | ACT-002 | User enables 2FA | Unknown | Unknown | Unknown | Unknown | F-03 | Explicit (optional name); behaviour Unknown |
| F-14 | AI-agent auth | ACT-006 | Agent authenticates | Unknown | Unknown | Unknown | Unknown | F-03 | Explicit (optional name); behaviour Unknown (ISS-014) |
| F-15 | Audit logs | ACT-003 | Sensitive actions occur | Unknown | Unknown | Unknown | Unknown | F-07 | Explicit (optional name); behaviour Unknown |
| F-16 | API keys | ACT-007 | Create and use a key | Unknown | Unknown | Unknown | Unknown | F-06 | Explicit (optional name); behaviour Unknown (ISS-014) |
| F-17 | Admin dashboard | ACT-005 | Operator opens dashboard | Unknown | Unknown | Unknown | Unknown | F-07 | Explicit (optional name); behaviour Unknown (ISS-013) |

## 5. Data & Information Requirements

Conceptual only. No tables, columns or final entities.

| Information category | Description | Owner / boundary | Lifecycle | Evidence |
|---|---|---|---|---|
| Account identity | Name, email, verified status, profile image | The user; spans all their organizations | Creation to deletion. Deletion rules Unknown (ISS-010) | Inferred |
| Credentials and sign-in methods | Password-based and, optionally, linked social accounts | The user | Unknown | Inferred |
| Sessions | Signed-in devices, last activity | The user | Expiry and revocation rules Unknown (ISS-015) | Inferred |
| Verification and reset links | Short-lived proofs for email and password reset | The user | Expiry Unknown | Inferred |
| Organizations | Name, slug, logo | The organization | Creation; deletion Unknown (ISS-010) | Explicit (organizations exist) |
| Memberships | Which user belongs to which organization with which role | The organization | Created by creation or acceptance; removed by removal. Last-owner rules Unknown | Explicit |
| Active-organization choice | Which organization a user is currently acting in | The user | Per session or persisted: Unknown | Explicit (concept), form Unknown |
| Invitations | Invitee email, role, inviter, expiry, status | The organization | Pending until accepted, declined, revoked or expired. Expiry period Unknown (ISS-011) | Explicit (invitations); lifecycle Inferred |
| Subscription and seat state | Plan, status, seat usage, renewal | The organization | Follows the payment provider. Source of truth Unknown (ISS-012) | Explicit (org billing) |
| Invoices and payment method summary | Read from the payment provider | The organization | Provider-owned | Inferred |
| Configuration | Roles, plans, behaviours | The developer, in the host app | Edited by the developer | Explicit |
| Environment values | Keys and URLs for each service | The developer | Edited by the developer | Explicit |
| Email delivery records | Whether emails were sent or failed | Unknown | Unknown (ISS-017) | Unknown |
| Optional-module data | 2FA factors, agent credentials, audit events, API keys, admin views | Unknown | Unknown | Unknown (ISS-013, 014) |

**Known constraints.** Tenant data must never be shown to someone who is not an active member of the active organization (Explicit). Secrets live only in the env file (Explicit). Database is Postgres (Neon or local) with a developer-supplied URL (Explicit).

**Dependencies between information.** Memberships link users and organizations; invitations lead to memberships; subscription state belongs to an organization; seat usage depends on membership count (Inferred).

## 6. User Actions & System Operations

| Operation | Trigger | Expected outcome | Conditions known | Evidence |
|---|---|---|---|---|
| Install template | CLI run | Base installed, chosen modules installed, env placeholders created, instructions printed; or nothing changed | Atomic; no secrets asked | Explicit |
| Sign up | Form submit | Account created, verification email sent | Verification required before org actions | Explicit / Inferred |
| Sign in | Form submit or provider | Session started; routed by verification and organization state | Never loops on "no active organization" | Explicit |
| Verify email / resend | Link click / button | Email marked verified | Resend cooldown shown in UI (length Unknown) | Explicit / Inferred |
| Request and complete password reset | Forms | New password set | Link expiry Unknown | Explicit / Inferred |
| Create organization | Form submit | Organization exists, creator is a member, becomes active | Verified email required; role of creator Unknown (assumed owner, ISS-003) | Explicit |
| Select / switch active organization | List or switcher | Active organization changes | Only organizations the user is an active member of | Explicit |
| Invite member | Dialog submit | Pending invitation, email sent | Inviter's permission Unknown (ISS-003) | Explicit |
| Revoke / resend invitation | Row action | Invitation cancelled or re-sent | Inferred | Inferred |
| Accept / decline invitation | Invitation page | Membership created or invitation closed | Verified email required; email-match rule Unknown (ISS-011) | Explicit / Inferred |
| Change role / remove member | Row action | Membership updated | Who may do it Unknown (ISS-003); last-owner rule Unknown (ISS-010) | Inferred |
| View plans and subscription | Page load | Plan, seats, invoices, payment summary shown | Only for the active organization | Explicit / Inferred |
| Upgrade plan / open billing portal / resume | Button | Handed to the payment provider and back | Who may manage billing Unknown (ISS-003) | Inferred |
| Update profile / change password | Forms | Account updated | Password rules Unknown (ISS-015) | Inferred |
| Connect / disconnect provider | Button | Linked account added or removed | Rule for disconnecting the last sign-in method Unknown | Inferred |
| Revoke session(s) | Button | Device signed out | Inferred | Inferred |
| Sign out | Button | Session ended | Inferred | Inferred |

## 7. Business Logic Observations

**Explicit rules**
- BL-A. No request touches tenant data without a server-side check that the user is an active member of the active organization. If unsure, show nothing. (project doc, "The rule everything rests on"; `CLAUDE.md`)
- BL-B. Client-side checks are for UX only, never for security. (`CLAUDE.md`)
- BL-C. Email must be verified before a user can create or join an organization. (project doc, decisions; `CLAUDE.md`)
- BL-D. A missing active organization leads to an explicit create/select screen and must never redirect in a loop. (project doc; `CLAUDE.md`)
- BL-E. Billing attaches to the organization (plan and seats belong to the organization). (project doc, decisions)
- BL-F. Roles, plans and similar behaviour come from the single config file, with defaults; no hard-coded role names, plan ids or limits elsewhere. (project doc; `CLAUDE.md`)
- BL-G. The installer is atomic, creates env placeholders, prints what to fill in, and never asks for secrets in the terminal. (project doc; `CLAUDE.md`)
- BL-H. Optional modules are installed only if chosen at install. (project doc)
- BL-I. All input is validated server-side with Zod, even if validated on the client. (`CLAUDE.md`)

**Inferred rules needing confirmation**
- A user may belong to several organizations (the switcher implies it). Inferred.
- Organization slugs are unique (the UI has a "slug taken" state). Inferred.
- An invitation expires. Inferred.
- An invitation can be accepted only by the account whose email it was sent to ("wrong account" state). Inferred (ISS-011).
- The organization creator becomes its first owner. Inferred (ISS-003).
- Seat usage is limited by plan. Inferred (ISS-012).
- Past-due billing is shown to the user; what it does to access is Unknown (ISS-012).

**Unresolved**: last-owner protection, ownership transfer, organization deletion, account deletion (ISS-010); seat-limit enforcement and billing failure behaviour (ISS-012); platform administrator versus tenant isolation (ISS-013).

## 8. External Integrations & Dependencies

| Integration | Purpose | Expected interaction | Data exchanged | Trigger | Status | Missing |
|---|---|---|---|---|---|---|
| Postgres (Neon or local) | Persistent storage | Developer supplies the database URL in env | All application records | All operations | Explicit | Coexistence with host tables (ISS-001) |
| Better Auth | Authentication and organization foundation | Library inside the host app | Accounts, sessions, organizations | Auth and org operations | Explicit | Current capabilities to verify (ISS-021) |
| Stripe via Better Auth's Stripe integration | Organization billing | Checkout, subscription updates, billing portal | Plan, subscription, invoices | Billing operations and provider events | Explicit | Event delivery and failure behaviour (ISS-012) |
| Resend + React Email | Transactional email | Send verification, reset, invite emails | Recipient, links, template data | F-03, F-04, F-09 | Explicit | Sender domain, bounce handling (ISS-017) |
| Social login providers | Optional sign-in | Redirect and callback | Identity and email | F-05 | Explicit (optional); providers Proposed (Google, GitHub) | Provider list (ISS-004) |
| Host Next.js app | Where everything installs | Template code lives in it | n/a | Install | Explicit | Supported versions and conflicts (ISS-001, ISS-018) |
| Package registry | Distributing the CLI | Developer runs the command | n/a | Install | Inferred | Name availability (ISS-022) |

## 9. Background Processes & Events

| Process | Purpose | Evidence |
|---|---|---|
| Handling of payment-provider events | Keep subscription and seat state current | Inferred |
| Expiry of invitations, verification and reset links, sessions | Cleanup or rejection of old items | Inferred |
| Sending email | May be immediate or deferred | Unknown |
| Audit event recording | Only if audit logs are installed | Unknown |
| Cooldown on resending verification email | Shown in the UI | Inferred |

No scheduled jobs or queues are mentioned in the sources. Everything above is a possibility to investigate (Step 03b, 04).

## 10. Permissions & Access Considerations

**Known**
- Every tenant-data request requires an authenticated user who is an active member of the active organization. Explicit.
- Organization actions require a verified email. Explicit.
- Roles exist and come from the config file. Explicit.
- Optional modules are installed only if chosen. Explicit.

**Unresolved questions**
- Which role may invite, remove, change roles, view billing, manage billing, create organizations (ISS-003).
- Can an end user create unlimited organizations (ISS-016)?
- Does the admin dashboard bypass or respect the active-member rule (ISS-013)?
- Are API keys and agent credentials scoped to an organization, a user, or both (ISS-014)?
- Public versus private information: only the invitation preview is shown before membership. Inferred; exact fields Unknown.

## 11. Non-functional Considerations

**Supported requirements**
| Item | Source |
|---|---|
| Maintainability: the developer must not need to maintain or debug base code | Project doc (success test) |
| Security: tenant isolation by server-side check; failure shows nothing | Project doc |
| Security: secrets only in env; none requested in terminal | Project doc; `CLAUDE.md` |
| Reliability of install: atomic, never half-installed | Project doc |
| Input validation on the server | `CLAUDE.md` |
| Language: English only; direction LTR | Project doc |

**Considerations needing investigation (not requirements yet)**: rate limiting and lockout on sign-in and reset (ISS-015), data retention and deletion or export (ISS-019), email deliverability (ISS-017), performance and scalability of the membership check on every request, availability of the host app's deployment, monitoring and error visibility for the developer, auditability (optional module), testing of the isolation rule.

## 12. Missing Information & Ambiguities

All items are in `issues-log.md`. Summary of those raised or relevant here:

| ID | Topic | Impact |
|---|---|---|
| ISS-001 | Coexistence with the host app's tables and auth setup | High |
| ISS-003 | Role permissions and plan limits | Medium |
| ISS-009 | Precise definition of the isolation rule | High |
| ISS-010 | Owner lifecycle, organization and account deletion | High |
| ISS-012 | Billing source of truth, failures, seat limits, past-due behaviour | High |
| ISS-013 | Platform administrator versus the isolation rule (potential conflict) | High |
| ISS-011 | Invitation rules | Medium |
| ISS-014 | AI-agent auth and API key scope | Medium |
| ISS-015 | Sessions, password rules, rate limiting | Medium |
| ISS-016 | Organization model (multiple organizations, personal organization, creation limits) | Medium |
| ISS-018 | Supported host environments | Medium |
| ISS-021 | Better Auth capabilities to verify | Medium |
| ISS-017, ISS-019, ISS-022 | Email details, data retention, CLI name | Low |

## 13. Potential Technical Implications

Questions for later steps, not decisions.

- Where is the single enforcement point for the active-member check, and how does a missing or ambiguous active organization fail safely? (Steps 02, 04)
- How are the template's tables kept separate from the host app's tables, and who runs migrations? (Steps 03b, 05)
- How does the installer detect an existing auth setup and roll back on failure? (Step 04)
- How is the config file validated at startup so a bad value fails loudly rather than silently? (Step 04)
- Which behaviours does Better Auth already provide (organizations, invites, Stripe org billing, 2FA, API keys, admin) and which need custom code? (Step 03b, ISS-021)
- How are payment-provider events received in a host app, and how are missed or repeated events handled? (Steps 04, 06)
- How are verification, reset and invitation links protected and expired? (Steps 04, 06)
- How is the isolation rule tested so a regression is caught before it ships into every product? (Steps 04, 08)

## 14. Source Traceability

| Finding | Source |
|---|---|
| Purpose, value proposition | project-doc.md, "What it is" |
| Audience, end users | project-doc.md, "Who it's for"; brief.md, `audience` |
| Problem and rebuild reason | project-doc.md, "The problem" |
| Success test, isolation rule | project-doc.md, "The rule everything rests on"; CLAUDE.md, same heading |
| Base and optional scope | project-doc.md, "Scope" |
| Installer behaviour | project-doc.md, "Installer behaviour"; CLAUDE.md, "Conventions" |
| Billing per organization, email provider, config file, email verification, CLI name | project-doc.md, "Decisions made for this draft" |
| Stack | CLAUDE.md, "Stack"; project-doc.md, "Stack" |
| Out of scope | project-doc.md, "Out of scope, and why" |
| Screen-derived operations (revoke, resend, decline, sessions, portal, invoices) | screens-manifest.json (Inferred, pending Gate A) |
| Open questions | project-doc.md, "Open questions" |

## 15. Analysis Validation Report

- **Stages completed:** 01 to 13.
- **Coverage:** the full project doc, `CLAUDE.md` and brief were reviewed. All base and optional features are covered. Optional-module behaviour is Unknown because the sources do not describe it.
- **Unresolved issues:** see section 12. Two High issues from Step 00 stay open (ISS-001, ISS-009), plus new High issues ISS-010, ISS-012 and ISS-013.
- **Validation results:** no unsupported requirement is presented as Explicit; all inferences are labelled. No database, API, architecture or library decisions were made.
- **Known limitations:** screen-derived behaviour depends on Gate A. The product is an installable template, which the standard analysis prompts assume less of; ISS-001 and ISS-018 capture this.
- **Readiness for Step 02:** ready with open questions.

## 16. Frontend View Contract

These are **presentation requirements** from the UI pipeline (Stage 1, Gate A pending). They are not backend entities. The backend implications are listed as questions, not decisions. Names and fields are copied from `screens-manifest.json`.

### 01-auth · `/sign-in`

- **States:** default, loading, error, reset_link_sent, reset_link_invalid
- **AI touchpoint:** none
- **View entities:**
  - `SocialProviderButton` (providerId: ProviderId, label: string)
  - `SignInForm` (email: string, password: string)
  - `SignUpForm` (name: string, email: string, password: string)
  - `ForgotPasswordForm` (email: string)
  - `ResetPasswordForm` (password: string, confirmPassword: string)
  - `ScreenError` (code: string, message: string)
  - `FormFieldError` (field: string, message: string)
- **Banned fields (anti_fields):**
  - `emailRegistered`: Never reveal whether an email already has an account; messages stay generic. Unsure means show nothing.
  - `passwordHash`: Secrets never render.
  - `resetToken`: Tokens live in the link only, never displayed.
- **Backend questions:**
  - Which sign-in outcome (unverified, verified without active organization, verified with one) is decided on the server, and how is it kept from looping? (ISS-009)
  - Which error messages must stay generic so no account existence is revealed? (ISS-007)
  - Which social providers appear, and are they driven by the config file? (ISS-004)

### 02-verify-email · `/verify-email`

- **States:** default, loading, error, verified, link_expired, resent
- **AI touchpoint:** none
- **View entities:**
  - `EmailVerificationStatus` (email: string, resendCooldownSeconds: number)
  - `ScreenError` (code: string, message: string)
- **Banned fields (anti_fields):**
  - `verificationToken`: Tokens live in the link only, never displayed.
  - `organizationData`: Nothing tenant-related is shown before the email is verified.
- **Backend questions:**
  - What is the resend cooldown and who enforces it? (ISS-015)
  - What happens to links that were already used or have expired? (ISS-015)

### 03-create-organization · `/create-organization`

- **States:** default, empty, loading, error, creating, slug_taken
- **AI touchpoint:** none
- **View entities:**
  - `OrganizationOption` (id: string, name: string, slug: string, logoUrl: string | null, roleLabel: string, memberCount: number)
  - `CreateOrganizationForm` (name: string, slug: string)
  - `ShellUser` (id: string, name: string, email: string, imageUrl: string | null)
  - `ScreenError` (code: string, message: string)
  - `FormFieldError` (field: string, message: string)
- **Banned fields (anti_fields):**
  - `unjoinedOrganizationList`: Only organizations the user is an active member of are listed. Never browse or discover other organizations.
  - `foreignMemberCount`: Member counts are shown only for organizations the user belongs to.
- **Backend questions:**
  - What decides which organizations are listed, and what is shown when membership cannot be confirmed? (ISS-009)
  - Who may create organizations and how many? (ISS-016)
  - What makes a slug valid and unique? (ISS-016)

### 04-members · `/settings/members`

- **States:** default, loading, empty, error, forbidden, invite_dialog_open, confirm_remove_member
- **AI touchpoint:** none
- **View entities:**
  - `AppShellData` (user: ShellUser, organizations: OrganizationSwitcherItem[], activeOrganizationId: string)
  - `ShellUser` (id: string, name: string, email: string, imageUrl: string | null)
  - `OrganizationSwitcherItem` (id: string, name: string, slug: string, logoUrl: string | null, roleLabel: string, isActive: boolean)
  - `MemberRow` (id: string, userId: string, name: string, email: string, imageUrl: string | null, roleId: RoleId, roleLabel: string, joinedAt: IsoDateString, isCurrentUser: boolean)
  - `PendingInvite` (id: string, email: string, roleId: RoleId, roleLabel: string, invitedByName: string, expiresAt: IsoDateString)
  - `RoleOption` (id: RoleId, label: string, description: string)
  - `InviteForm` (email: string, roleId: RoleId)
  - `MembersPermissions` (canInvite: boolean, canChangeRoles: boolean, canRemoveMembers: boolean)
  - `ScreenError` (code: string, message: string)
  - `FormFieldError` (field: string, message: string)
- **Banned fields (anti_fields):**
  - `foreignOrganizationData`: Nothing from an organization the user is not an active member of; unsure means the forbidden state.
  - `passwordHash`: Secrets never render.
  - `sessionToken`: Secrets never render.
  - `inviteToken`: Invite links are emailed, never displayed or copyable from the list.
- **Backend questions:**
  - Which roles may invite, change roles and remove members? (ISS-003)
  - What protects the last owner? (ISS-010)
  - What happens to an invite when the seat limit is reached? (ISS-011, ISS-012)

### 05-accept-invite · `/accept-invite/[invitationId]`

- **States:** default, loading, error, accepting, invite_expired, invite_invalid, wrong_account, needs_sign_in, needs_verification
- **AI touchpoint:** none
- **View entities:**
  - `InvitationPreview` (id: string, organizationName: string, organizationLogoUrl: string | null, inviterName: string, roleLabel: string, inviteeEmail: string, expiresAt: IsoDateString)
  - `ScreenError` (code: string, message: string)
- **Banned fields (anti_fields):**
  - `inviteToken`: Never displayed.
  - `foreignOrganizationData`: Before accepting, show only the preview fields: no member list, no organization data.
- **Backend questions:**
  - What is shown to someone who is not yet a member, and who may see it? (ISS-011)
  - How is a mismatch between the signed-in account and the invited email handled? (ISS-011)

### 06-billing · `/settings/billing`

- **States:** default, loading, empty, error, past_due, forbidden, redirecting
- **AI touchpoint:** none
- **View entities:**
  - `AppShellData` (user: ShellUser, organizations: OrganizationSwitcherItem[], activeOrganizationId: string)
  - `BillingPlan` (id: PlanId, name: string, priceMonthlyCents: number | null, currency: string, seatLimit: number | null, features: string[], isCurrent: boolean)
  - `SubscriptionSummary` (planId: PlanId, planName: string, status: SubscriptionStatus, seatsUsed: number, seatsIncluded: number | null, renewsAt: IsoDateString | null, cancelAtPeriodEnd: boolean)
  - `PaymentMethodSummary` (brand: string, cardLast4: string, expMonth: number, expYear: number)
  - `InvoiceRow` (id: string, number: string, amountCents: number, currency: string, status: 'paid' | 'open' | 'void' | 'uncollectible', issuedAt: IsoDateString, hostedUrl: string)
  - `BillingPermissions` (canManageBilling: boolean)
  - `ScreenError` (code: string, message: string)
- **Banned fields (anti_fields):**
  - `cardNumber`: Only the last 4 digits are ever shown.
  - `cardCvc`: Secrets never render.
  - `stripeCustomerId`: Provider identifiers are not shown to users.
  - `secretKey`: API keys never render.
  - `foreignOrganizationData`: Only the active organization's billing; unsure means the forbidden state.
- **Backend questions:**
  - Where does the plan and seat state come from if the payment provider is slow or unreachable? (ISS-012)
  - Who may view and who may manage billing? (ISS-003)
  - What does a past-due state do to access? (ISS-012)

### 07-account-security · `/settings/account`

- **States:** default, loading, error, saving, saved
- **AI touchpoint:** none
- **View entities:**
  - `AppShellData` (user: ShellUser, organizations: OrganizationSwitcherItem[], activeOrganizationId: string)
  - `AccountProfile` (name: string, email: string, emailVerified: boolean, imageUrl: string | null)
  - `ProfileForm` (name: string)
  - `ChangePasswordForm` (currentPassword: string, newPassword: string, confirmPassword: string)
  - `ConnectedAccount` (providerId: ProviderId, label: string, connected: boolean, connectedAt: IsoDateString | null)
  - `SessionRow` (id: string, deviceLabel: string, lastActiveAt: IsoDateString, isCurrent: boolean)
  - `ScreenError` (code: string, message: string)
  - `FormFieldError` (field: string, message: string)
- **Banned fields (anti_fields):**
  - `passwordHash`: Secrets never render.
  - `sessionToken`: Sessions are identified by device label and time, never by token.
  - `accessToken`: Provider tokens are never displayed.
- **Backend questions:**
  - Which sign-in method may be disconnected, and what protects the last one? (ISS-015)
  - What does revoking a session mean for in-flight requests? (ISS-015)
  - Where do optional security modules such as 2FA attach? (ISS-008)lan limits | Medium |
| ISS-009 | Precise definition of the isolation rule | High |
| ISS-010 | Owner lifecycle, organization and account deletion | High |
| ISS-012 | Billing source of truth, failures, seat limits, past-due behaviour | High |
| ISS-013 | Platform administrator versus the isolation rule (potential conflict) | High |
| ISS-011 | Invitation rules | Medium |
| ISS-014 | AI-agent auth and API key scope | Medium |
| ISS-015 | Sessions, password rules, rate limiting | Medium |
| ISS-016 | Organization model (multiple organizations, personal organization, creation limits) | Medium |
| ISS-018 | Supported host environments | Medium |
| ISS-021 | Better Auth capabilities to verify | Medium |
| ISS-017, ISS-019, ISS-022 | Email details, data retention, CLI name | Low |

## 13. Potential Technical Implications

Questions for later steps, not decisions.

- Where is the single enforcement point for the active-member check, and how does a missing or ambiguous active organization fail safely? (Steps 02, 04)
- How are the template's tables kept separate from the host app's tables, and who runs migrations? (Steps 03b, 05)
- How does the installer detect an existing auth setup and roll back on failure? (Step 04)
- How is the config file validated at startup so a bad value fails loudly rather than silently? (Step 04)
- Which behaviours does Better Auth already provide (organizations, invites, Stripe org billing, 2FA, API keys, admin) and which need custom code? (Step 03b, ISS-021)
- How are payment-provider events received in a host app, and how are missed or repeated events handled? (Steps 04, 06)
- How are verification, reset and invitation links protected and expired? (Steps 04, 06)
- How is the isolation rule tested so a regression is caught before it ships into every product? (Steps 04, 08)

## 14. Source Traceability

| Finding | Source |
|---|---|
| Purpose, value proposition | project-doc.md, "What it is" |
| Audience, end users | project-doc.md, "Who it's for"; brief.md, `audience` |
| Problem and rebuild reason | project-doc.md, "The problem" |
| Success test, isolation rule | project-doc.md, "The rule everything rests on"; CLAUDE.md, same heading |
| Base and optional scope | project-doc.md, "Scope" |
| Installer behaviour | project-doc.md, "Installer behaviour"; CLAUDE.md, "Conventions" |
| Billing per organization, email provider, config file, email verification, CLI name | project-doc.md, "Decisions made for this draft" |
| Stack | CLAUDE.md, "Stack"; project-doc.md, "Stack" |
| Out of scope | project-doc.md, "Out of scope, and why" |
| Screen-derived operations (revoke, resend, decline, sessions, portal, invoices) | screens-manifest.json (Inferred, pending Gate A) |
| Open questions | project-doc.md, "Open questions" |

## 15. Analysis Validation Report

- **Stages completed:** 01 to 13.
- **Coverage:** the full project doc, `CLAUDE.md` and brief were reviewed. All base and optional features are covered. Optional-module behaviour is Unknown because the sources do not describe it.
- **Unresolved issues:** see section 12. Two High issues from Step 00 stay open (ISS-001, ISS-009), plus new High issues ISS-010, ISS-012 and ISS-013.
- **Validation results:** no unsupported requirement is presented as Explicit; all inferences are labelled. No database, API, architecture or library decisions were made.
- **Known limitations:** screen-derived behaviour depends on Gate A. The product is an installable template, which the standard analysis prompts assume less of; ISS-001 and ISS-018 capture this.
- **Readiness for Step 02:** ready with open questions.

## 16. Frontend View Contract

These are **presentation requirements** from the UI pipeline (Stage 1, Gate A pending). They are not backend entities. The backend implications are listed as questions, not decisions. Names and fields are copied from `screens-manifest.json`.

### 01-auth · `/sign-in`

- **States:** default, loading, error, reset_link_sent, reset_link_invalid
- **AI touchpoint:** none
- **View entities:**
  - `SocialProviderButton` (providerId: ProviderId, label: string)
  - `SignInForm` (email: string, password: string)
  - `SignUpForm` (name: string, email: string, password: string)
  - `ForgotPasswordForm` (email: string)
  - `ResetPasswordForm` (password: string, confirmPassword: string)
  - `ScreenError` (code: string, message: string)
  - `FormFieldError` (field: string, message: string)
- **Banned fields (anti_fields):**
  - `emailRegistered`: Never reveal whether an email already has an account; messages stay generic. Unsure means show nothing.
  - `passwordHash`: Secrets never render.
  - `resetToken`: Tokens live in the link only, never displayed.
- **Backend questions:**
  - Which sign-in outcome (unverified, verified without active organization, verified with one) is decided on the server, and how is it kept from looping? (ISS-009)
  - Which error messages must stay generic so no account existence is revealed? (ISS-007)
  - Which social providers appear, and are they driven by the config file? (ISS-004)

### 02-verify-email · `/verify-email`

- **States:** default, loading, error, verified, link_expired, resent
- **AI touchpoint:** none
- **View entities:**
  - `EmailVerificationStatus` (email: string, resendCooldownSeconds: number)
  - `ScreenError` (code: string, message: string)
- **Banned fields (anti_fields):**
  - `verificationToken`: Tokens live in the link only, never displayed.
  - `organizationData`: Nothing tenant-related is shown before the email is verified.
- **Backend questions:**
  - What is the resend cooldown and who enforces it? (ISS-015)
  - What happens to links that were already used or have expired? (ISS-015)

### 03-create-organization · `/create-organization`

- **States:** default, empty, loading, error, creating, slug_taken
- **AI touchpoint:** none
- **View entities:**
  - `OrganizationOption` (id: string, name: string, slug: string, logoUrl: string | null, roleLabel: string, memberCount: number)
  - `CreateOrganizationForm` (name: string, slug: string)
  - `ShellUser` (id: string, name: string, email: string, imageUrl: string | null)
  - `ScreenError` (code: string, message: string)
  - `FormFieldError` (field: string, message: string)
- **Banned fields (anti_fields):**
  - `unjoinedOrganizationList`: Only organizations the user is an active member of are listed. Never browse or discover other organizations.
  - `foreignMemberCount`: Member counts are shown only for organizations the user belongs to.
- **Backend questions:**
  - What decides which organizations are listed, and what is shown when membership cannot be confirmed? (ISS-009)
  - Who may create organizations and how many? (ISS-016)
  - What makes a slug valid and unique? (ISS-016)

### 04-members · `/settings/members`

- **States:** default, loading, empty, error, forbidden, invite_dialog_open, confirm_remove_member
- **AI touchpoint:** none
- **View entities:**
  - `AppShellData` (user: ShellUser, organizations: OrganizationSwitcherItem[], activeOrganizationId: string)
  - `ShellUser` (id: string, name: string, email: string, imageUrl: string | null)
  - `OrganizationSwitcherItem` (id: string, name: string, slug: string, logoUrl: string | null, roleLabel: string, isActive: boolean)
  - `MemberRow` (id: string, userId: string, name: string, email: string, imageUrl: string | null, roleId: RoleId, roleLabel: string, joinedAt: IsoDateString, isCurrentUser: boolean)
  - `PendingInvite` (id: string, email: string, roleId: RoleId, roleLabel: string, invitedByName: string, expiresAt: IsoDateString)
  - `RoleOption` (id: RoleId, label: string, description: string)
  - `InviteForm` (email: string, roleId: RoleId)
  - `MembersPermissions` (canInvite: boolean, canChangeRoles: boolean, canRemoveMembers: boolean)
  - `ScreenError` (code: string, message: string)
  - `FormFieldError` (field: string, message: string)
- **Banned fields (anti_fields):**
  - `foreignOrganizationData`: Nothing from an organization the user is not an active member of; unsure means the forbidden state.
  - `passwordHash`: Secrets never render.
  - `sessionToken`: Secrets never render.
  - `inviteToken`: Invite links are emailed, never displayed or copyable from the list.
- **Backend questions:**
  - Which roles may invite, change roles and remove members? (ISS-003)
  - What protects the last owner? (ISS-010)
  - What happens to an invite when the seat limit is reached? (ISS-011, ISS-012)

### 05-accept-invite · `/accept-invite/[invitationId]`

- **States:** default, loading, error, accepting, invite_expired, invite_invalid, wrong_account, needs_sign_in, needs_verification
- **AI touchpoint:** none
- **View entities:**
  - `InvitationPreview` (id: string, organizationName: string, organizationLogoUrl: string | null, inviterName: string, roleLabel: string, inviteeEmail: string, expiresAt: IsoDateString)
  - `ScreenError` (code: string, message: string)
- **Banned fields (anti_fields):**
  - `inviteToken`: Never displayed.
  - `foreignOrganizationData`: Before accepting, show only the preview fields: no member list, no organization data.
- **Backend questions:**
  - What is shown to someone who is not yet a member, and who may see it? (ISS-011)
  - How is a mismatch between the signed-in account and the invited email handled? (ISS-011)

### 06-billing · `/settings/billing`

- **States:** default, loading, empty, error, past_due, forbidden, redirecting
- **AI touchpoint:** none
- **View entities:**
  - `AppShellData` (user: ShellUser, organizations: OrganizationSwitcherItem[], activeOrganizationId: string)
  - `BillingPlan` (id: PlanId, name: string, priceMonthlyCents: number | null, currency: string, seatLimit: number | null, features: string[], isCurrent: boolean)
  - `SubscriptionSummary` (planId: PlanId, planName: string, status: SubscriptionStatus, seatsUsed: number, seatsIncluded: number | null, renewsAt: IsoDateString | null, cancelAtPeriodEnd: boolean)
  - `PaymentMethodSummary` (brand: string, cardLast4: string, expMonth: number, expYear: number)
  - `InvoiceRow` (id: string, number: string, amountCents: number, currency: string, status: 'paid' | 'open' | 'void' | 'uncollectible', issuedAt: IsoDateString, hostedUrl: string)
  - `BillingPermissions` (canManageBilling: boolean)
  - `ScreenError` (code: string, message: string)
- **Banned fields (anti_fields):**
  - `cardNumber`: Only the last 4 digits are ever shown.
  - `cardCvc`: Secrets never render.
  - `stripeCustomerId`: Provider identifiers are not shown to users.
  - `secretKey`: API keys never render.
  - `foreignOrganizationData`: Only the active organization's billing; unsure means the forbidden state.
- **Backend questions:**
  - Where does the plan and seat state come from if the payment provider is slow or unreachable? (ISS-012)
  - Who may view and who may manage billing? (ISS-003)
  - What does a past-due state do to access? (ISS-012)

### 07-account-security · `/settings/account`

- **States:** default, loading, error, saving, saved
- **AI touchpoint:** none
- **View entities:**
  - `AppShellData` (user: ShellUser, organizations: OrganizationSwitcherItem[], activeOrganizationId: string)
  - `AccountProfile` (name: string, email: string, emailVerified: boolean, imageUrl: string | null)
  - `ProfileForm` (name: string)
  - `ChangePasswordForm` (currentPassword: string, newPassword: string, confirmPassword: string)
  - `ConnectedAccount` (providerId: ProviderId, label: string, connected: boolean, connectedAt: IsoDateString | null)
  - `SessionRow` (id: string, deviceLabel: string, lastActiveAt: IsoDateString, isCurrent: boolean)
  - `ScreenError` (code: string, message: string)
  - `FormFieldError` (field: string, message: string)
- **Banned fields (anti_fields):**
  - `passwordHash`: Secrets never render.
  - `sessionToken`: Sessions are identified by device label and time, never by token.
  - `accessToken`: Provider tokens are never displayed.
- **Backend questions:**
  - Which sign-in method may be disconnected, and what protects the last one? (ISS-015)
  - What does revoking a session mean for in-flight requests? (ISS-015)
  - Where do optional security modules such as 2FA attach? (ISS-008)

