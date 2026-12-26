# Backend Requirements Specification

Version: 0.3
Status: Approved (v0.3, 2026-12-26); earlier: Approved (v0.2, 2026-12-12)
Source documents: `docs/backend/01-project-analysis.md` (v0.1, Approved), `docs/project-doc.md`, `CLAUDE.md`, `screens-manifest.json` (Gate A approved 2026-12-12)
Changelog: 0.1 created in Step 02. Approved 2026-12-12 together with the section 10 proposals: items with Basis "Proposed" are Accepted, and requirements marked Inferred from screens are confirmed by Gate A. Priorities stay provisional until Step 02b. 0.2 (2026-12-12): four capabilities removed from the section 3 role table (transfer ownership, update organization profile, view audit logs, manage API keys) per scope decision 4; priorities are superseded by `02b-mvp-scope.md`, which governs scope. 0.3 (2026-12-13): premise changed from installing into an existing app to generating a new project (bun, Vercel, git repository named after the app): FR-001 to FR-003 rewritten, FR-006 superseded, FR-007 reworded, FR-049 to FR-051 added, FR-004 and FR-033 to FR-035 refined, BR-008, BR-009, BR-010, BR-033 reworded, BR-020 and BR-021 changed per ISS-032 and ISS-031, 'delete the organization' removed from the role table (ISS-035), NFR-002, 005, 006, 010, 013, DC-11, 12, 14 and INT-001, 002, 006, 007 updated.

How to read this document. **Basis** says where a requirement comes from: *Explicit* (stated in the sources), *Inferred* (implied, mainly by the UI screens that wait for Gate A), *Proposed* (my proposal for an open issue; you accept, change or reject it). Priorities are proposals until Step 02b freezes the scope. Open questions are `ISS-` items in `issues-log.md`.

## 1. Document Information

| Field | Value |
|---|---|
| Document version | 0.1 |
| Status | Draft |
| Source document | `01-project-analysis.md` v0.1 (Approved 2026-12-11) |
| Scope | The base template (project generator, authentication, organizations, email, billing) and the optional modules at requirement level. Database, API and architecture are out of this step |
| Last updated | 2026-12-11 |

## 2. Product Backend Overview

**Backend responsibilities.** A Next.js project that the developer creates with one command and then owns, plus the generator CLI that creates it. It authenticates people, keeps organizations and memberships, enforces the active-member rule before any tenant data is touched, sends the three transactional emails, and reflects organization billing from the payment provider.

**Main capabilities.** Project creation and config file (FR-001 to FR-007, FR-049 to FR-051); authentication and account (FR-008 to FR-015); organizations and isolation (FR-016 to FR-022); members and invitations (FR-023 to FR-032); email (FR-033 to FR-035); billing (FR-036 to FR-042); optional modules (FR-043 to FR-048).

**System boundaries.** Inside: everything the generated project provides out of the box, and the generator itself. Outside: the developer's own product screens and data (except FR-021, which gives their code the same access check), hosting, backups, the database server, and the payment, email and identity providers themselves.

## 3. Actors & Roles

| ID | Actor | Responsibilities | Authentication | Authorization |
|---|---|---|---|---|
| ACT-001 | Developer | Create the project, fill env, edit config, then build the product | Not an in-app role | Controls env and config only |
| ACT-002 | End user | Account and organization actions | Email and password; optionally a provider; optionally a second factor | Needs verified email for organization actions |
| ACT-003 | Organization member | Acts within the active organization | As ACT-002 | Capabilities by role, from the config file (proposed defaults below) |
| ACT-004 | Invitee | Opens, accepts or declines an invitation | Signed in with the invited address | Sees the preview only until accepted |
| ACT-005 | Platform administrator | Operates the admin dashboard (optional) | Identified by developer configuration (proposed) | Aggregates only (BR-027) |
| ACT-006 | AI agent | Optional module; not definable yet | Unknown | Unknown |
| ACT-007 | API client | Uses organization-scoped keys (optional) | Key | Same capabilities as granted to the key (proposed) |

**Proposed default capabilities per role** (Basis: Proposed, ISS-003; all editable in the config file, BR-007, BR-032). *Admin acts only on members and grants only member; only owners create or change admins and owners (BR-020, decided 2026-12-13). †The last owner cannot leave (BR-014).

| Capability | owner | admin | member |
|---|---|---|---|
| View members, roles and organization profile | Yes | Yes | Yes |
| Invite members; revoke or resend invitations | Yes | Yes | No |
| Change a member's role | Yes | Yes* | No |
| Remove a member | Yes | Yes* | No |
| Leave the organization | Yes† | Yes | Yes |
| View billing and invoices | Yes | Yes | No |
| Manage billing (upgrade, portal) | Yes | No | No |

**Default plans** (Proposed, ISS-003, ISS-012): `free` and one paid placeholder `pro`. Price and seat limit are placeholder values in the config file that the developer replaces. Seat-based pricing and trials are Deferred.

## 4. Functional Requirements

Counts: 51 requirements. Must Have 34, Should Have 9, Could Have 7, Won't Have 1. Basis: Explicit 27, Inferred 9, Proposed 14, Superseded 1.

### A. Project creation and configuration

