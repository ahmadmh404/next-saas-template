# MVP Scope Freeze

Version: 0.3
Status: Approved (v0.3, 2026-12-26); earlier: Approved (v0.2, 2026-12-12), scope frozen
Source documents: `02-requirements-specification.md` (v0.3), `docs/project-doc.md` (Approved), `CLAUDE.md` (Approved), `screens-manifest.json` (Gate A approved)
Changelog: 0.1 created in Step 02b. 0.3.1 (2026-12-26): note on the regenerated UI files added to section 6; the scope list is unchanged. 0.2 decisions applied and scope frozen on 2026-12-12: social login moved into scope as the one optional module; invoices and payment card dropped from the billing screen; four role capabilities removed from v1; the five promotions and deferral of deletion accepted. 0.3 (2026-12-13): premise changed from installing into an existing app to creating a new project with one command (bun, Vercel, git repository). FR-001 to FR-003 reworded; FR-049 to FR-051 added to Must Have (40 in scope); FR-006 superseded (not planned); FR-007 reworded and still deferred; 'delete the organization' removed from the role table.

The cut rule from the workflow: every Must Have is in; Should and Could Have items are in only if a Must Have or an approved screen needs them, or you say so. Your decisions of 2026-12-12 are applied and the scope is frozen.

## 1. MVP statement

The MVP is the base template plus one optional module, social login: a developer runs one command that creates a new Next.js project (bun, ready for Vercel, with a git repository named after the app), fills keys in the env file, and gets sign-in, email verification, organizations with members, roles and invitations, organization billing through Stripe, and the server-side active-member check that protects every tenant request. Social login is included only if chosen when the project is created. The other optional modules wait until the base is proven, because the previous version stalled while still unfinished at the base.

## 2. In scope (40 requirements)

### 2.1 All 34 Must Have

| FR     | Name                                               | Why                                                                       |
| ------ | -------------------------------------------------- | ------------------------------------------------------------------------- |
| FR-001 | One-command project creation                       | The product's entry point                                                 |
| FR-002 | Safe target check                                  | Refuses a used directory, so FR-006 is not needed                         |
| FR-003 | Atomic creation and cleanup                        | Your "never half-creates" rule                                            |
| FR-004 | Single configuration file                          | Roles, plans and limits all depend on it                                  |
| FR-049 | Git repository                                     | Your decision: a repository named after the app                           |
| FR-050 | Ready for Vercel                                   | Your decision: Vercel deployment                                          |
| FR-051 | Bun as package manager                             | Your decision: bun first, other managers later                            |
| FR-005 | Startup validation                                 | Missing keys fail loudly, which is the "empty or error is loud" principle |
| FR-008 | Sign up                                            | Base authentication                                                       |
| FR-009 | Email verification                                 | Required before organization actions                                      |
| FR-010 | Sign in and sign out                               | Base authentication                                                       |
| FR-011 | Password reset                                     | Base email feature                                                        |
| FR-012 | Rate limiting of auth operations                   | Security of the above                                                     |
| FR-016 | Create organization                                | Base organizations                                                        |
| FR-017 | Select and switch active organization              | Base organizations                                                        |
| FR-018 | Determine active organization after sign-in        | The loop that stopped the old version                                     |
| FR-019 | Tenant-data access check                           | The rule everything rests on                                              |
| FR-020 | Fail closed                                        | Same rule, failure side                                                   |
| FR-021 | Reusable check for the developer's own tenant data | Without it, the developer's own data is unprotected                       |
| FR-023 | List members                                       | Screen 04                                                                 |
| FR-024 | Change a member's role                             | Screen 04; also covers ownership transfer                                 |
| FR-025 | Remove member and leave                            | Screen 04                                                                 |
| FR-027 | Send invitation                                    | Base organizations                                                        |
| FR-028 | List and revoke invitations                        | Screen 04                                                                 |
| FR-030 | Invitation preview                                 | Screen 05                                                                 |
| FR-031 | Accept invitation                                  | Screen 05                                                                 |
| FR-033 | Send transactional emails                          | Base email                                                                |
| FR-034 | Email failure handling                             | Sign-up must not break when email fails                                   |
| FR-036 | Show plans and subscription                        | Screen 06                                                                 |
| FR-037 | Upgrade plan                                       | Screen 06                                                                 |
| FR-038 | Billing portal                                     | Screen 06; also replaces an in-app invoice list                           |
| FR-039 | Payment-provider event sync and reconcile          | Keeps billing state correct                                               |
| FR-040 | Seat limit enforcement                             | Hard seat limits were accepted                                            |
| FR-042 | Past-due handling                                  | Accepted billing failure behavior                                         |

