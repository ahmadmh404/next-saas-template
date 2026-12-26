# Domain Specification

Version: 0.2
Status: Approved (v0.2, 2026-12-26); earlier: Approved (v0.1, 2026-12-13)
Source documents: `01-project-analysis.md` (v0.3), `02-requirements-specification.md` (v0.3), `02b-mvp-scope.md` (v0.3, scope frozen), `docs/project-doc.md` and `CLAUDE.md` (Approved), `screens-manifest.json` and `types.ts` (Gate A, revised 2026-12-12)
Changelog: 0.1 created in Step 03. 0.2.1 (2026-12-26): section 4.1 updated for the regenerated UI contract (types.ts v2, 36 interfaces: BrandInfo and InvitedAddressHint added); no change to entities, relationships or rules. 0.2 (2026-12-13): the premise changed from installing into a host app to creating a new project, so the Installation entity is removed (the template manifest is a value object, DM-14); 8 entities, 12 relationships, 36 rules; DR-A3 changed so admins may not touch other admins (ISS-032); DR-B25 added; DR-B15 newest-link-wins condition (ISS-034); ISS-029 to ISS-035 decisions recorded.

Evidence labels: **Explicit**, **Inferred**, **Proposed**, **Unknown**. Decisions: Accepted, Proposed, Deferred, Blocked. Open questions are `ISS-` items in `issues-log.md`.

Scope rule from Step 02b: only the 40 in-scope requirements are modeled. Deferred features appear only as extension points in section 17. Domain rule IDs use the prefix `DR-` (A authorization, B business, I integrity). They restate the spec's `BR-` rules in domain terms and add a few inferred ones; the mapping is in section 14.

## 1. Document Overview

| Item | Value |
|---|---|
| Purpose | Define what the template's backend is made of, in business terms, before architecture |
| Not in this document | Tables, columns, endpoints, libraries, code. The model says what must be true, not how it is stored |
| Inputs checked | The five approved documents above, plus the 7 screens and `types.ts` as evidence of what must be shown, not as entities |
| Outputs | This file, `03-domain-model.mmd` (diagram), `03-domain-model-review.md` |

## 2. Product Domain Summary

The template gives a newly created project people, organizations and billing, and guarantees one thing above all: tenant data is only reachable by someone who is currently a member of the organization they are acting in. The domain has eight entities in four small areas:

| Area | Entities | Responsibility |
|---|---|---|
| Identity | User, Sign-in method, Session, Email proof | Who the person is, how they prove it, where they are signed in |
| Organizations | Organization, Membership, Invitation | Tenants, who belongs, how people join, and the access decision that guards tenant data |
| Billing | Subscription | The organization's paid plan, as last confirmed by the payment provider |
| Generation | none (values only: template manifest, module definitions, environment requirements) | What the generator creates; project creation is a process, not an entity (DM-14) |

Roles, capabilities, plans, social providers and limits are configuration values, not entities. Seat usage, the effective plan, permissions and every screen's view objects are derived or projected, not stored concepts.

## 3. Domain Terminology & Glossary

| Term | Meaning |
|---|---|
| Tenant / Organization | A group of users that owns its own data and subscription. The boundary for access. |
| Membership | A user's belonging to one organization, with one role. An 'active member' is a user who currently has a membership. |
| Active organization | The organization a session is currently acting in. A claim, re-checked on every request. |
| Role | A named set of capabilities from the configuration. Defaults: owner, admin, member. |
| Capability | A named permission such as members.invite. A role is a set of capabilities plus the roles it may grant. |
| Grantable roles | The roles an actor's role may assign, change or remove (DR-A3). |
| Invitation | An emailed offer for one address to join one organization with one role. |
| Seat | One membership counted against the plan's member limit. |
| Plan | A configured offering with a name, price and seat limit. Defaults: Free and one paid placeholder. |
| Effective plan | The plan whose limits apply now, after grace and cancellation are considered (DR-B11). |
| Grace period | The days a past-due organization keeps its paid plan before falling back to Free. |
| Access decision | Allow or deny for a request touching tenant data; anything unconfirmed is deny (fail closed). |
| Acting principal | Who is making a request. In the MVP always a signed-in user session (extension point 2). |
| Email proof | A single-use emailed link that proves control of an address. |
| Module | An optional feature chosen when the project is created. In the MVP: social login. |
| Template configuration | The single file of values that drives roles, plans and behavior. |
| Developer / Generated project | The person who creates a project with the template and then owns it, and the Next.js project that is created. |
| Template manifest | A file in the project recording the template version and the modules chosen at creation. |

## 4. Domain Concepts

| Concept | Kind | Why | Requirements |
|---|---|---|---|
| User | Entity | Needed by every workflow | FR-008 to FR-018 |
| Sign-in method | Entity | A user may have a password and linked providers; one must always remain (DR-B13) | FR-010, FR-015 |
| Session | Entity | Devices can be listed and revoked; carries the active organization claim | FR-014, FR-017 |
| Email proof | Entity | Verification and reset both need a single-use expiring proof | FR-009, FR-011 |
| Organization | Entity | The tenant | FR-016 |
| Membership | Entity | The fact that grants access; carries the role | FR-019, FR-023 to FR-025 |
| Invitation | Entity | Has its own lifecycle and rules before any membership exists | FR-027 to FR-032 |
| Subscription | Entity | Mirrors the provider's state for an organization | FR-036 to FR-042 |
| Template manifest | Value object (a file in the project) | Records the template version and chosen modules; no tenant concept and no lifecycle of its own | FR-001, FR-003 |
| Project creation | Process (not an entity) | The generator's checks and steps; atomic, never overwrites | FR-001 to FR-003, FR-049 to FR-051 |
| Role, Capability, Plan, Module definition, Template configuration, Environment requirement | Value objects (configuration) | Defined by the developer in the config file; read, not stored as records of tenants | FR-004, FR-005 |
| Access decision, Entry destination | Domain services (decision tables) | Pure decisions over entities; no identity of their own | FR-010, FR-018 to FR-021 |
| Seat usage, Effective plan, Permissions | Derived | Computed from memberships, subscription and configuration; storing them would let them go stale | FR-036, FR-040, FR-042 |
| Transactional email | Process | Three emails triggered by events; the result of sending is a technical outcome | FR-033, FR-034 |
| Provider event | External and technical | Payment-provider events are inputs; which were applied is a technical record (ISS-037) | FR-039 |
| Platform administrator, API key, agent credential, audit event, second factor, social login screens' extras | Not modeled | Deferred modules; extension points only | Deferred |