| ID | Name | Description and expected behavior | Actor | Preconditions | Business rules | Priority (proposed) | Source | Acceptance criteria | Basis |
|---|---|---|---|---|---|---|---|---|---|
| FR-001 | One-command project creation | One command creates a new, ready-to-configure Next.js project named after the app, with the base (authentication, organizations, email, billing) already plugged in. It installs dependencies with bun, asks which optional modules to include, creates the env file with a placeholder for every required key, and prints exactly which values to fill in and the next steps (fill env, apply the shipped database migrations, start the app). | ACT-001 | Bun available; target directory not in use | BR-008, BR-009, BR-010, BR-033 | Must Have | Developer decision 2026-12-13; project-doc: Generator behaviour | One command produces a project that builds; no secret is asked; the env file holds a placeholder for every required key; the printed list matches the placeholders exactly; only chosen optional modules are included; the printed next steps include applying the shipped migrations | Explicit |
| FR-002 | Safe target check | Before creating anything the generator checks that the app name is valid, bun is available, and the target directory does not exist or is empty. It never overwrites existing files and stops with a clear reason. It does not inspect or adapt to any existing application. | ACT-001 | none | BR-033 | Must Have | Developer decision 2026-12-13 (replaces conflict detection) | A used directory, an invalid name or a missing bun stops the command with zero changes and a message naming the cause | Explicit |
| FR-003 | Atomic creation and cleanup | The generator creates a complete project or removes everything it created (the directory and the git repository) and reports what failed. | ACT-001 | Safe target check passed | BR-008 | Must Have | project-doc: Generator behaviour | A failure injected at each creation step leaves no directory and no repository behind | Explicit |
| FR-004 | Single configuration file | The template reads roles, role capabilities, plans and similar behavior from one file in the project, shipped with documented defaults. Comments beside the role and plan definitions warn that removing or renaming a role or plan that is in use leaves members without capabilities until they are reassigned. Changing a value in that file changes behavior without editing other template code. | ACT-001 | Project created | BR-007, BR-032 | Must Have | project-doc: Decisions; ISS-030 | Changing a role label, a plan or a seat limit in the file shows in the running app; no role name, plan id or limit is hard-coded elsewhere; the warning comments are present beside the role and plan definitions | Explicit |
| FR-005 | Startup validation | At startup the template checks that required env values and the config file are present and valid. If not, template features do not operate and a clear message lists each missing or invalid item without printing secret values. | ACT-001 | Installed | BR-002, BR-009 | Must Have | project-doc: success test; ISS-024 | Starting with a missing key or invalid config names the item; no template feature serves partial behaviour | Proposed |
| FR-006 | Safe re-run | Superseded: running the generator on a directory that already holds a project is refused by the safe target check (FR-002). No separate re-run behavior is built. | ACT-001 | n/a | BR-033 | Won't Have | Superseded 2026-12-13 | Not applicable | Superseded |
| FR-007 | Preview of what would be created | The developer can preview what the generator would create (files, env entries, modules) without creating anything. | ACT-001 | none | BR-008 | Should Have | Proposed | A preview run creates nothing and lists every file, env entry and module | Proposed |
| FR-049 | Git repository | The generator initializes a git repository for the project, named after the app, with one initial commit of the generated files. Env files that hold secrets are excluded from version control. | ACT-001 | Git available | BR-008, BR-009 | Must Have | Developer decision 2026-12-13 | The new project is a repository with one commit; the env file is ignored; the repository is removed if creation fails (FR-003) | Explicit (local repository is my reading, ISS-038) |
| FR-050 | Ready for Vercel | The generated project builds and runs on Vercel without code changes. The printed next steps list the environment values to add in Vercel and the address the payment provider must send events to. | ACT-001 | none | BR-009 | Must Have | Developer decision 2026-12-13 | A project created from the template deploys on Vercel with only environment values added; payment-provider events reach the app there | Explicit (ready to deploy, not deployed by the command; ISS-038) |
| FR-051 | Bun as package manager | The project uses bun for installing, running, building, testing and applying migrations, and ships bun's lockfile. Other package managers are a later extension. | ACT-001 | none | none | Must Have | Developer decision 2026-12-13 | Every documented command works with bun and no other package manager is required | Explicit |

### B. Authentication and account

| ID | Name | Description and expected behavior | Actor | Preconditions | Business rules | Priority (proposed) | Source | Acceptance criteria | Basis |
|---|---|---|---|---|---|---|---|---|---|
| FR-008 | Sign up | A person creates an account with name, email and password. A verification email is sent. The account cannot create or join an organization until verified. | ACT-002 | none | BR-004, BR-011, BR-026 | Must Have | project-doc: Base scope; screen 01-auth | Valid sign-up creates an account and sends one verification email; invalid input returns field errors; the response never reveals whether the email already had an account | Explicit |
| FR-009 | Email verification | The user confirms their email from the emailed link and can request a new link (with a cooldown). Expired or used links show a clear state. | ACT-002 | Account exists | BR-004 | Must Have | project-doc: Email; screen 02-verify-email | A valid link marks the email verified; an expired or used link shows the expired state and offers resend; a resend inside the cooldown is refused and states the remaining time | Explicit |
| FR-010 | Sign in and sign out | A user signs in with email and password (or a provider, FR-015) and signs out. After sign-in the user is routed by state: unverified, verified without active organization, verified with one. | ACT-002 | Account exists | BR-005, BR-026 | Must Have | project-doc: Base scope; screen 01-auth | Correct credentials start a session and route correctly; wrong credentials show one generic error; sign-out ends that session | Explicit |
| FR-011 | Password reset | A user asks for a reset link by email and sets a new password with it. | ACT-002 | none | BR-026 | Must Have | project-doc: Email (reset) | A request for any email shows the same confirmation; a valid link sets the password; an expired or used link shows the invalid-link state | Explicit |
| FR-012 | Rate limiting of auth operations | Sign-in, sign-up, reset requests, verification resends and invitation sends are limited per person and per address. Numeric limits are config values fixed in Step 03b. | ACT-002 | none | BR-007 | Must Have | ISS-015 | Repeated attempts beyond the configured limit are refused with a retry-later message | Proposed |
| FR-013 | Profile and password change | A signed-in user edits their name and changes their password by giving the current one. | ACT-002 | Signed in | BR-011 | Should Have | screen 07-account-security (Gate A pending) | A name change is saved; a password change with a wrong current password is refused; a successful change shows a confirmation | Inferred |
| FR-014 | Session list and revoke | A signed-in user sees their signed-in devices and can end one or all others. | ACT-002 | Signed in | BR-003 | Should Have | screen 07-account-security (Gate A pending) | A revoked session is refused on its next request; the current device is marked and cannot be revoked by the same action | Inferred |
| FR-015 | Social login (optional module) | A user signs in with, links, or unlinks an external identity provider. Providers come from the config file. | ACT-002 | Module installed | BR-010, BR-025 | Should Have | project-doc: Optional; ISS-004 | Sign-in with a configured provider works; unlinking the last remaining sign-in method is refused | Explicit |

### C. Organizations and tenant isolation