### 2.2 Five Should Have items promoted because a screen or the success test needs them

| FR     | Name                                | Why I recommend it                                                                                                       |
| ------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| FR-013 | Profile and password change         | Screen 07 has nothing else without it; changing a password is basic account safety                                       |
| FR-014 | Session list and revoke             | Same screen; Better Auth is expected to provide most of it (ISS-021)                                                     |
| FR-029 | Resend invitation                   | Screen 04 has the button; invitations expire after 7 days. It re-uses FR-027's re-send behavior, so almost no extra work |
| FR-032 | Decline invitation                  | Screen 05 has the button                                                                                                 |
| FR-035 | Editable email wording and branding | Every product needs its own name in the emails. Templates ship as files and the product name comes from the config file  |

### 2.3 One optional module chosen for v1

| FR     | Name         | Why                                                                                                                                                                                                                                                                                          |
| ------ | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-015 | Social login | Your decision: Better Auth provides social providers as plain configuration, so it ships as the first optional module. Providers come from the config file (proposed defaults Google and GitHub, ISS-004). Keys go in env; FR-005 reports missing ones. Screens 01 and 07 already support it |

This rests on your statement about Better Auth. It is not verified yet (ISS-021, Step 03b). If verification shows it needs custom code, social login returns to Deferred and this document is revised.

## 3. Deferred (10 requirements)

| FR     | Name                             | Reason                                                                                                      | Trigger for revisiting                                           |
| ------ | -------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| FR-007 | Preview of what would be created | Nice to have; nearly free later if the generator plans before it creates (extension point 1)                | First trust complaint, or when a module is added                 |
| FR-022 | Delete organization              | No screen; adds the subscription-cancel interaction                                                         | A real product needs it, or before real users hold personal data |
| FR-026 | Transfer ownership               | An owner already does this by changing a role to owner (FR-024)                                             | If a dedicated hand-over flow is wanted                          |
| FR-041 | Invoices and payment summary     | The Stripe portal (FR-038) already shows invoices and card details; an in-app copy is more code to maintain | Developers ask for in-app invoices                               |
| FR-043 | Two-factor authentication        | Optional module; behavior undefined                                                                         | After base; verify Better Auth support first (ISS-021)           |
| FR-044 | API keys                         | Optional module; scope and display rules still open (ISS-014)                                               | After base                                                       |
| FR-045 | Audit logs                       | Optional module; needs retention decision (ISS-019)                                                         | After base                                                       |
| FR-046 | Admin dashboard                  | Optional module; aggregates only                                                                            | After base, and after ISS-013's detail is confirmed              |
| FR-047 | AI-agent auth                    | Cannot be specified from the sources (ISS-014)                                                              | When the module is defined                                       |
| FR-048 | Delete account                   | No screen; interacts with owners and billing                                                                | Same as FR-022                                                   |

Accepted by you on 2026-12-12. A note, not advice: account and organization deletion are things privacy rules in some regions expect products to offer. Treat these two as required before any product built on the template holds real users' data, and confirm the rules for your market.

## 4. Not planned