### 4.1 Screen view objects are projections, not entities

Every interface in `types.ts` was checked. None became an entity.

| View object | Comes from |
|---|---|
| `ShellUser`, `AccountProfile` | User |
| `OrganizationSwitcherItem`, `OrganizationOption` | Organization with the viewer's Membership |
| `AppShellData` | User, their Memberships, the Session's active organization, and the brand values from the configuration |
| `BrandInfo` | Template configuration (product name, optional support address); not an entity |
| `InvitedAddressHint` | Invitation (the invited address, masked); shown to a viewer who is not confirmed as the invitee |
| `MemberRow` | Membership with User |
| `PendingInvite`, `InvitationPreview` | Invitation (with Organization and inviter's name) |
| `RoleOption`, `MembersPermissions`, `BillingPermissions` | Role and its capabilities (derived for the viewer) |
| `BillingPlan` | Plan from configuration, marked current from Subscription |
| `SubscriptionSummary` | Subscription with seat usage |
| `SocialProviderButton`, `ConnectedAccount` | Configured providers and the user's Sign-in methods |
| `SessionRow` | Session |
| `EmailVerificationStatus` | User and the latest Email proof (cooldown) |
| `SignInForm`, `SignUpForm`, `ForgotPasswordForm`, `ResetPasswordForm`, `CreateOrganizationForm`, `InviteForm`, `ProfileForm`, `ChangePasswordForm` | Inputs to operations, not stored concepts |
| `ScreenError`, `FormFieldError` | Error reporting shape, not domain |
| `AuthScreenProps`, `VerifyEmailScreenProps`, `CreateOrganizationScreenProps`, `MembersScreenProps`, `AcceptInviteScreenProps`, `BillingScreenProps`, `AccountScreenProps` | Screen props, not domain |

## 5. Domain Entities

| Entity | Business purpose | Identity | Requirements |
|---|---|---|---|
| User | A person with an account. Identity of a person across all their organizations. | Its own identifier | FR-008, FR-009, FR-013, FR-018 |
| Sign-in method | A way a user proves who they are: a password, or an external identity from a provider. | Its own identifier | FR-008, FR-010, FR-011, FR-013, FR-015 |
| Session | A signed-in period on one device. Carries the active organization claim. | Its own identifier | FR-010, FR-014, FR-017, FR-018, FR-019 |
| Email proof | A short-lived, single-use proof sent by email: either to verify an email address or to reset a password. | Its own identifier | FR-008, FR-009, FR-011 |
| Organization | The tenant: a group of users, their roles, invitations and subscription; the boundary for all tenant data. | Its own identifier | FR-016, FR-017, FR-021 |
| Membership | A user's membership of an organization, with exactly one role. Its existence is what 'active member' means. | Its own identifier | FR-016, FR-019, FR-023, FR-024, FR-025, FR-031 |
| Invitation | An offer, sent by email, for one address to join one organization with one role. | Its own identifier | FR-027, FR-028, FR-029, FR-030, FR-031, FR-032 |
| Subscription | An organization's paid plan as last confirmed by the payment provider. Absent means the Free plan. | Its own identifier | FR-036, FR-037, FR-038, FR-039, FR-040, FR-042 |

## 6. Entity Attributes

Conceptual types only. 'Reference' means a link to another entity or configuration value.

### User

| Attribute | Conceptual type | Required | Meaning and invariants |
|---|---|---|---|
| name | Text | Yes | Display name |
| email | Email address | Yes | Unique, compared ignoring letter case (DR-I1) |
| emailVerified | Yes/No | Yes | Starts as No; becomes Yes once and stays Yes. Gates organization actions (DR-B1) |
| emailVerifiedAt | Timestamp | No | When the email was verified |
| image | Image reference | No | Profile picture |
| lastUsedOrganization | Organization reference | No | Memory of the last organization the user acted in, used only to restore a choice at sign-in; never trusted (DR-A1, ISS-029) |
| createdAt | Timestamp | Yes |  |

### Sign-in method

| Attribute | Conceptual type | Required | Meaning and invariants |
|---|---|---|---|
| user | User reference | Yes | Owner |
| kind | Password or Provider | Yes |  |
| provider | Provider identifier (from configuration) | Only for Provider | Which provider, for example Google |
| createdAt | Timestamp | Yes | Also the 'connected on' date |
| (secret) | not readable | Password only | The password credential exists but is never readable (DR-I5) |

### Session

| Attribute | Conceptual type | Required | Meaning and invariants |
|---|---|---|---|
| user | User reference | Yes |  |
| deviceLabel | Text | Yes | Human-readable device description |
| createdAt | Timestamp | Yes |  |
| lastActiveAt | Timestamp | Yes |  |
| expiresAt | Timestamp | Yes | Length is a configuration value (ISS-015) |
| revokedAt | Timestamp | No | Set when the user ends it (DR-B16) |
| activeOrganization | Organization reference | No | A claim about where the user is acting; re-checked against memberships on every request (DR-A1, ISS-029) |

### Email proof

| Attribute | Conceptual type | Required | Meaning and invariants |
|---|---|---|---|
| user | User reference | Yes |  |
| purpose | Email verification or Password reset | Yes |  |
| issuedAt | Timestamp | Yes |  |
| expiresAt | Timestamp | Yes | Length is a configuration value (ISS-015) |
| usedAt | Timestamp | No | Set once; a used proof is refused (DR-B15) |

### Organization

| Attribute | Conceptual type | Required | Meaning and invariants |
|---|---|---|---|
| name | Text | Yes |  |
| slug | Organization slug | Yes | Unique, restricted characters (DR-B3) |
| logo | Image reference | No |  |
| createdAt | Timestamp | Yes |  |

### Membership

| Attribute | Conceptual type | Required | Meaning and invariants |
|---|---|---|---|
| user | User reference | Yes |  |
| organization | Organization reference | Yes |  |
| role | Role identifier (from configuration) | Yes | Must be a configured role (DR-I2) |
| joinedAt | Timestamp | Yes |  |

### Invitation

| Attribute | Conceptual type | Required | Meaning and invariants |
|---|---|---|---|
| organization | Organization reference | Yes |  |
| inviteeEmail | Email address | Yes | Compared ignoring letter case (DR-B7) |
| role | Role identifier (from configuration) | Yes |  |
| invitedBy | User reference | Yes | The inviter |
| status | Pending, Accepted, Declined or Revoked | Yes | Expired is derived from the expiry, not stored (DM-03) |
| createdAt | Timestamp | Yes |  |
| expiresAt | Timestamp | Yes | Renewed on re-send (DR-B6) |
| closedAt | Timestamp | No | When it left Pending |
| acceptedBy | User reference | No | Set when accepted |
| (link secret) | not readable | Yes | The emailed link carries a secret that is never displayed (DR-I5) |

### Subscription

| Attribute | Conceptual type | Required | Meaning and invariants |
|---|---|---|---|
| organization | Organization reference | Yes | At most one per organization (DR-B10) |
| plan | Plan identifier (from configuration) | Yes | Must be a configured plan (DR-I3) |
| status | Active, Trialing, Past due, Canceled or Incomplete | Yes | As reported by the provider |
| renewsAt | Timestamp | No |  |
| cancelAtPeriodEnd | Yes/No | Yes |  |
| pastDueSince | Timestamp | No | Starts the grace period (DR-B11) |
| lastConfirmedAt | Timestamp | Yes | Shown with the state (DR-B12) |
| providerReference | Opaque external identifier | Yes | Identifies the subscription at the provider; never shown to users |

## 7. Entity Relationships

| ID | From | To | Meaning | Cardinality | Ownership | Constraint | Justification |
|---|---|---|---|---|---|---|---|
| R1 | User | Sign-in method | User has sign-in methods | 1 : 1..N | Owned by User | At least one (DR-B13) | A person needs a way to sign in; social login adds more |
| R2 | User | Session | User has sessions | 1 : 0..N | Owned by User | A revoked or expired session is refused | One person is signed in on several devices (FR-014) |
| R3 | User | Email proof | User receives proofs | 1 : 0..N | Owned by User | Single use (DR-B15) | Verification and reset both prove control of an address |
| R4 | User | Membership | User belongs to organizations through memberships | 1 : 0..N | Membership is owned by the Organization | One per user and organization (DR-B4) | A user may belong to many organizations (the switcher) |
| R5 | Organization | Membership | Organization has members | 1 : 1..N | Owns | At least one owner (DR-B5) | Tenant boundary; the basis of every access decision |
| R6 | Organization | Invitation | Organization offers invitations | 1 : 0..N | Owns | One pending per address (DR-B6) | Joining is by invitation (FR-027 to FR-032) |
| R7 | Invitation | User (inviter) | Invitation was sent by a user | N : 1 | Reference only | Inviter had the invite capability at send time | Shown to the invitee and used for the ceiling check |
| R8 | Organization | Subscription | Organization has a paid plan | 1 : 0..1 | Owns | None means Free (DR-B10) | Billing attaches to the organization |
| R9 | Session | Organization | Session acts in an organization (claim) | N : 0..1 | Reference only | Re-checked every request (DR-A1) | Tenant data requests need an active organization |
| R10 | User | Organization | User last used an organization (memory) | N : 0..1 | Reference only | Never trusted | Restores a choice after sign-in without a loop (FR-018) |
| R11 | Membership / Invitation | Role (configuration) | Refers to a configured role | N : 1 | Reference to a value | Must exist in configuration (DR-I2) | Roles are configuration, not data |
| R12 | Subscription | Plan (configuration) | Refers to a configured plan | N : 1 | Reference to a value | Must exist in configuration (DR-I3) | Plans are configuration, not data |

A direct link between an accepted invitation and the membership it creates is not modeled: the membership is identified by its user and organization, and the invitation records who accepted it.

## 8. Business Rules & Invariants

Categories are kept apart: Authorization, Business, Integrity. UI behavior and technical decisions are listed as excluded in section 13.

### Authorization rules

| ID | Rule | Entities | Source | Basis |
|---|---|---|---|---|
| DR-A1 | **Access decision.** A request that touches tenant data is allowed only when the acting person is signed in, has a verified email, names an active organization, and currently holds a membership in that organization. In every other case, including a missing, ambiguous or failed lookup, the result is deny and nothing is returned. | User, Session, Organization, Membership | BR-001, BR-002, BR-012; FR-019, FR-020 | Explicit |
| DR-A2 | **Capability check.** An action that needs a capability is allowed only if the actor's role in that organization includes the capability. A role that is not in the configuration has no capabilities. | Membership, Role | BR-032 | Proposed |
| DR-A3 | **Grant ceiling.** An actor may assign a role, change a member's role or remove a member only when both the member's current role and the new role are among the roles the actor's role may grant. Defaults: owners may grant all roles; admins may grant only member; members grant none. So only owners create, change or remove admins and owners, and admins may not touch other admins. | Membership, Role | BR-020 | Decided 2026-12-13 (ISS-032) |
| DR-A4 | **Tenant scoping.** Every tenant-scoped record belongs to exactly one organization. It may be read or written only after DR-A1 passes for that organization, and an organization named by the client is never trusted until it passes. The same rule applies to the developer's own tenant-scoped data. | Organization, Access decision | BR-001, BR-003; FR-021 | Explicit (extension to the developer's data is Proposed) |
| DR-A5 | **Billing visibility.** Viewing billing needs the billing.view capability and managing billing needs billing.manage. Both concern only the active organization. | Subscription, Role | BR-006, BR-032 | Proposed |
| DR-A6 | **Pre-membership exposure.** A person who is not yet a member may see only the invitation's organization name and logo, the inviter's name, the role, the invited address and the expiry. | Invitation | BR-001; screen 05 banned items | Inferred |