| ID | Name | Description and expected behavior | Actor | Preconditions | Business rules | Priority (proposed) | Source | Acceptance criteria | Basis |
|---|---|---|---|---|---|---|---|---|---|
| FR-016 | Create organization | A verified user creates an organization with a name and a unique slug, becomes its first owner, and the organization becomes active. | ACT-002 | Verified email | BR-004, BR-015, BR-016, BR-017 | Must Have | project-doc: Base scope; screen 03 | Creation by an unverified user is refused; a duplicate slug returns a slug-taken error; after creation the creator is an owner and the organization is active | Explicit |
| FR-017 | Select and switch active organization | A user lists the organizations they are an active member of and selects one as active, from the first-run screen or from the switcher. | ACT-002, ACT-003 | Verified email | BR-001, BR-012, BR-031 | Must Have | project-doc: Base scope; screens 03, 04 | Only organizations where the user is an active member are listed or selectable; selecting any other identifier is refused and changes nothing | Explicit |
| FR-018 | Determine active organization after sign-in | After sign-in the system restores the last active organization if the user is still a member; otherwise selects the only one if there is exactly one; otherwise sends the user to the create/select screen. It never redirects in a loop. | ACT-002 | Verified email | BR-005, BR-012 | Must Have | project-doc: The problem; CLAUDE.md | For users with zero, one, several, and removed-from-last memberships, a test shows exactly one terminal destination with no repeated redirect | Explicit |
| FR-019 | Tenant-data access check | Every request that reads or writes tenant data first confirms, on the server, that the user is signed in, has a verified email, and is an active member of the active organization. | ACT-002, ACT-003 | none | BR-001, BR-003, BR-012, BR-013 | Must Have | project-doc: The rule everything rests on | Requests from a non-member, a removed member, an unverified user, and a user with a forged active-organization value each receive no tenant data | Explicit |
| FR-020 | Fail closed | If membership or the active organization cannot be confirmed (missing, error, ambiguous), the system returns an empty or error result and never partial or fallback data. | ACT-002, ACT-003 | none | BR-002 | Must Have | project-doc: If unsure, show nothing | With the membership source made unavailable, every tenant-data operation returns an empty or error result and logs a code | Explicit |
| FR-021 | Reusable check for the developer's own tenant data | The template provides the same access check for the developer's own tenant-scoped code, so their data gets the same protection without reimplementing it. | ACT-001 | Installed | BR-001, BR-002 | Must Have | project-doc: rule; ISS-009 | A documented example operation using the check denies a non-member and allows an active member | Proposed |
| FR-022 | Delete organization | An owner deletes an organization after typing a confirmation. The organization becomes inaccessible at once. | ACT-003 | Owner; no active paid subscription | BR-029 | Could Have | ISS-010; no screen yet | Deletion by a non-owner is refused; deletion with an active paid subscription is refused with a reason; after deletion no member can reach it | Proposed |

### D. Members and roles

| ID | Name | Description and expected behavior | Actor | Preconditions | Business rules | Priority (proposed) | Source | Acceptance criteria | Basis |
|---|---|---|---|---|---|---|---|---|---|
| FR-023 | List members | Members of the active organization are listed with name, email, role and join date. | ACT-003 | Active member | BR-001, BR-032 | Must Have | project-doc: members; screen 04-members | The list shows only the active organization's members to its active members | Explicit |
| FR-024 | Change a member's role | An allowed role changes another member's role to one defined in the config file. | ACT-003 | Allowed role | BR-014, BR-020, BR-032 | Must Have | project-doc: roles; screen 04-members | A member without the capability is refused; an unknown role id is refused; demoting the last owner is refused | Explicit |
| FR-025 | Remove member and leave | An allowed role removes a member; any member can leave. Access ends on the next request. | ACT-003 | Allowed role | BR-013, BR-014, BR-032 | Must Have | screen 04-members | A removed member's next tenant request is denied; the last owner cannot be removed or leave | Inferred |
| FR-026 | Transfer ownership | An owner makes another member an owner and may then step down. | ACT-003 | Owner | BR-014 | Should Have | ISS-010 | After promotion the new owner has owner capabilities; the original owner can leave only when another owner exists | Proposed |

### E. Invitations

| ID | Name | Description and expected behavior | Actor | Preconditions | Business rules | Priority (proposed) | Source | Acceptance criteria | Basis |
|---|---|---|---|---|---|---|---|---|---|
| FR-027 | Send invitation | An allowed role invites an email address to the active organization with a role. An invitation email is sent. | ACT-003 | Allowed role; seat available | BR-004, BR-017, BR-018, BR-019, BR-020, BR-021 | Must Have | project-doc: invite; screen 04-members | Inviting an existing member is refused; a second invite to the same pending email re-sends instead of duplicating; granting a role above the inviter's is refused; the seat limit refuses the invite with a reason | Explicit |
| FR-028 | List and revoke invitations | An allowed role sees pending invitations and revokes one. A revoked link stops working. | ACT-003 | Allowed role | BR-032 | Must Have | screen 04-members (Gate A pending) | A revoked invitation shows the invalid state when opened | Inferred |
| FR-029 | Resend invitation | An allowed role re-sends a pending invitation, with a cooldown, and the expiry is renewed. | ACT-003 | Allowed role | BR-017, BR-032 | Should Have | screen 04-members (Gate A pending) | A resend inside the cooldown is refused; a resend sends one email | Inferred |
| FR-030 | Invitation preview | A person opening an invitation link sees only the organization name, logo, inviter, role and expiry. | ACT-004 | Valid link | BR-001 | Must Have | screen 05-accept-invite | The preview contains no member list or other organization data; invalid and expired links show their own states | Inferred |
| FR-031 | Accept invitation | A signed-in user with a verified email that matches the invited address accepts and becomes a member with the invited role. | ACT-004 | Signed in; verified | BR-004, BR-018, BR-021 | Must Have | project-doc: invite; screen 05-accept-invite | A mismatched account sees the wrong-account state and nothing changes; an expired invitation is refused; acceptance with no seat left is refused | Explicit |
| FR-032 | Decline invitation | An invitee declines an invitation. | ACT-004 | Valid link | BR-018 | Should Have | screen 05-accept-invite (Gate A pending) | A declined invitation cannot be accepted afterwards | Inferred |

### F. Email

| ID | Name | Description and expected behavior | Actor | Preconditions | Business rules | Priority (proposed) | Source | Acceptance criteria | Basis |
|---|---|---|---|---|---|---|---|---|---|
| FR-033 | Send transactional emails | The system sends verification, password reset and invitation emails through the email provider. Each email has an HTML and a plain-text version; the sender address comes from the env file. | System | Provider key present | BR-009 | Must Have | project-doc: Email; ISS-017 | Each of the three events sends one email with a working link to the right recipient from the configured sender | Explicit |
| FR-034 | Email failure handling | If sending fails the user sees a clear non-blocking message with a retry; the failure is recorded with a code. Delivery problems after the provider has accepted the email (bounces) are not tracked in the MVP. | System | none | BR-002 | Must Have | ISS-017 | With the provider unavailable, sign-up still creates the account, shows the message, and offers resend | Proposed |
| FR-035 | Default and editable email templates | A default React Email template ships for each of the three emails (verification, password reset, invitation) as a file in the project. The developer changes wording and branding by editing those files, without touching sending logic. The product name comes from the config file. | ACT-001 | Project created | BR-007 | Should Have | project-doc: Decisions (2026-12-13) | Each of the three emails has a default template file; editing a file changes the email sent; sending works with the defaults | Explicit |

### G. Billing