FR-006 (safe re-run) is superseded and not planned: the generator never touches an existing directory, so there is nothing to re-run (decision of 2026-12-13). Everything else excluded is deferred with a trigger.

## 5. Dependencies and conflicts

| Item                                                             | Finding                                                                                                                                                                                                                            |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-042 depends on FR-039                                         | Both in scope                                                                                                                                                                                                                      |
| FR-040 depends on plan limits in the config file (FR-004)        | Both in scope                                                                                                                                                                                                                      |
| BR-014 (last owner) needs a way to hand over ownership           | FR-024 covers it, so deferring FR-026 is safe                                                                                                                                                                                      |
| BR-025 and BR-010                                                | Active, because social login is in scope: a user cannot remove their last sign-in method, and the module is included only if chosen                                                                                                |
| BR-027, BR-029, BR-030                                           | Their requirements are deferred, so these rules are inactive in the MVP. They stay in the spec for later                                                                                                                           |
| FR-015                                                           | Depends on the provider list in the config file (FR-004), provider keys in env checked by FR-005, the generator's module registry (FR-001), and the INT-005 integration. All in scope                                              |
| BR-028                                                           | Secrets-never-displayed is active; the API-key exception is inactive                                                                                                                                                               |
| Requirements marked Inferred (FR-025, FR-028, FR-030 and others) | Now backed by approved screens (Gate A), so they stand as confirmed                                                                                                                                                                |
| Role table (Step 02, section 3)                                  | Five capabilities with no in-scope requirement (update organization profile, transfer ownership, view audit logs, manage API keys, delete the organization) were removed from the v1 defaults on your decisions (ISS-027, ISS-035) |
| In-scope against excluded                                        | No in-scope requirement depends on an excluded one                                                                                                                                                                                 |

## 6. Frontend alignment

| Screen                 | In-scope support                           | Mismatch                                                                                                                         |
| ---------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| 01-auth                | FR-008 to FR-012, FR-015                   | None. Social buttons come from a provider list that is empty when the module is not installed                                    |
| 02-verify-email        | FR-009                                     | None                                                                                                                             |
| 03-create-organization | FR-016, FR-017, FR-018                     | None                                                                                                                             |
| 04-members             | FR-017, FR-023 to FR-025, FR-027 to FR-029 | None after promoting FR-029                                                                                                      |
| 05-accept-invite       | FR-030 to FR-032                           | None after promoting FR-032                                                                                                      |
| 06-billing             | FR-036 to FR-040, FR-042                   | None. The invoices table and payment-method card were removed from the manifest, types and design system on 2026-12-12 (ISS-028) |
| 07-account-security    | FR-013, FR-014, FR-015                     | None. The connected-accounts section appears only when social login is installed                                                 |

Backend-only requirements with no screen: FR-001 to FR-005 and FR-049 to FR-051 (project creation, config), FR-018 (routing), FR-019 to FR-021 (isolation), FR-033 to FR-035 (email), FR-039 (event sync). All are explained by being invisible by design. The Stage 1 edit for screen 06 was applied after your decision (section 11).

### Regenerated UI files (2026-12-26)

The UI spec was regenerated with the updated ui-design-to-code plugin (design-system v2, manifest v2, types v2). The scope list does not change: every added state and field serves an in-scope requirement (FR-005, FR-008 to FR-014, FR-016 to FR-018, FR-025, FR-027 to FR-032, FR-036 to FR-042). New items for the backend steps are logged as ISS-039 to ISS-043 (brand and support config, where setup problems appear, idempotent submits, UI cuts awaiting your decision, password for social-only accounts).

## 7. Quality attributes at MVP level