### Business rules

| ID | Rule | Entities | Source | Basis |
|---|---|---|---|---|
| DR-B1 | **Verified email gate.** A user whose email is not verified cannot create or join an organization. | User, Organization, Invitation | BR-004 | Explicit |
| DR-B2 | **Creating an organization.** A verified user creates an organization with a name and slug. The creator becomes its first owner and the organization becomes the creator's active organization. | Organization, Membership, Session | FR-016; BR-015 | Explicit (owner role Inferred, ISS-003 accepted) |
| DR-B3 | **Slug.** An organization's slug is unique across all organizations and uses only lowercase letters, digits and hyphens. | Organization | BR-016 | Proposed |
| DR-B4 | **Many organizations, one membership each.** A user may belong to many organizations and has at most one membership per organization. No organization is created automatically. | User, Membership | BR-015 | Proposed |
| DR-B5 | **Last owner.** An organization always has at least one owner. The last owner cannot be removed, demoted or leave. An owner hands over ownership by changing another member's role to owner first. | Membership, Organization | BR-014; FR-024, FR-025 | Proposed |
| DR-B6 | **Invitation.** An invitation is for one email address, one organization and one role. A member cannot be invited. At most one pending invitation exists per organization and address; inviting the address again re-sends it. An invitation expires after the number of days set in the configuration (proposed default 7). Re-sending renews the expiry, including for a pending invitation that has already expired. | Invitation | BR-017, BR-018, BR-019; FR-027, FR-029 | Proposed (renewing an expired one is Inferred) |
| DR-B7 | **Accepting.** An invitation can be accepted only while it is pending and unexpired, by a signed-in user with a verified email matching the invited address (letter case ignored), and only if a seat is available (DR-B9). Accepting creates a membership with the invited role and closes the invitation as accepted. | Invitation, Membership, User | BR-004, BR-018, BR-021; FR-031 | Explicit (matching rule Proposed) |
| DR-B8 | **Closing an invitation.** The invitee may decline it and an allowed role may revoke it. A declined, revoked, accepted or expired invitation cannot be accepted. | Invitation | FR-028, FR-032 | Inferred |
| DR-B9 | **Seat limit.** A new invitation is allowed only while the organization's current member count is below its effective seat limit, and an acceptance only if the count is still below it at that moment. Pending invitations hold no seat. Plan changes never remove members. | Invitation, Membership, Subscription | BR-021, BR-024; FR-040 | Decided 2026-12-13 (ISS-031) |
| DR-B10 | **Billing belongs to the organization.** An organization has at most one subscription. An organization with no subscription is on the Free plan. | Organization, Subscription, Plan | BR-006 | Explicit (Free as the default is Inferred) |
| DR-B11 | **Effective plan and grace.** The effective plan is the subscribed plan while the subscription is active (or trialing). When a payment is past due the subscribed plan stays in effect for the grace period set in the configuration (proposed default 7 days) counted from when the provider reported it; afterwards the effective plan is Free. A canceled subscription is Free after its period ends. No data or member is ever removed because of plan changes. | Subscription, Plan | BR-022, BR-024; FR-042 | Proposed |
| DR-B12 | **Last confirmed state.** The subscription state shown is the last state confirmed by the payment provider, together with the time it was confirmed. The state changes only after the provider confirms, never because the app asked for a change. It can be re-confirmed on demand. | Subscription | BR-023; FR-037, FR-039 | Proposed |
| DR-B13 | **Keep one way in.** A user always keeps at least one sign-in method; removing the last one is refused. | User, Sign-in method | BR-025; FR-015 | Proposed |
| DR-B14 | **Generic outcomes.** Sign-up, sign-in and password reset never reveal whether an email address has an account. | User | BR-026; FR-008, FR-010, FR-011 | Proposed (Gate A banned item) |
| DR-B15 | **Proof links.** An email proof link (verification or password reset) is single-use and expires. A new link for the same purpose can be requested only after a cooldown, and the newest link replaces any older one, unless Better Auth's own rate limiting or link behavior on authentication routes requires otherwise (verified in Step 03b). Periods are configuration values fixed in Step 03b. | Email proof, User | FR-009, FR-011 | Explicit (periods Unknown, ISS-015; newest wins decided 2026-12-13 with that condition, ISS-034) |
| DR-B16 | **Immediate effect.** When a membership ends or a session is revoked, the next request from that membership or session is denied. Nothing is cached in a way that outlives it. | Membership, Session | BR-013; FR-014, FR-025 | Proposed |
| DR-B17 | **Behavior from configuration.** Roles, capabilities, plans, social providers, invitation expiry, grace period, cooldowns, attempt limits and the product name come from the single configuration with documented defaults. If the configuration or a required environment value is invalid, the template's features do not operate and each problem is reported without showing secret values. | Template configuration | BR-007; FR-004, FR-005, FR-035 | Explicit |
| DR-B18 | **Atomic, non-overwriting creation.** Creating a project either completes entirely or leaves nothing behind, including the git repository. It never overwrites existing files and stops when the target directory is in use, the app name is invalid or bun is not available. It does not inspect or adapt to any existing application. | Template manifest | BR-008, BR-033; FR-002, FR-003 | Decided 2026-12-13 |
| DR-B19 | **Modules only if chosen.** An optional module is included in the new project only if chosen when the project is created. In the MVP the only module is social login, and its providers come from the configuration. | Template manifest, Module definition | BR-010; FR-001, FR-015 | Explicit |
| DR-B20 | **Attempt limits.** Sign-in, sign-up, password reset requests, verification resends and invitation sends are limited per person and per address. The numbers are configuration values fixed in Step 03b. | Template configuration | FR-012 | Proposed |
| DR-B21 | **Password change.** Changing a password requires the current password. | Sign-in method | FR-013 | Inferred |
| DR-B22 | **Emails.** Exactly three emails exist: email verification, password reset and invitation. A failure to send never blocks the action that caused it and the person can ask again. | User, Invitation, Email proof | FR-033, FR-034 | Explicit (failure rule Proposed) |
| DR-B23 | **Entry destination.** After sign-in, and whenever the active organization is missing or no longer valid, the destination is decided by the table in section 8.1. The Verify-email and Choose-organization destinations do not require an active organization, so they never redirect onward and no loop is possible. | User, Session, Membership | BR-005; FR-010, FR-018 | Explicit |
| DR-B24 | **Only my organizations.** Lists and choices of organizations include only those where the user holds a membership. | User, Organization, Membership | BR-031; FR-017 | Inferred |
| DR-B25 | **Generated project facts.** The created project is named after the app: the directory, the package and the git repository share that name. The repository starts with one initial commit and keeps env files with secrets out of version control. The project uses bun and is ready to deploy on Vercel with only environment values added. | Template manifest | FR-049, FR-050, FR-051 | Explicit (local repository and ready-not-deployed are my reading, ISS-038) |