| ID | Name | Description and expected behavior | Actor | Preconditions | Business rules | Priority (proposed) | Source | Acceptance criteria | Basis |
|---|---|---|---|---|---|---|---|---|---|
| FR-036 | Show plans and subscription | An allowed role views the plans from the config file, the organization's current plan, status, seat usage and renewal date, with the time the state was last confirmed. | ACT-003 | Allowed role | BR-006, BR-023, BR-032 | Must Have | project-doc: Billing; screen 06-billing | Only the active organization's state is shown; a member without the capability sees the no-access state | Explicit |
| FR-037 | Upgrade plan | An owner starts a plan purchase or change through the payment provider and returns to the app. | ACT-003 | Owner | BR-006, BR-032 | Must Have | project-doc: Billing | A non-owner is refused; the state changes only after the provider confirms | Explicit |
| FR-038 | Billing portal | An owner opens the provider's billing portal to manage payment details and cancellation. | ACT-003 | Owner; subscription exists | BR-006, BR-032 | Must Have | screen 06-billing (Gate A pending) | An owner reaches the portal for their organization only | Inferred |
| FR-039 | Payment-provider event sync and reconcile | The system updates subscription and seat state from the provider's events, ignores repeated events, and can re-fetch the state on demand when events were missed. | System | Billing installed | BR-006, BR-023 | Must Have | ISS-012 | Replaying an event does not change state twice; a reconcile action brings a deliberately stale state up to date | Proposed |
| FR-040 | Seat limit enforcement | Invitations and acceptances that would exceed the plan's seat limit are refused with a clear reason. Existing members are never removed automatically. | ACT-003 | Plan has a limit | BR-021, BR-024 | Must Have | ISS-012 | At the limit, invite and accept are refused; after a downgrade below current usage nobody is removed and further invites are refused | Proposed |
| FR-041 | Invoices and payment summary | An allowed role sees invoice history and the payment method as brand and last 4 digits only. | ACT-003 | Allowed role | BR-028, BR-032 | Should Have | screen 06-billing (Gate A pending) | No full card number or provider identifier appears in any response | Inferred |
| FR-042 | Past-due handling | When the provider reports a failed payment, the organization sees a past-due notice, keeps access to its data through a grace period set in the config file, and afterwards falls back to the free plan's limits. No data is deleted. | ACT-003 | Subscription past due | BR-022, BR-024 | Must Have | ISS-012 | During grace, tenant data is fully available; after grace, limits equal the free plan; no record is removed | Proposed |

### H. Optional modules and later items

| ID | Name | Description and expected behavior | Actor | Preconditions | Business rules | Priority (proposed) | Source | Acceptance criteria | Basis |
|---|---|---|---|---|---|---|---|---|---|
| FR-043 | Two-factor authentication (optional module) | A user enrols a second factor, is challenged at sign-in, and can disable it. Details are decided with the module. | ACT-002 | Module installed | BR-010 | Could Have | project-doc: Optional | Details Blocked until the module is scoped in Step 02b | Explicit |
| FR-044 | API keys (optional module) | An allowed role creates, lists and revokes organization-scoped keys. A new key is shown once at creation and never again. | ACT-003, ACT-007 | Module installed | BR-010, BR-028, BR-032 | Could Have | project-doc: Optional; ISS-014, ISS-023 | A key is visible only in the creation response; listings show masked values; a revoked key is refused | Proposed |
| FR-045 | Audit logs (optional module) | Sensitive actions (role change, removal, invitation, billing change, sign-in security changes) are recorded and viewable by allowed roles for the active organization. | ACT-003 | Module installed | BR-001, BR-010, BR-032 | Could Have | project-doc: Optional | After a role change an entry appears for that organization only | Proposed |
| FR-046 | Admin dashboard (optional module) | A platform administrator sees aggregate operational information (counts, subscription status totals, email delivery health) and no tenant content. | ACT-005 | Module installed | BR-010, BR-027 | Could Have | project-doc: Optional; ISS-013 | No view or response contains tenant records; access is limited to configured administrators | Proposed |
| FR-047 | AI-agent auth (optional module) | Agents authenticate to act within an organization. Not definable from the sources. | ACT-006 | Module installed | BR-010 | Could Have | project-doc: Optional; ISS-014 | Blocked until the module is defined | Explicit |
| FR-048 | Delete account | A user deletes their account if they are not the only owner of any organization. | ACT-002 | Signed in | BR-030 | Could Have | ISS-010; no screen yet | Deletion is refused while the user is a sole owner; after deletion the person cannot sign in | Proposed |


## 5. Non-Functional Requirements

| ID | Category | Requirement | Measurement | Priority | Source | Status |
|---|---|---|---|---|---|---|
| NFR-001 | Security | No tenant-data operation returns data to a person who is not an active member of the active organization. | An automated test for each tenant-data operation shows that a non-member, a removed member and a wrong-organization request each get nothing | Critical | project-doc | Accepted |
| NFR-002 | Security | Secrets exist only in the env file and are never printed, logged, returned to clients or shown (except BR-028). | Tests that search logs, responses and the generator transcript find no secret value | Critical | project-doc; CLAUDE.md | Accepted |
| NFR-003 | Security | All input is validated on the server. | Every operation rejects malformed input in tests that bypass the client | High | CLAUDE.md | Accepted |
| NFR-004 | Security | Authentication-related operations are rate limited. | Attempts beyond the configured limit are refused; limits are decided in Step 03b | High | ISS-015 | Proposed |
| NFR-005 | Maintainability | The developer never edits template auth, organization, email or billing code for standard use. | A post-creation checklist covering every base feature can be completed using only env and config edits | Critical | project-doc: success test | Accepted |
| NFR-006 | Reliability | A failed project creation leaves nothing behind. | Failure injection at each creation step (FR-003) | Critical | project-doc | Accepted |
| NFR-007 | Data integrity | A person has at most one membership per organization, an organization always has an owner, and repeated provider events never apply twice. | Tests for each statement | High | ISS-010, ISS-012 | Proposed |
| NFR-008 | Observability | Failures carry a stable code and a human-readable message; developer logs hold codes and ids without secrets. | Review of log output in tests | Medium | Proposed | Proposed |
| NFR-009 | Privacy | Logs and error reports hold no passwords, tokens, keys or full card data. | Search of test logs | High | Proposed | Proposed |
| NFR-010 | Compatibility | The template works with the Next.js version it pins, bun, Postgres hosts (Neon, local) and Vercel. The exact versions are fixed in Step 03b. | A created project builds and passes its tests on a clean machine and on Vercel | High | project-doc: Stack; ISS-018 | Accepted |
| NFR-011 | Localization | English only; no assumption of text direction in server messages. | Review | Low | project-doc | Accepted |
| NFR-012 | Performance | The access check must not noticeably slow ordinary requests. No numeric target is available. | To be defined (ISS-026) | Medium | ISS-026 | Blocked |
| NFR-013 | Deployment | The project runs as a single Next.js app on Vercel with a developer-supplied Postgres URL and needs no separate service of its own. | A project created from the template deploys on Vercel against Neon and runs locally against a local database | High | project-doc | Accepted |
| NFR-014 | Testability | The template ships tests for the isolation rule that the developer can run. | A test command exists and passes on a clean install | High | NFR-001 | Proposed |