| NFR                                           | At MVP                                                                       |
| --------------------------------------------- | ---------------------------------------------------------------------------- |
| NFR-001, 002, 003, 005, 006, 007, 013, 014    | Apply in full                                                                |
| NFR-004 (rate limiting)                       | Applies; numeric values set in Step 03b                                      |
| NFR-008, 009 (observability, privacy of logs) | Apply at a basic level: stable codes, no secrets in logs                     |
| NFR-010 (compatibility)                       | Applies; support matrix set in Step 03b                                      |
| NFR-011 (English only)                        | Applies                                                                      |
| NFR-012 (performance of the access check)     | Deferred as a number; Step 04 adds a benchmark instead of a target (ISS-026) |

## 8. Extension points (design for, do not build)

| #   | Extension point                                                                                                 | Future feature it serves                 | Cost today            |
| --- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | --------------------- |
| 1   | The generator builds a plan of what to create first, then creates it, and modules are entries in a registry     | Optional modules, preview (FR-007)       | Almost none           |
| 2   | The access check takes "who is acting and for which organization" rather than assuming a signed-in browser user | API keys, AI-agent auth (FR-044, FR-047) | Almost none           |
| 3   | Sensitive actions (role change, removal, invitation, billing change) pass through one place                     | Audit logs (FR-045)                      | A thin function       |
| 4   | Social providers and plan values are read from the config file                                                  | More providers, more plans               | None, already decided |
| 5   | The config file has a version and gets defaults for new keys                                                    | Template upgrades (ISS-025)              | A version field       |

## 9. Rules for later steps

- Steps 03 to 08 cover only the 40 in-scope requirements. Deferred items affect design only through the five extension points above.
- No table, endpoint or screen is designed for a deferred requirement.
- The generator's module question in the MVP lists only modules that exist, which is social login.

## 10. Scope change control

Any change to this list needs your approval and a revise-and-recheck of every document that cites the changed requirements (use the traceability matrix in `02-requirements-specification.md`). Moving an item into scope reopens Steps 03 to 06 for it; moving one out needs the Stage 1 frontend files revised.

## 11. Changes applied to earlier documents

Your decisions changed approved documents. Each change was recorded in that document's changelog. The first five rows are from 2026-12-12; the 2026-12-13 changes follow the table.

| Document                                  | Change                                                                                                                                                                                |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `screens-manifest.json`                   | Screen 06: removed entities InvoiceRow and PaymentMethodSummary; layout and components text updated (the Table component is gone)                                                     |
| `types.ts`                                | Removed InvoiceRow, PaymentMethodSummary and the `invoices` and `paymentMethod` props of BillingScreenProps                                                                           |
| `design-system.md`                        | Removed the Invoices row from the component map                                                                                                                                       |
| `01-project-analysis.md` (v0.2)           | Section 16: the two screen-06 entities removed. Sections 4 to 6 still mention invoices as inferred; this document governs                                                             |
| `02-requirements-specification.md` (v0.2) | Four capabilities removed from the role table (v0.3 later removed a fifth). Its priority column is superseded by this document, and its FR-041 and DC-10 (invoices) are deferred here |

**Changes of 2026-12-13 (premise change and issue decisions):** `docs/project-doc.md`, `CLAUDE.md` and `brief.md` now describe a project generator; `01-project-analysis.md` is v0.3; `02-requirements-specification.md` is v0.3 (51 requirements: Must Have 34, Should Have 9, Could Have 7, Won't Have 1); the Step 03 documents move to v0.2. All are awaiting your confirmation.

Re-check after the Stage 1 edit: all 7 screens still link to existing routes, every manifest entity matches `types.ts`, no banned field appears in `types.ts`, and no reference to the removed entities remains in either file.

## Validation

- Every Must Have is in scope (34 of 34).
- Every exclusion has a reason and a trigger.
- No requirement appears in two lists: 40 in scope plus 10 deferred plus 1 superseded (FR-006) equals the 51 requirements.
- ISS-027, ISS-028 and ISS-035 are resolved. No open point remains from this step.
- Not checked: Better Auth support for sessions, password change and social providers as plain configuration (ISS-021, Step 03b).