### Integrity rules

| ID | Rule | Entities | Source | Basis |
|---|---|---|---|---|
| DR-I1 | **Unique email.** An email address belongs to at most one user, compared ignoring letter case. | User | FR-008 | Inferred |
| DR-I2 | **Known roles.** A membership's role must be a role in the configuration. If a role is later removed from the configuration, members who still hold it have no capabilities (DR-A2) until reassigned. The configuration file carries a comment beside the role definitions warning the developer of this risk. | Membership, Role | BR-032 | Decided 2026-12-13 (ISS-030) |
| DR-I3 | **Known plans.** A subscription's plan must be a plan in the configuration. A plan the configuration does not know is treated as unconfirmed and the Free limits apply. The configuration file carries a comment beside the plan definitions warning the developer of this risk. | Subscription, Plan | BR-007 | Decided 2026-12-13 (ISS-033) |
| DR-I4 | **Idempotent provider events.** Applying the same payment-provider event twice leaves the subscription state unchanged. | Subscription | NFR-007; FR-039 | Proposed |
| DR-I5 | **Secrets are never readable.** Passwords, proof-link secrets, invitation link secrets and provider tokens are never part of any readable representation of a user, session, invitation or sign-in method. | User, Sign-in method, Session, Email proof, Invitation | BR-009, BR-028; NFR-002 | Explicit |