Considered and not included: scalability targets, availability targets, and backup and recovery belong to Vercel, the database host and the developer’s own setup; no source gives a target. Accessibility is a frontend concern (see `design-system.md`). No numeric targets are invented; the open ones are in ISS-015 and ISS-026.

## 6. Business Rules

| ID | Name | Description | Applies to | Conditions | Expected outcome | Source | Status |
|---|---|---|---|---|---|---|---|
| BR-001 | Active-member rule | No request touches tenant data unless the user is an active member of the active organization, confirmed on the server. | All tenant-data operations | Every request | Allow only when confirmed; otherwise return nothing | project-doc: The rule everything rests on | Accepted |
| BR-002 | Fail closed | If membership or the active organization cannot be confirmed, show nothing; never fall back to showing data. | All tenant-data operations | Missing, error or ambiguous state | Empty or error result with a code | project-doc | Accepted |
| BR-003 | Client checks are UX only | Hiding or disabling something in the interface never replaces a server-side check. | All operations | Always | Server enforces every rule | CLAUDE.md | Accepted |
| BR-004 | Verified email first | A user must have a verified email before creating or joining an organization. | Organization create, invitation accept | Email not verified | Refuse and route to verification | project-doc: Decisions | Accepted |
| BR-005 | No redirect loop | A missing active organization leads to the explicit create/select state, which does not redirect elsewhere. | Sign-in routing | No active organization | One terminal destination | project-doc: The problem | Accepted |
| BR-006 | Billing per organization | Plan and seats belong to the organization, not the user. | Billing | Always | Subscription is attached to the organization | project-doc: Decisions | Accepted |
| BR-007 | Behaviour from config | Roles, capabilities, plans and limits are read from the config file; none is hard-coded elsewhere. | All configurable behaviour | Always | Config value wins; defaults ship | project-doc; CLAUDE.md | Accepted |
| BR-008 | Atomic generator | The generator creates a complete project or nothing: on any failure everything it created is removed. | Generator | Any failure | No directory and no repository left behind | project-doc | Accepted |
| BR-009 | Secrets only in env | Secrets live only in the env file, which is kept out of version control; the generator writes placeholders and never asks for secrets in the terminal; secrets are never printed or logged. | Generator, all operations | Always | No secret appears outside env | project-doc; CLAUDE.md | Accepted |
| BR-010 | Optional modules only if chosen | An optional module is included only if chosen when the project is created. | Generator | Not chosen | Nothing of it is added | project-doc | Accepted |
| BR-011 | Server-side validation | All input is validated on the server even if validated on the client. | All operations | Always | Reject invalid input with field errors | CLAUDE.md | Accepted |
| BR-012 | Active organization is verified every time | The active organization must be one of the user's active memberships, re-checked on each request and never trusted from the client. | Tenant-data operations | Every request | A value not backed by an active membership is treated as no active organization | ISS-009 | Proposed |
| BR-013 | Removal takes effect at once | When a membership ends, the next request from that user for that organization is denied. | Members, sessions | Membership ended | Denied on next request | ISS-009 | Proposed |
| BR-014 | Last owner protection | An organization always has at least one owner: the last owner cannot be removed, demoted or leave. | Members | Only one owner left | Refuse with reason | ISS-010 | Proposed |
| BR-015 | Many organizations, none automatic | A user may belong to several organizations. No organization is created automatically at sign-up. | Organizations | Always | User creates or joins explicitly | ISS-016 | Proposed |
| BR-016 | Organization slug | A slug is unique across all organizations and uses lowercase letters, digits and hyphens. | Organization create | Create or rename | Duplicate or invalid slug refused | ISS-016 | Proposed |
| BR-017 | Invitation expiry | A pending invitation expires after a period set in the config file (proposed default 7 days); resending renews it. | Invitations | Time passes | Expired invitation cannot be accepted | ISS-011 | Proposed |
| BR-018 | Invitation is for one address | An invitation can be accepted only by a signed-in account whose verified email matches the invited address, ignoring letter case. | Invitation accept, decline | Accept or decline | Mismatch is refused without changes | ISS-011 | Proposed |
| BR-019 | No duplicate invitations or members | An address that is already a member cannot be invited; a second invitation to a pending address re-sends the first. | Invitations | Invite | Refuse or re-send | ISS-011 | Proposed |
| BR-020 | Role ceiling | A member can grant, change or remove roles only within the roles their own role may grant (from the config file). By default owners may grant all roles and admins may grant only member, so only owners create or change admins and owners. | Invitations, members | Role grant, change or removal | Refuse outside the ceiling | ISS-003; ISS-032 (decided 2026-12-13) | Accepted |
| BR-021 | Seat limit is hard | A plan's seat limit blocks growth. An invitation is refused when the organization's members already equal the limit, and an acceptance is refused when members already equal the limit at that moment. Pending invitations hold no seat. | Invitations, billing | Limit reached | Refuse with reason | ISS-012; ISS-031 (clarified 2026-12-13) | Accepted |
| BR-022 | Past due keeps data | A failed payment never removes access to tenant data. During a configured grace period (proposed default 7 days) everything stays available; afterwards the organization is held to the free plan's limits. | Billing | Provider reports past due | Notice, then free-plan limits | ISS-012 | Proposed |
| BR-023 | Billing state is the last confirmed state | The plan state shown is the last state confirmed by the payment provider, with its time; it can be re-confirmed on demand. | Billing | Always | Show confirmed state, never a guess | ISS-012 | Proposed |
| BR-024 | No automatic removal | Plan changes never remove members or delete data. | Billing | Downgrade or lapse | Limits block growth only | ISS-012 | Proposed |
| BR-025 | Keep one way to sign in | A user cannot remove their last remaining sign-in method. | Account | Unlink or remove | Refuse with reason | ISS-015 | Proposed |
| BR-026 | Generic authentication messages | Authentication responses never reveal whether an address has an account. | Sign-up, sign-in, reset | Always | Same message for all outcomes | screen 01 anti_fields (Gate A pending) | Proposed |
| BR-027 | Administrator sees no tenant content | The platform administrator view shows aggregates only and never tenant records. | Admin dashboard | Always | No cross-tenant read | ISS-013 | Proposed |
| BR-028 | Secrets are never displayed | Keys, tokens, hashes and full card numbers are never shown. The one exception: a newly created API key is shown once at creation. | All screens and responses | Always | Mask or omit | brief: anti_fields; ISS-023 | Proposed |
| BR-029 | Organization deletion | Only an owner may delete an organization, after explicit confirmation, and not while a paid subscription is active. | Organizations | Delete | Refuse unless all hold | ISS-010 | Proposed |
| BR-030 | Account deletion | A user who is the only owner of an organization cannot delete their account until ownership is transferred or the organization is deleted. | Account | Delete account | Refuse with reason | ISS-010 | Proposed |
| BR-031 | Only my organizations | Organization lists and selection include only organizations where the user is an active member. | Organizations | Always | Others are never revealed | screen 03 anti_fields (Gate A pending) | Inferred |
| BR-032 | Capabilities by role | What each role may do comes from the config file. The proposed defaults are in section 3. | All role-gated operations | Always | Config value decides | ISS-003 | Proposed |
| BR-033 | Generator never overwrites | The generator never overwrites existing files; if the target directory is in use it stops. | Generator | Directory in use | Stop with zero changes | Developer decision 2026-12-13 (replaces ISS-001) | Accepted |

