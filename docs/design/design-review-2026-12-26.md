# Design review record (Stage 1b and 1c)

Date: 2026-12-26. Plugin: updated ui-design-to-code. Reviewer: an independent subagent that saw only `design-system.md` (draft v2), `screens-manifest.json`, `brief.md` and an extract of the project doc.
Lenses: none of the optional lens skills (refactoring-ui, web-typography, design-everyday-things, microinteractions, ux-heuristics, steve-jobs-design-review, hillclimb) are installed in this session, so every lens ran from the built-in checklists, and the hillclimb loop was run by hand (2 rounds).

## Verdict

"Not done" on the first draft. After the fixes below, the severity 3 and 4 findings are resolved or explicitly dropped.

## Applied (severity 3 and 4, plus cheap severity 2)

| Finding | What changed |
|---|---|
| Sign-up dead-ends when email or Stripe are not configured | Not a UI state: FR-005 stops the app until keys are set. Logged as ISS-040 (where the problems are listed). Added `resend_failed` on 02; social buttons and the connected-accounts card are hidden when no provider was chosen |
| Invite journey breaks for new users | Triggers added so sign in, sign up and email verification return to the invitation; 05 offers Sign in and Create an account |
| Reset password has no confirmation | Trigger and `password_updated` notice; `session_expired` and `rate_limited` notices on 01 |
| No-active-organization and signed-out redirects missing on 04, 06 and 07 | Triggers added; the Forbidden alert's 'Switch organization' opens the switcher; 03 shows a reason line and a Cancel link when the user already has an organization |
| Invite dialog failures undefined | `invite_seat_limit` state; already-member and similar errors use the field errors |
| Self-lockout on 04 | `isLastOwner`, `onLeaveOrganization`, states `confirm_leave_organization`, `confirm_change_own_role`, `confirm_revoke_invite`; read-only layout for roles without capabilities |
| Webhook lag, cancel and resume on 06 | States `confirming_payment`, `checkout_canceled`, `cancel_scheduled`, `read_only`; the undefined `empty` state removed (Free is the default plan) |
| Disconnecting the only sign-in method, no-password accounts, bulk revoke on 07 | `isOnlySignInMethod`, `hasPassword`, three confirmation states |
| 10-second error flip on submits invites duplicates | Section 9: submits stay pending with 'Still working...'; only reads flip to error. Logged as ISS-041 for idempotency |
| 05 shows organization details to an unconfirmed viewer | `InvitedAddressHint` (masked address); `wrong_account`, `invite_invalid` and `invite_expired` show nothing about the organization; decline goes to Members when the user already has an organization |
| 02 trunk test | Re-checks on tab focus, auto-continues after verification, signed-out expired link offers sign in |
| Missing brand and support path | `BrandInfo` (product name, optional support address) on every screen; ISS-039 |
| Design-system gaps | Link, Badge and Progress colors defined; plan-card primary rule; organization list row; Tabs alternative removed; JetBrains Mono replaced by the system mono stack; dark input border raised; dark popover lighter than cards; type scale and line heights aligned to the lens; section 9 Interaction feedback added |
| Confirm-password fields | Removed on reset and change password (show-password toggle instead) |

## Dropped or held for your decision (they would change approved backend scope)

| Proposal | Why not applied |
|---|---|
| Auto-generate the organization slug, drop `slug_taken` | Changes FR-016 and DR-B3. Recommended: ISS-042 |
| Merge pending invitations into the members table | Changes FR-028 presentation and the data contract; kept as is |
| Replace the sessions table with one button | FR-014 requires listing and revoking devices |
| Drop the name from sign-up | FR-008 requires it, and member lists need a display name |
| Drop `logoUrl` and `memberCount` | Both are cheap and the logo is part of DR-A6; kept |
| Show a single upgrade card when two plans or fewer | Plans come from the config; the grid handles 1 to N cards |
| Drop the decline confirmation | Applied (decline needs no dialog) |

## Hillclimb

Scorecard: the four UX rules, the lens checklists, the stage 1 self-check and the reviewer's severity 3 and 4 findings. Round 1 fixed three residual gaps (one primary action per form section on stacked screens, label and value emphasis, resume and mode-switch responses). Round 2 re-ran the automated self-check (routes, entities, fields, banned names, state unions) with no failures and found no further gain, so the loop stopped.