### 8.1 Entry destination (DR-B23)

Evaluated after sign-in and whenever the active organization is missing or no longer backed by a membership. The first matching row wins.

| # | Signed in | Email verified | Memberships | Last used organization still a membership | Destination |
|---|---|---|---|---|---|
| 1 | No | n/a | n/a | n/a | Sign in |
| 2 | Yes | No | n/a | n/a | Verify email |
| 3 | Yes | Yes | 0 | n/a | Choose organization (create) |
| 4 | Yes | Yes | 1 or more | Yes | Ready, acting in that organization |
| 5 | Yes | Yes | Exactly 1 | No | Ready, acting in that organization |
| 6 | Yes | Yes | 2 or more | No | Choose organization (select or create) |

A person following an invitation link goes to the invitation after row 1 or 2 is resolved. Rows 1 to 3 and 6 are terminal: the destination needs only a signed-in, verified user, so it never sends the person elsewhere and no redirect loop can form.

### 8.2 Access decision (DR-A1)

| Check, in order | If it fails |
|---|---|
| The request has a signed-in, unexpired, unrevoked session | Deny: not signed in |
| The user's email is verified | Deny: unverified |
| The session names an active organization | Deny: no active organization (leads to the entry destination table) |
| A membership of this user in that organization exists right now | Deny: not a member |
| The role's capability is held, when the action needs one (DR-A2) | Deny: not allowed |
| Any check could not be completed | Deny: unconfirmed, and a reason code is recorded |