## 7. Data Requirements

Concepts only. No tables, columns or relationships are designed here.

| ID | Data concept | Purpose | Source of data | Who creates or modifies | Who can access | Persisted | Lifecycle or retention | Related FRs |
|---|---|---|---|---|---|---|---|---|
| DC-01 | Account identity | Know who the person is | Sign-up, profile edits | ACT-002 | ACT-002; ACT-003 see name and email of fellow members only | Yes | Until account deletion (ISS-010) | FR-008, FR-013, FR-048 |
| DC-02 | Sign-in methods | Let the person authenticate | Sign-up, social link | ACT-002 | The person only; never displayed | Yes | Until removed | FR-008, FR-010, FR-011, FR-015 |
| DC-03 | Sessions | Keep a person signed in; allow revocation | Sign-in | System, ACT-002 | The person (device label and time only) | Yes | Until expiry or revoke; length decided in 03b | FR-010, FR-012, FR-014 |
| DC-04 | Verification and reset links | Prove email ownership and allow reset | System | System | The recipient only, via email | Yes | Short-lived; single use; periods decided in 03b | FR-008, FR-009, FR-011 |
| DC-05 | Organizations | Tenant boundary | ACT-002 | Owners and allowed roles | Active members | Yes | Until deleted | FR-016, FR-022 |
| DC-06 | Memberships | Who belongs to which organization and with what role | Create, accept, role change, removal | Allowed roles | Active members of that organization; the person for their own list | Yes | Active until removed | FR-016, FR-017, FR-019, FR-023, FR-024, FR-025 |
| DC-07 | Active-organization choice | Which organization the person acts in | ACT-002 | The person | The person; checked by the system every request | Yes (form decided later) | Until changed or membership ends | FR-017, FR-018, FR-019 |
| DC-08 | Invitations | Offer membership by email | Allowed roles | Allowed roles; invitee | Allowed roles; invitee sees preview fields only | Yes | Pending until accepted, declined, revoked or expired | FR-027 to FR-032 |
| DC-09 | Subscription and seat state | Plan, status, seats, renewal for an organization | Payment provider | System | Allowed roles of that organization | Yes (mirror of provider) | Follows the provider; last-confirmed time kept | FR-036 to FR-040, FR-042 |
| DC-10 | Invoices and payment summary | Billing history and card summary | Payment provider | Provider | Allowed roles of that organization | Read from provider (persistence undecided) | Provider-owned | FR-041 |
| DC-11 | Configuration | Roles, capabilities, plans, behaviour | Developer | Developer | Developer; the app reads it | In the project files | Edited by the developer | FR-004, FR-005 |
| DC-12 | Environment values | Keys and URLs | Developer | Developer | Developer; never exposed | In the project's env file | Edited by the developer | FR-001, FR-005 |
| DC-13 | Email send results | Know whether emails left the system | System | System | Developer logs | Unknown | Unknown (ISS-017) | FR-009, FR-033, FR-034 |
| DC-14 | Template manifest | Which template version and modules the project was created with | Generator | Generator | Developer | Yes (a file in the project) | Until the developer deletes it | FR-001, FR-003 |
| DC-15 | Second factors (optional) | Strong sign-in | ACT-002 | ACT-002 | The person only | Yes | Until disabled | FR-043 |
| DC-16 | API keys and agent credentials (optional) | Programmatic access | Allowed roles | Allowed roles | Masked to allowed roles | Yes | Until revoked | FR-044, FR-047 |
| DC-17 | Audit events (optional) | Record sensitive actions | System | Nobody modifies | Allowed roles of that organization | Yes | Retention Unknown (ISS-019) | FR-045, FR-046 |
| DC-18 | Applied provider events | Remember which provider events were applied | System | System | Developer | Yes | Unknown | FR-039 |

## 8. External Integrations

| ID | Service | Purpose | Required interaction | Data exchanged | Triggering conditions | Dependencies | Confirmation status | Security or operational notes |
|---|---|---|---|---|---|---|---|---|
| INT-001 | Postgres (Neon or local) | Persistent storage | Developer supplies the URL in env; the template reads and writes its own data | All application data | All operations | Better Auth | Confirmed | Credentials only in env |
| INT-002 | Better Auth | Authentication and organization foundation | Library inside the project | Accounts, sessions, organizations | Auth and organization operations | none | Confirmed | Current capabilities unverified (ISS-021) |
| INT-003 | Stripe via Better Auth's Stripe integration | Organization billing | Purchase, subscription updates, billing portal | Plan, subscription, invoices | Billing operations and provider events | INT-002 | Confirmed | Event delivery to a host app; keys in env only |
| INT-004 | Resend + React Email | Transactional email | Send three kinds of email | Recipient, link, template data | Sign-up, reset, invitation | none | Confirmed | Sender domain and address from env (ISS-017) |
| INT-005 | Social identity providers | Optional sign-in | Redirect and callback | Identity and email | Social login | INT-002 | Potential (providers proposed: Google, GitHub) | Client credentials in env only (ISS-004) |
| INT-006 | Vercel | Deployment platform | The developer deploys the generated project; the payment provider sends events to its public address | Build, environment values, events | Deployment | none | Confirmed (developer preference) | Environment values are added in Vercel; serverless limits shape background work (Step 04) |
| INT-007 | Package registry | Distribute the generator | The developer runs the command with bun | n/a | Project creation | none | Potential | Name unchecked (ISS-022) |

## 9. Constraints & Dependencies

- **Business:** the success test (no maintenance of base code), the isolation rule, billing per organization, English and LTR only.
- **Technical:** stack from `CLAUDE.md` (Next.js App Router, TypeScript, Better Auth, Drizzle + Postgres, Stripe via Better Auth, Resend + React Email, Zod); the project is created with bun and targets Vercel.
- **Operational:** keys come from the developer after the project is created; the payment provider must be able to reach the deployed app with events; Vercel and the database host decide availability and backups.
- **Dependency:** what Better Auth already provides decides what is configuration and what is custom code (ISS-021, Step 03b).

## 10. Assumptions & Open Questions

**Revised 2026-12-13 (v0.3).** The premise changed: the template now creates a new Next.js project with one command instead of installing into an existing app (bun, Vercel, git repository named after the app). Rows 6 and 9 below record the earlier installer decisions and are superseded (ISS-001, ISS-018, ISS-024). The other rows stand, with these changes and additions:
- Admins may not touch other admins; only owners create or change admins and owners (ISS-032, BR-020).
- The seat rule is clarified (ISS-031, BR-021).
- Email (ISS-017): a default React Email template ships for every email and is customized by editing its file; every email also has a plain-text version; the sender address comes from the env file and the product name from the config; bounces after the provider accepts an email are not tracked in the MVP; there is no unsubscribe link because only transactional email is sent.
- The config file carries warning comments beside the role and plan definitions about removing or renaming one that is in use (ISS-030, FR-004).
- A newer verification, reset or invitation link replaces an older one, unless Better Auth's own rate limiting or link behavior requires otherwise; checked in Step 03b (ISS-034).

Decisions I need from you, in order of impact. Each has my proposal already written into the requirements above. Say "accept" or give your version.

| # | Issue | Question | My proposal | Alternatives | Reflected in |
|---|---|---|---|---|---|
| 1 | ISS-013 | What does the admin dashboard see? | Aggregates only, no tenant content, administrators set in config (Could Have, likely after v1) | B: audited cross-tenant override for support. C: leave the module out | BR-027, FR-046 |
| 2 | ISS-012 | What happens when payment fails or plan state is uncertain? | Seat limits hard; past due keeps all data for a configured grace (7 days), then free-plan limits; never remove members or data; show last confirmed state with a reconcile action | Lock the organization on past due. Soft seat limits | BR-021 to BR-024, FR-039 to FR-042 |
| 3 | ISS-010 | Owner and deletion rules | Last owner protected; ownership transfer by promotion; organization deletion owner-only with confirmation and no active paid subscription; account deletion blocked for sole owners. Deletion screens do not exist yet, so both deletions are Could Have | Allow deleting an organization with an active subscription by canceling it first | BR-014, BR-029, BR-030 |
| 4 | ISS-003 | Who may do what | The role table in section 3, all editable in config | Fewer roles (owner and member only) | BR-032, BR-020 |
| 5 | ISS-011 | Invitation rules | Expire after 7 days (config); only the invited verified email can accept; no duplicates; role ceiling; seat limit applies | Allow accepting with any verified email | BR-017 to BR-021 |
| 6 | ISS-001 | Host app coexistence | The installer detects conflicts and stops with no changes; it never overwrites; template data must not collide with the host app's | Adapt to an existing Better Auth setup | FR-002, FR-006, BR-033 |
| 7 | ISS-009 | The isolation rule in detail | Active organization must be backed by an active membership on every request; failures return nothing; removal takes effect on the next request; the same check is offered for the developer's own data | Check only at the page level | BR-001, BR-002, BR-012, BR-013, FR-019 to FR-021 |
| 8 | ISS-023 (new) | Your brief says keys are never shown, but API keys must be shown once when created | Show a new key once at creation, never again; masked afterwards | Drop the API keys module | BR-028, FR-044 |
| 9 | ISS-024 (new) | "Never half-installs" while keys and the database URL arrive after install | Installed means files, env placeholders and the config file are all in place or none; the template refuses to operate and lists every missing value until the developer fills them (FR-005); the database step is reported as the next action | Make the installer run database setup itself | FR-003, FR-005 |
| 10 | ISS-016 | Organization model | Many organizations per user; none created automatically; any verified user may create; slug unique | Create a personal organization at sign-up | BR-015, BR-016 |

Other open items stay logged and are not blocking: ISS-004 (social providers), ISS-014 (agent auth and key scope, Blocked until Step 02b), ISS-015 (numeric auth policy values, Step 03b), ISS-017, ISS-019, ISS-025 (how template updates reach existing products), ISS-026 (performance target).

## 11. Requirements Traceability Matrix