## 9. Entity Lifecycles & State Transitions

**Invitation**

| From | To | Condition | Prohibited |
|---|---|---|---|
| (none) | Pending | An allowed role invites; member count below the limit; no pending invitation for that address; address is not a member | Inviting a member; granting a role above the ceiling |
| Pending | Accepted | Invitee signed in, verified, address matches, unexpired, seat available | Accepting with another account |
| Pending | Declined | The invitee declines | |
| Pending | Revoked | An allowed role revokes | |
| Pending | Pending (renewed) | Re-send by an allowed role; expiry renewed | |
| Pending | Expired (derived) | Expiry time passes; shown, not stored | Accepting |
| Accepted, Declined, Revoked | none | Terminal | Any further change |

**Membership**

| From | To | Condition | Prohibited |
|---|---|---|---|
| (none) | Exists | Organization created (owner) or invitation accepted | Duplicate membership |
| Exists | Exists (role changed) | Within the grant ceiling | Demoting the last owner |
| Exists | Ended | Removed by an allowed role, or the member leaves | Ending the last owner's membership |

Ended memberships are not kept in the MVP (DM-02, ISS-036). Ending takes effect on the next request (DR-B16).

**Subscription** (follows the provider; the app accepts the provider's statuses and invents no transitions)

| Status | Meaning | Effective plan |
|---|---|---|
| (absent) | No subscription | Free |
| Incomplete | Purchase started, not confirmed | Free until confirmed |
| Active | Paid and current | Subscribed plan |
| Trialing | Provider-side trial (not offered in the MVP) | Subscribed plan |
| Past due | Payment failed | Subscribed plan during grace, then Free |
| Canceled | Ended (after the period if cancel-at-period-end) | Free |

Any status the provider reports that is not listed is treated as unconfirmed: Free limits apply and the problem is visible to the developer (ISS-033).

**Email proof:** Issued, then Used or Expired. Whether a newer proof cancels an older one is open (ISS-034).

**Session:** Active, then Revoked (by the user) or Expired. Neither can return to Active.

**User:** Unverified, then Verified. One-way.

**Organization:** Active only. A deleted state is not modeled until deletion ships (DM-01).

**Project creation** (a process, not an entity): Not created, then Created (everything) or back to Not created (full cleanup). Adding a module later is deferred.

## 10. Value Objects

| Name | Meaning | Validation | Used by |
|---|---|---|---|
| Email address | A normalized address; compared ignoring letter case | address | User, Invitation |
| Organization slug | Short unique address of an organization | lowercase letters, digits, hyphens; unique | Organization |
| Role | Configured name, label, description, capabilities, grantable roles | id unique in configuration | Membership, Invitation |
| Capability | A named permission: members.view, members.invite, members.changeRole, members.remove, billing.view, billing.manage | from the configuration's list | Role |
| Plan | Configured offering: id, name, price, currency, seat limit, features | id unique; seat limit a whole number or unlimited | Subscription |
| Effective plan | The plan whose limits apply now (derived) | by DR-B11 | Subscription |
| Module definition | An optional module: id, title, required environment values | id unique | Template manifest, Template configuration |
| Environment requirement | One required value: name, purpose, module that needs it, sensitive yes or no | sensitive values are never printed | Template configuration |
| Template configuration | All configuration values with defaults and a version | valid or the template does not operate (DR-B17) | Template manifest |
| Template manifest | The template version and modules chosen when the project was created | written once at creation | Generation process |
| Access decision | Allow, or Deny with a reason code | unconfirmed is Deny | Session, Membership |
| Entry destination | Sign in, Verify email, Choose organization, or Ready(organization) | by section 8.1 | User, Session |

## 11. Domain Boundaries & Subdomains

Four light areas, not a layered architecture (DM-13).

| Area | Owns | Depends on |
|---|---|---|
| Identity | User, Sign-in method, Session, Email proof | Nothing |
| Organizations | Organization, Membership, Invitation, access decision | Identity (a verified user); Billing (the effective seat limit, a read) |
| Billing | Subscription, plan derivation | Organizations (the organization and its member count, a read) |
| Generation | Configuration, module definitions and the template manifest (values only, no entities) | Nothing; every other area reads configuration |

Organizations and Billing read each other: Organizations asks Billing for the seat limit, and Billing asks Organizations for the member count. Both are reads of derived values, so no area owns the other's data. The emails are a cross-cutting process triggered by events in Identity and Organizations.

## 12. Domain Events

These are business facts that something else in the domain reacts to. They do not imply a message bus. Technical events (an email failed to send, a provider event arrived, a startup check failed) are not domain events. E-04 to E-11 are also the actions that a later audit module would record (extension point 3).

| Event | Meaning | Entity | Carries | Consequence |
|---|---|---|---|---|
| E-01 AccountCreated | A person signed up | User | User, email | Verification email requested |
| E-02 EmailVerified | A user proved control of the address | User | User | Organization actions unlock |
| E-03 PasswordResetRequested | A reset link was requested | Email proof | Address (no result is revealed) | Reset email sent if an account exists |
| E-04 OrganizationCreated | A verified user created an organization | Organization | Organization, creator | Creator becomes owner and acts in it |
| E-05 InvitationSent | An allowed role invited an address (or re-sent) | Invitation | Organization, address, role, inviter | Invitation email sent |
| E-06 InvitationAccepted | The invitee accepted | Invitation | Invitation, user | Membership created |
| E-07 InvitationClosed | Declined or revoked | Invitation | Invitation, how it closed | Link stops working |
| E-08 MemberRoleChanged | A role changed within the ceiling | Membership | Membership, old and new role, actor | Capabilities change on the next request |
| E-09 MemberRemoved | Removed, or the member left | Membership | User, organization, actor | Access ends on the next request |
| E-10 SubscriptionStateChanged | The provider confirmed a new state | Subscription | Organization, plan, status, time | Effective plan recomputed; grace starts on past due |
| E-11 SessionRevoked | A user ended a session | Session | Session | The session is refused next request |

## 13. Domain Constraints

| ID | Constraint | Meaning |
|---|---|---|
| C-01 | Tenant isolation first | Nothing in the domain may be read or written for an organization before DR-A1 passes. |
| C-02 | Client checks are advice | Anything hidden or disabled in the interface is also enforced by the domain (BR-003). |
| C-03 | Server-side validation | All input is validated on the server (BR-011); this is a technical constraint on operations, not a domain rule. |
| C-04 | Configuration over constants | No role name, capability, plan id or limit appears in domain logic; all are read from the configuration (BR-007). |
| C-05 | Secrets | Secrets exist only in the environment file or as unreadable credentials (DR-I5). |
| C-06 | Template and product separation | Template code never reads, imports or assumes the developer's own product code or data, even though both live in the same generated project, apart from offering DR-A4 to it. |
| C-07 | English only | Messages are English; no text direction is assumed. |

**Deliberately excluded from the domain (UI or technical):** skeleton and loading behavior, the length of a countdown shown to the user, which dialog appears, how tables are laid out, how a session is stored, how links are signed, how a cooldown is measured, how provider events are received, and which tables exist.

## 14. Requirements Traceability

### 14.1 In-scope functional requirements (40)

| FR | Concepts | Rules |
|---|---|---|
| FR-001 | Generation process (no entity), Template manifest, Module definition, Environment requirement, Template configuration | DR-B18, DR-B19, DR-B25 |
| FR-002 | Generation process (no entity) | DR-B18 |
| FR-003 | Generation process (no entity), Template manifest | DR-B18 |
| FR-004 | Template configuration, Role, Plan | DR-B17 |
| FR-005 | Template configuration, Environment requirement | DR-B17 |
| FR-008 | User, Sign-in method, Email proof | DR-B1, DR-B14, DR-B15, DR-B22, DR-I1 |
| FR-009 | Email proof, User | DR-B15, DR-B22 |
| FR-010 | Session, Sign-in method, Entry destination | DR-B14, DR-B23 |
| FR-011 | Email proof, Sign-in method | DR-B14, DR-B15, DR-B22 |
| FR-012 | Template configuration | DR-B20 |
| FR-013 | User, Sign-in method | DR-B21 |
| FR-014 | Session | DR-B16 |
| FR-015 | Sign-in method, Module definition, Template configuration | DR-B13, DR-B19 |
| FR-016 | Organization, Membership, Role | DR-B1, DR-B2, DR-B3, DR-B4 |
| FR-017 | Session, Membership, Organization | DR-A1, DR-B24 |
| FR-018 | Entry destination, User, Session, Membership | DR-B23 |
| FR-019 | Access decision, Membership, Session | DR-A1, DR-A4 |
| FR-020 | Access decision | DR-A1 |
| FR-021 | Access decision, Organization | DR-A1, DR-A4 |
| FR-023 | Membership, User | DR-A1, DR-A2 |
| FR-024 | Membership, Role | DR-A2, DR-A3, DR-B5, DR-I2 |
| FR-025 | Membership | DR-A3, DR-B5, DR-B16 |
| FR-027 | Invitation, Role | DR-A2, DR-A3, DR-B1, DR-B6, DR-B9, DR-B20, DR-B22 |
| FR-028 | Invitation | DR-A2, DR-B8 |
| FR-029 | Invitation | DR-A2, DR-B6, DR-B20, DR-B22 |
| FR-030 | Invitation, Organization | DR-A6 |
| FR-031 | Invitation, Membership, User | DR-B1, DR-B7, DR-B9 |
| FR-032 | Invitation | DR-B8 |
| FR-033 | Email proof, Invitation (emails are a process, not an entity) | DR-B22 |
| FR-034 | Email proof, Invitation | DR-B22 |
| FR-035 | Template configuration | DR-B17 |
| FR-036 | Subscription, Plan, Seat usage | DR-A5, DR-B10, DR-B12 |
| FR-037 | Subscription, Plan | DR-A2, DR-A5, DR-B10, DR-B12 |
| FR-038 | Subscription | DR-A2, DR-A5 |
| FR-039 | Subscription | DR-B12, DR-I4 |
| FR-040 | Subscription, Plan, Membership | DR-B9 |
| FR-042 | Subscription, Effective plan | DR-B11 |
| FR-049 | Generation process (no entity), Template manifest | DR-B25 |
| FR-050 | Generation process (no entity), Environment requirement | DR-B25 |
| FR-051 | Generation process (no entity) | DR-B25 |

### 14.2 Business rules from the specification (33)

| BR | Represented by |
|---|---|
| BR-001 | DR-A1, DR-A4, DR-A6 |
| BR-002 | DR-A1 |
| BR-003 | Constraint C-02 (section 13) |
| BR-004 | DR-B1, DR-B7 |
| BR-005 | DR-B23 |
| BR-006 | DR-B10, DR-A5 |
| BR-007 | DR-B17, DR-I3 |
| BR-008 | DR-B18, DR-B25 |
| BR-009 | DR-I5 |
| BR-010 | DR-B19 |
| BR-011 | Constraint C-03 (section 13) |
| BR-012 | DR-A1 |
| BR-013 | DR-B16 |
| BR-014 | DR-B5 |
| BR-015 | DR-B2, DR-B4 |
| BR-016 | DR-B3 |
| BR-017 | DR-B6 |
| BR-018 | DR-B6, DR-B7 |
| BR-019 | DR-B6 |
| BR-020 | DR-A3 |
| BR-021 | DR-B9 |
| BR-022 | DR-B11 |
| BR-023 | DR-B12 |
| BR-024 | DR-B9, DR-B11 |
| BR-025 | DR-B13 |
| BR-026 | DR-B14 |
| BR-027 | Inactive in the MVP (admin dashboard deferred) |
| BR-028 | DR-I5 (the API-key exception is inactive) |
| BR-029 | Inactive in the MVP (organization deletion deferred) |
| BR-030 | Inactive in the MVP (account deletion deferred) |
| BR-031 | DR-B24 |
| BR-032 | DR-A2, DR-I2 |
| BR-033 | DR-B18 |

Deferred requirements (10) have no entity here, and FR-006 is superseded; see section 17.

## 15. Assumptions & Inferences

| ID | Statement | Label |
|---|---|---|
| A-01 | An organization with no subscription is on the Free plan, and Free is not a subscription | Inferred |
| A-02 | "Active member" means a membership that currently exists; ended memberships are not kept | Proposed (DM-02) |
| A-03 | Invitation expiry is derived from time; no background job changes state | Proposed (DM-03) |
| A-04 | A pending invitation that has expired can be renewed by re-sending | Inferred |
| A-05 | Admins may not change or remove other admins; only owners can (grantable roles for admins are member only) | Decided 2026-12-13 (ISS-032) |
| A-06 | Grace period starts when the provider reports past due | Inferred |
| A-07 | Emails are unique ignoring letter case | Inferred |
| A-08 | An unknown role has no capabilities, and an unknown plan is treated as unconfirmed with Free limits | Decided 2026-12-13 (ISS-030, ISS-033), with a warning comment in the configuration file |
| A-09 | Seat rule: invite while members are below the limit; accept while still below it; pending invitations hold no seat | Decided 2026-12-13 (ISS-031) |
| A-10 | The active organization is held by the session and remembered per user | Decided 2026-12-13 (ISS-029) |
| A-11 | "Git repository named after the app" means a local repository with one initial commit and no remote; "Vercel deployment" means ready to deploy, not deployed by the command | Proposed (ISS-038) |

## 16. Open Questions

Decided on 2026-12-13 (full text in `issues-log.md`): ISS-029 active organization storage, ISS-030 role removed from configuration while in use (with a warning comment in the config), ISS-031 seat rule wording, ISS-032 admins may not touch other admins, ISS-033 unknown plan from the provider, ISS-034 newest link wins unless Better Auth rate limiting requires otherwise, ISS-035 leftover delete-organization capability removed.

Still open: ISS-036 history of ended memberships (decide in Step 04), ISS-037 technical records outside the domain (reworded, Step 04), ISS-038 what the local git repository and Vercel readiness mean (my reading, awaiting your confirmation).

Carried forward and relevant: ISS-015 (numeric auth policy), ISS-021 (what Better Auth already provides, including rate limiting versus newest-link-wins and social login), ISS-026 (access check performance). ISS-004 (default providers Google and GitHub) is decided.

## 17. Domain Modeling Decisions

DM-01 to DM-13 were approved on 2026-12-13 (DM-04 with ISS-029). DM-14 is new and Proposed until you confirm v0.2.

| ID | Decision | Reason |
|---|---|---|
| DM-01 | Organization has no status | Deletion is deferred, so no deleted state is modeled. Leave room to add one. |
| DM-02 | Memberships are not kept after they end | Simplest model that satisfies the rules. Add an ended state when audit logs ship (ISS-036). |
| DM-03 | Invitation expiry is derived | Avoids a background job; expiry is checked when the invitation is read or acted on. |
| DM-04 | Active organization: the session holds the current one and the user remembers the last one | Per-device behavior plus no re-selecting at every sign-in. Accepted 2026-12-13 (ISS-029). |
| DM-05 | Roles and plans are configuration values | The developer changes them in one file (BR-007). |
| DM-06 | Seat usage, effective plan, permissions, invitation preview are derived | Stored copies would go stale. |
| DM-07 | Access decision and entry destination are decision tables, not entities | They have no identity and no lifecycle. |
| DM-08 | Applied provider events, the storage of the template manifest and email send results are technical records | Not business concepts; handed to Step 04 (ISS-037). |
| DM-09 | Screen view objects are projections | Section 4.1. |
| DM-10 | 'Acting principal' is a term in the model; only a user session exists in the MVP | Extension point 2: API keys and agents can later act as principals without changing the access decision. |
| DM-11 | Sensitive actions are named domain events | Extension point 3: an audit module can later subscribe in one place. |
| DM-12 | Subscription absent means Free | No empty subscription rows. |
| DM-13 | Four light areas, no layered DDD | The product does not need more. |
| DM-14 | No Installation entity; the template manifest is a value object | The template creates a new project instead of installing into an existing app, so there is no preflight or re-install state to model. Project creation is a process (DR-B18); its only trace is a manifest file (version and modules). |

**Extension points kept open (design for, do not build):** generator plan-then-create and a module registry (Module definition, Template manifest); acting principal beyond a user session (DM-10); one place where sensitive actions pass (DM-11); providers and plans as configuration entries; a version in the template configuration and manifest. Deferred features with no model: delete organization, delete account, invoices list, ownership transfer flow, two-factor, API keys, audit logs, admin dashboard, AI-agent auth.