| FR | Source | Business rules | Data | Actors | Basis |
|---|---|---|---|---|---|
| FR-001 | Developer decision 2026-12-13; project-doc: Generator behaviour | BR-008, BR-009, BR-010, BR-033 | DC-11, DC-12, DC-14 | ACT-001 | Explicit |
| FR-002 | Developer decision 2026-12-13 | BR-033 | none | ACT-001 | Explicit |
| FR-003 | project-doc: Generator behaviour | BR-008 | DC-14 | ACT-001 | Explicit |
| FR-004 | project-doc: Decisions | BR-007, BR-032 | DC-11 | ACT-001 | Explicit |
| FR-005 | project-doc: success test; ISS-024 | BR-002, BR-009 | DC-11, DC-12 | ACT-001 | Proposed |
| FR-006 | Superseded 2026-12-13 | BR-033 | none | ACT-001 | Superseded |
| FR-007 | Proposed | BR-008 | none | ACT-001 | Proposed |
| FR-008 | project-doc: Base scope; screen 01-auth | BR-004, BR-011, BR-026 | DC-01, DC-02, DC-04 | ACT-002 | Explicit |
| FR-009 | project-doc: Email; screen 02-verify-email | BR-004 | DC-01, DC-04, DC-13 | ACT-002 | Explicit |
| FR-010 | project-doc: Base scope; screen 01-auth | BR-005, BR-026 | DC-02, DC-03 | ACT-002 | Explicit |
| FR-011 | project-doc: Email (reset) | BR-026 | DC-02, DC-04, DC-13 | ACT-002 | Explicit |
| FR-012 | ISS-015 | BR-007 | DC-03 | ACT-002 | Proposed |
| FR-013 | screen 07-account-security (Gate A pending) | BR-011 | DC-01, DC-02 | ACT-002 | Inferred |
| FR-014 | screen 07-account-security (Gate A pending) | BR-003 | DC-03 | ACT-002 | Inferred |
| FR-015 | project-doc: Optional; ISS-004 | BR-010, BR-025 | DC-02 | ACT-002 | Explicit |
| FR-016 | project-doc: Base scope; screen 03 | BR-004, BR-015, BR-016, BR-017 | DC-05, DC-06, DC-07 | ACT-002 | Explicit |
| FR-017 | project-doc: Base scope; screens 03, 04 | BR-001, BR-012, BR-031 | DC-06, DC-07 | ACT-002, ACT-003 | Explicit |
| FR-018 | project-doc: The problem; CLAUDE.md | BR-005, BR-012 | DC-07 | ACT-002 | Explicit |
| FR-019 | project-doc: The rule everything rests on | BR-001, BR-003, BR-012, BR-013 | DC-06, DC-07 | ACT-002, ACT-003 | Explicit |
| FR-020 | project-doc: If unsure, show nothing | BR-002 | DC-06, DC-07 | ACT-002, ACT-003 | Explicit |
| FR-021 | project-doc: rule; ISS-009 | BR-001, BR-002 | DC-06, DC-07 | ACT-001 | Proposed |
| FR-022 | ISS-010; no screen yet | BR-029 | DC-05, DC-06, DC-08, DC-09 | ACT-003 | Proposed |
| FR-023 | project-doc: members; screen 04-members | BR-001, BR-032 | DC-06 | ACT-003 | Explicit |
| FR-024 | project-doc: roles; screen 04-members | BR-014, BR-020, BR-032 | DC-06 | ACT-003 | Explicit |
| FR-025 | screen 04-members | BR-013, BR-014, BR-032 | DC-06 | ACT-003 | Inferred |
| FR-026 | ISS-010 | BR-014 | DC-06 | ACT-003 | Proposed |
| FR-027 | project-doc: invite; screen 04-members | BR-004, BR-017, BR-018, BR-019, BR-020, BR-021 | DC-08, DC-13 | ACT-003 | Explicit |
| FR-028 | screen 04-members (Gate A pending) | BR-032 | DC-08 | ACT-003 | Inferred |
| FR-029 | screen 04-members (Gate A pending) | BR-017, BR-032 | DC-08, DC-13 | ACT-003 | Inferred |
| FR-030 | screen 05-accept-invite | BR-001 | DC-08 | ACT-004 | Inferred |
| FR-031 | project-doc: invite; screen 05-accept-invite | BR-004, BR-018, BR-021 | DC-06, DC-08 | ACT-004 | Explicit |
| FR-032 | screen 05-accept-invite (Gate A pending) | BR-018 | DC-08 | ACT-004 | Inferred |
| FR-033 | project-doc: Email | BR-009 | DC-13 | System | Explicit |
| FR-034 | ISS-017 | BR-002 | DC-13 | System | Proposed |
| FR-035 | project-doc: stack (React Email) | BR-007 | DC-11 | ACT-001 | Inferred |
| FR-036 | project-doc: Billing; screen 06-billing | BR-006, BR-023, BR-032 | DC-09, DC-11 | ACT-003 | Explicit |
| FR-037 | project-doc: Billing | BR-006, BR-032 | DC-09 | ACT-003 | Explicit |
| FR-038 | screen 06-billing (Gate A pending) | BR-006, BR-032 | DC-09 | ACT-003 | Inferred |
| FR-039 | ISS-012 | BR-006, BR-023 | DC-09, DC-18 | System | Proposed |
| FR-040 | ISS-012 | BR-021, BR-024 | DC-06, DC-09 | ACT-003 | Proposed |
| FR-041 | screen 06-billing (Gate A pending) | BR-028, BR-032 | DC-10 | ACT-003 | Inferred |
| FR-042 | ISS-012 | BR-022, BR-024 | DC-09 | ACT-003 | Proposed |
| FR-043 | project-doc: Optional | BR-010 | DC-15 | ACT-002 | Explicit |
| FR-044 | project-doc: Optional; ISS-014, ISS-023 | BR-010, BR-028, BR-032 | DC-16 | ACT-003, ACT-007 | Proposed |
| FR-045 | project-doc: Optional | BR-001, BR-010, BR-032 | DC-17 | ACT-003 | Proposed |
| FR-046 | project-doc: Optional; ISS-013 | BR-010, BR-027 | DC-17 | ACT-005 | Proposed |
| FR-047 | project-doc: Optional; ISS-014 | BR-010 | DC-16 | ACT-006 | Explicit |
| FR-048 | ISS-010; no screen yet | BR-030 | DC-01, DC-02, DC-03, DC-06 | ACT-002 | Proposed |
| FR-049 | Developer decision 2026-12-13 | BR-008, BR-009 | none | ACT-001 | Explicit |
| FR-050 | Developer decision 2026-12-13 | BR-009 | DC-12 | ACT-001 | Explicit |
| FR-051 | Developer decision 2026-12-13 | none | none | ACT-001 | Explicit |

## 12. Validation Report

- **Coverage:** every capability in the approved analysis (F-01 to F-17) has at least one requirement. Gaps by design: the optional modules are thin because the sources do not define them.
- **Consistency:** every business rule referenced by a requirement exists; every data concept referenced exists; every functional requirement has acceptance criteria. Business rules not referenced by any FR: none.
- **Conflicts found:** one potential conflict between the brief ("never show keys") and API keys (ISS-023), and one between the admin dashboard and the isolation rule (ISS-013); proposals resolve both but need your decision.
- **Missing information:** numeric auth policy values, performance target, optional-module behaviour, template update path.
- **Not verified:** acceptance criteria are written to be testable but no test exists yet; Better Auth capabilities are unchecked (ISS-021).
- **Premature design check:** no tables, endpoints, libraries or architecture were specified. Items that name behaviour (grace period, expiry) are config values with proposed defaults.
- **Result:** ready with open questions.

## 13. Handoff to Step 03 — Domain Modeling

Step 02b (MVP scope freeze) comes first. Handoff content:

- **Confirmed business concepts:** user, organization, membership with role, invitation, active organization, subscription per organization, plan, seat limit.
- **Candidate domain concepts:** account sign-in method, session, verification and reset link, role and capability (config), plan (config), invoice summary (provider-owned), template manifest, and for optional modules: second factor, API key, audit event, platform administrator.
- **Rules needing domain representation:** BR-001, BR-002, BR-012 to BR-016, BR-018 to BR-021, BR-029, BR-030.
- **Relationships implied:** a user has many memberships; an organization has many memberships, invitations and exactly one subscription; a membership has one role; an invitation targets one address and one organization.
- **Lifecycles:** invitation: pending, then accepted, declined, revoked or expired. Membership: active, then removed. Organization: active, then deleted. Subscription statuses follow the provider (active, trialing, past due, canceled, incomplete).
- **Unresolved domain questions:** active-organization persistence form (per session or per user); whether the provider-event record is a domain concept; handling of removed members' historical references in audit events.
