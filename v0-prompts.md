# v0 prompts

Status: Draft v2 (Stage 4 of the UI pipeline), regenerated 2026-12-26 from `design-system.md` v2, `screens-manifest.json` v2 and `types.ts` v2. Awaiting Gate A, then Gate B.

These cannot be run yet. Each prompt needs the approved Stitch export of its screen (Stage 3, Gate B). Until then, nothing here is final: if Gate A or Gate B changes a screen, I regenerate its prompt.

Everything in a code block is meant to be pasted into v0 as is.

## Order

1. Prompt 4A (foundation), once. Attach: `design-system.md`, `types.ts`, `anchor.png`, the anchor's HTML.
2. Check that the shell renders and the tokens are applied before going on.
3. Prompt 4B for each screen, in this order: `04-members`, `01-auth`, `02-verify-email`, `03-create-organization`, `05-accept-invite`, `06-billing`, `07-account-security`. Attach for each: `screens/<id>.png` and `screens/<id>.html`.
4. Then Stage 5: run the checks in the last section and report to me.

## If v0 over-builds

Do not accept it and patch around it. Paste this corrective prompt:

```text
Remove all data fetching, state and logic. Keep only presentational components typed from types/index.ts, fed by mocks. No fetch, no server actions, no auth, no timers, no localStorage, no raw hex colors.
```

---

## Prompt 4A: Foundation (once)

Attach: `design-system.md`, `types.ts`, `anchor.png`, the anchor's HTML.

```text
You are building the UI layer only of a Next.js (App Router) + TypeScript + Tailwind + Shadcn/UI app.

Context: Next.js SaaS template: the base screens every app made from the template starts with (sign in, organizations, members, billing, account). Interface language: English (en). Direction: LTR. Primary viewport: desktop 1280 x 800 first, with a 390 x 844 mobile layout.

Do these things and nothing else:
1. Apply the tokens from design-system.md: put the :root and .dark variable blocks in app/globals.css, configure Inter with next/font (the monospace font is the system stack from the @theme block, not a download), and set the document direction to LTR. Use logical Tailwind properties (ms-, me-, ps-, pe-, start-, end-, text-start), never left/right ones.
2. Place types.ts at types/index.ts unchanged.
3. Build the shared app shell from the anchor image and HTML (wordmark from BrandInfo, organization switcher, navigation grouped under 'Organization' and 'You', user menu with Sign out, page container, mobile sheet) as components/shell/*. Also build the shared global states: components/shell/loading.tsx (Skeleton), empty.tsx, error.tsx (Alert with title, message, mono error code, an optional action and an optional 'Contact support' link when supportEmail is set) and no-access.tsx. Match the anchor visually as closely as possible.
4. Create the folder convention for every screen to follow:
   - components/<screen-id>/<entity>.tsx  (one component per view_dto entity, props typed from types/index.ts)
   - components/<screen-id>/<screen-id>-screen.tsx  (composes the entities; accepts `data` and `state`)
   - mocks/<screen-id>.ts  (typed mock data)
   - app/<route>/page.tsx  (imports the mock and renders the screen)
5. Build the shared interaction feedback from design-system.md section 9 as small presentational pieces the screens reuse: a pending button (spinner replaces the leading icon, label switches to the progressive form, width fixed), an inline success message (check icon plus text, aria-live polite), and a confirmation dialog built on AlertDialog (title names the object, destructive button repeats the verb, focus starts on Cancel). Honor prefers-reduced-motion.

Hard constraints: no backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic. Use only semantic Tailwind color classes (bg-background, text-foreground, border-border, and so on), never raw hex. Only Shadcn components listed in design-system.md section 7. Role ids, plan ids and provider ids are strings from configuration and are never hard-coded in components.

Output only the files listed above, and a one-paragraph summary of what you created.
```


---

## Prompt 4B-1: 04-members · Members, roles and invites

Attach: `screens/04-members.png`, `screens/04-members.html` (and `anchor.png` is the same image as `screens/04-members.png`).

Note for you: This is the anchor screen. Build it right after the foundation prompt, and check that the shell renders before going on. The Invite dialog, the confirmation dialogs and the switcher dropdown are Shadcn primitives that manage their own open state; the dialog states (`invite_dialog_open`, `invite_seat_limit`, `confirm_*`) render the dialog open in the fixtures.

```text
Build screen 04-members ("Members, roles and invites", route /settings/members) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the screen spec: App shell: sidebar with the product name and organization switcher at the top, nav grouped under two headings (Organization: Members, Billing; You: Account) and the user menu at the bottom; sheet on mobile. Content: page title with Invite button, members table, then a pending-invites table with its own empty sentence (members are never empty because the viewer is one). Invite opens a dialog; removals, leaving, revoking an invitation and changing your own role use a confirmation dialog. The viewer's own row offers 'Leave organization' instead of Remove. Remove, leave and the role select are disabled with a one-line reason for the last owner; roles without the capability see no Invite button, a plain-text role instead of the select, and no remove action. The Forbidden alert's 'Switch organization' opens the switcher (with no organizations it offers Create).

Data contract (view_dto, already defined in types/index.ts):
[
  {
    "name": "AppShellData",
    "fields": [
      {
        "name": "user",
        "type": "ShellUser"
      },
      {
        "name": "organizations",
        "type": "OrganizationSwitcherItem[]"
      },
      {
        "name": "activeOrganizationId",
        "type": "string"
      },
      {
        "name": "brand",
        "type": "BrandInfo"
      }
    ],
    "actions": [
      "onSwitchOrganization",
      "onCreateOrganization",
      "onSignOut"
    ]
  },
  {
    "name": "ShellUser",
    "fields": [
      {
        "name": "id",
        "type": "string"
      },
      {
        "name": "name",
        "type": "string"
      },
      {
        "name": "email",
        "type": "string"
      },
      {
        "name": "imageUrl",
        "type": "string | null"
      }
    ],
    "actions": []
  },
  {
    "name": "OrganizationSwitcherItem",
    "fields": [
      {
        "name": "id",
        "type": "string"
      },
      {
        "name": "name",
        "type": "string"
      },
      {
        "name": "slug",
        "type": "string"
      },
      {
        "name": "logoUrl",
        "type": "string | null"
      },
      {
        "name": "roleLabel",
        "type": "string"
      },
      {
        "name": "isActive",
        "type": "boolean"
      }
    ],
    "actions": []
  },
  {
    "name": "MemberRow",
    "fields": [
      {
        "name": "id",
        "type": "string"
      },
      {
        "name": "userId",
        "type": "string"
      },
      {
        "name": "name",
        "type": "string"
      },
      {
        "name": "email",
        "type": "string"
      },
      {
        "name": "imageUrl",
        "type": "string | null"
      },
      {
        "name": "roleId",
        "type": "RoleId"
      },
      {
        "name": "roleLabel",
        "type": "string"
      },
      {
        "name": "joinedAt",
        "type": "IsoDateString"
      },
      {
        "name": "isCurrentUser",
        "type": "boolean"
      },
      {
        "name": "isLastOwner",
        "type": "boolean"
      }
    ],
    "actions": [
      "onChangeMemberRole",
      "onRemoveMember",
      "onLeaveOrganization"
    ]
  },
  {
    "name": "PendingInvite",
    "fields": [
      {
        "name": "id",
        "type": "string"
      },
      {
        "name": "email",
        "type": "string"
      },
      {
        "name": "roleId",
        "type": "RoleId"
      },
      {
        "name": "roleLabel",
        "type": "string"
      },
      {
        "name": "invitedByName",
        "type": "string"
      },
      {
        "name": "expiresAt",
        "type": "IsoDateString"
      }
    ],
    "actions": [
      "onRevokeInvite",
      "onResendInvite"
    ]
  },
  {
    "name": "RoleOption",
    "fields": [
      {
        "name": "id",
        "type": "RoleId"
      },
      {
        "name": "label",
        "type": "string"
      },
      {
        "name": "description",
        "type": "string"
      }
    ],
    "actions": []
  },
  {
    "name": "InviteForm",
    "fields": [
      {
        "name": "email",
        "type": "string"
      },
      {
        "name": "roleId",
        "type": "RoleId"
      }
    ],
    "actions": [
      "onInviteMember"
    ]
  },
  {
    "name": "MembersPermissions",
    "fields": [
      {
        "name": "canInvite",
        "type": "boolean"
      },
      {
        "name": "canChangeRoles",
        "type": "boolean"
      },
      {
        "name": "canRemoveMembers",
        "type": "boolean"
      }
    ],
    "actions": []
  },
  {
    "name": "ScreenError",
    "fields": [
      {
        "name": "code",
        "type": "string"
      },
      {
        "name": "message",
        "type": "string"
      }
    ],
    "actions": [
      "onRetry"
    ]
  },
  {
    "name": "FormFieldError",
    "fields": [
      {
        "name": "field",
        "type": "string"
      },
      {
        "name": "message",
        "type": "string"
      }
    ],
    "actions": []
  },
  {
    "name": "BrandInfo",
    "fields": [
      {
        "name": "productName",
        "type": "string"
      },
      {
        "name": "supportEmail",
        "type": "string | null"
      }
    ],
    "actions": []
  }
]

Build:
1. One component per entity in view_dto, in components/04-members/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op).
2. components/04-members/04-members-screen.tsx composing them. It accepts `{ data, state }` where state is one of: default, loading, empty, error, forbidden, invite_dialog_open, confirm_remove_member, confirm_revoke_invite, confirm_leave_organization, confirm_change_own_role, invite_seat_limit. Render a proper Skeleton for `loading`, the shared empty component for `empty` where that state exists, and the shared error component for `error`. Every other state is rendered as the PNG or the screen spec shows it; dialog states render the dialog open.
3. mocks/04-members.ts exporting realistic mock data typed against types/index.ts: one fixture for `default`, and a fixture for each other state in the list. Write the copy in English, with believable names, dates and lengths (include one long title and one short title to expose truncation problems). No lorem ipsum.
4. app/settings/members/page.tsx that imports the default mock and renders the screen. Navigation targets from navigates_to are plain links, nothing more:
   - Switch organization in switcher -> /settings/members
   - Create organization in switcher -> /create-organization
   - Nav: Billing -> /settings/billing
   - Nav: Account -> /settings/account
   - Sign out -> /sign-in
   - No active organization (deep link, or removed from the organization) -> /create-organization
   - Signed out or session expired -> /sign-in
   - Leave organization succeeds -> /create-organization
   - Seat limit reached, an owner opens billing from the invite dialog -> /settings/billing

Forbidden fields (anti_fields): foreignOrganizationData, passwordHash, sessionToken, inviteToken. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Components must be reusable with real data later without modification.

Output only the files above.
```


---

## Prompt 4B-2: 01-auth · Sign in, sign up and password reset

Attach: `screens/01-auth.png`, `screens/01-auth.html`.

Note for you: One component handles all four modes through the `mode` prop. Hide the social buttons and the separator when `socialProviders` is empty.

```text
Build screen 01-auth ("Sign in, sign up and password reset", route /sign-in) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the screen spec: Centered single-column card, max width 28rem, on a plain background, with the product name (BrandInfo) above the card. Title, form, a show-password toggle on password fields (no confirm-password field), then social provider buttons below a separator and a text link to switch mode. The social buttons and the separator are not rendered when socialProviders is empty. The same screen renders /sign-up, /forgot-password and /reset-password as modes. Forgot-password shows the same confirmation for every address, and sign-up with an address that already has an account behaves exactly like a new sign-up. Notices shown above the form: password_updated, session_expired, rate_limited.

Data contract (view_dto, already defined in types/index.ts):
[
  {
    "name": "SocialProviderButton",
    "fields": [
      {
        "name": "providerId",
        "type": "ProviderId"
      },
      {
        "name": "label",
        "type": "string"
      }
    ],
    "actions": [
      "onSocialSignIn"
    ]
  },
  {
    "name": "SignInForm",
    "fields": [
      {
        "name": "email",
        "type": "string"
      },
      {
        "name": "password",
        "type": "string"
      }
    ],
    "actions": [
      "onSignIn",
      "onChangeMode"
    ]
  },
  {
    "name": "SignUpForm",
    "fields": [
      {
        "name": "name",
        "type": "string"
      },
      {
        "name": "email",
        "type": "string"
      },
      {
        "name": "password",
        "type": "string"
      }
    ],
    "actions": [
      "onSignUp",
      "onChangeMode"
    ]
  },
  {
    "name": "ForgotPasswordForm",
    "fields": [
      {
        "name": "email",
        "type": "string"
      }
    ],
    "actions": [
      "onForgotPassword",
      "onChangeMode"
    ]
  },
  {
    "name": "ResetPasswordForm",
    "fields": [
      {
        "name": "password",
        "type": "string"
      }
    ],
    "actions": [
      "onResetPassword"
    ]
  },
  {
    "name": "ScreenError",
    "fields": [
      {
        "name": "code",
        "type": "string"
      },
      {
        "name": "message",
        "type": "string"
      }
    ],
    "actions": []
  },
  {
    "name": "FormFieldError",
    "fields": [
      {
        "name": "field",
        "type": "string"
      },
      {
        "name": "message",
        "type": "string"
      }
    ],
    "actions": []
  },
  {
    "name": "BrandInfo",
    "fields": [
      {
        "name": "productName",
        "type": "string"
      },
      {
        "name": "supportEmail",
        "type": "string | null"
      }
    ],
    "actions": []
  }
]

Build:
1. One component per entity in view_dto, in components/01-auth/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op).
2. components/01-auth/01-auth-screen.tsx composing them. It accepts `{ data, state }` where state is one of: default, loading, error, reset_link_sent, reset_link_invalid, password_updated, session_expired, rate_limited. Render a proper Skeleton for `loading`, the shared empty component for `empty` where that state exists, and the shared error component for `error`. Every other state is rendered as the PNG or the screen spec shows it; dialog states render the dialog open.
3. mocks/01-auth.ts exporting realistic mock data typed against types/index.ts: one fixture for `default`, and a fixture for each other state in the list. Write the copy in English, with believable names, dates and lengths (include one long title and one short title to expose truncation problems). No lorem ipsum.
4. app/sign-in/page.tsx that imports the default mock and renders the screen. Navigation targets from navigates_to are plain links, nothing more:
   - Sign in succeeds, email not verified -> /verify-email
   - Sign up succeeds -> /verify-email
   - Sign in succeeds, verified, no active organization -> /create-organization
   - Sign in succeeds, verified, active organization (the default home route from the config file) -> /settings/members
   - Reset password succeeds (shows the password_updated notice) -> /sign-in
   - Sign in or sign up succeeds while following an invitation link -> /accept-invite/[invitationId]

Forbidden fields (anti_fields): emailRegistered, passwordHash, resetToken. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Components must be reusable with real data later without modification.

Output only the files above.
```


---

## Prompt 4B-3: 02-verify-email · Verify your email

Attach: `screens/02-verify-email.png`, `screens/02-verify-email.html`.

```text
Build screen 02-verify-email ("Verify your email", route /verify-email) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the screen spec: Centered single-column card, max width 28rem, with the product name (BrandInfo) above it. Mail icon, the address that was emailed, resend button with cooldown, and a 'use a different account' text action. The screen re-checks the verification status when the tab regains focus, so verifying in another tab moves this one forward. A send failure never blocks the user: resend_failed shows the error code and the resend button stays available. For a signed-out visitor with an expired link the only action is 'Sign in to get a new link'.

Data contract (view_dto, already defined in types/index.ts):
[
  {
    "name": "EmailVerificationStatus",
    "fields": [
      {
        "name": "email",
        "type": "string"
      },
      {
        "name": "resendCooldownSeconds",
        "type": "number"
      }
    ],
    "actions": [
      "onResend",
      "onSignOut"
    ]
  },
  {
    "name": "ScreenError",
    "fields": [
      {
        "name": "code",
        "type": "string"
      },
      {
        "name": "message",
        "type": "string"
      }
    ],
    "actions": []
  },
  {
    "name": "BrandInfo",
    "fields": [
      {
        "name": "productName",
        "type": "string"
      },
      {
        "name": "supportEmail",
        "type": "string | null"
      }
    ],
    "actions": []
  }
]

Build:
1. One component per entity in view_dto, in components/02-verify-email/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op).
2. components/02-verify-email/02-verify-email-screen.tsx composing them. It accepts `{ data, state }` where state is one of: default, loading, error, verified, link_expired, resent, resend_failed, link_expired_signed_out. Render a proper Skeleton for `loading`, the shared empty component for `empty` where that state exists, and the shared error component for `error`. Every other state is rendered as the PNG or the screen spec shows it; dialog states render the dialog open.
3. mocks/02-verify-email.ts exporting realistic mock data typed against types/index.ts: one fixture for `default`, and a fixture for each other state in the list. Write the copy in English, with believable names, dates and lengths (include one long title and one short title to expose truncation problems). No lorem ipsum.
4. app/verify-email/page.tsx that imports the default mock and renders the screen. Navigation targets from navigates_to are plain links, nothing more:
   - Email verified (continues automatically after 2 seconds; a Continue button is the fallback) -> /create-organization
   - Email verified while following an invitation link -> /accept-invite/[invitationId]
   - Link expired and the visitor is signed out: sign in to get a new link -> /sign-in
   - Use a different account (sign out) -> /sign-in

Forbidden fields (anti_fields): verificationToken, organizationData. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Components must be reusable with real data later without modification.

Output only the files above.
```


---

## Prompt 4B-4: 03-create-organization · Create or select an organization

Attach: `screens/03-create-organization.png`, `screens/03-create-organization.html`.

```text
Build screen 03-create-organization ("Create or select an organization", route /create-organization) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the screen spec: Centered column, max width 28rem, with the product name (BrandInfo) above it. A one-line reason when reached by redirect ('Choose an organization to continue'). Top: signed-in user line with sign-out. If the user has organizations, a selectable list above a separator; below, a create form (name, slug). With no organizations, only the create form with an empty-state sentence. A Cancel link appears only when the user already has an active organization. The screen is reached automatically only with zero organizations or several and no remembered one; with exactly one it is skipped by the routing table.

Data contract (view_dto, already defined in types/index.ts):
[
  {
    "name": "OrganizationOption",
    "fields": [
      {
        "name": "id",
        "type": "string"
      },
      {
        "name": "name",
        "type": "string"
      },
      {
        "name": "slug",
        "type": "string"
      },
      {
        "name": "logoUrl",
        "type": "string | null"
      },
      {
        "name": "roleLabel",
        "type": "string"
      },
      {
        "name": "memberCount",
        "type": "number"
      }
    ],
    "actions": [
      "onSelectOrganization"
    ]
  },
  {
    "name": "CreateOrganizationForm",
    "fields": [
      {
        "name": "name",
        "type": "string"
      },
      {
        "name": "slug",
        "type": "string"
      }
    ],
    "actions": [
      "onCreateOrganization"
    ]
  },
  {
    "name": "ShellUser",
    "fields": [
      {
        "name": "id",
        "type": "string"
      },
      {
        "name": "name",
        "type": "string"
      },
      {
        "name": "email",
        "type": "string"
      },
      {
        "name": "imageUrl",
        "type": "string | null"
      }
    ],
    "actions": [
      "onSignOut"
    ]
  },
  {
    "name": "ScreenError",
    "fields": [
      {
        "name": "code",
        "type": "string"
      },
      {
        "name": "message",
        "type": "string"
      }
    ],
    "actions": [
      "onRetry"
    ]
  },
  {
    "name": "FormFieldError",
    "fields": [
      {
        "name": "field",
        "type": "string"
      },
      {
        "name": "message",
        "type": "string"
      }
    ],
    "actions": []
  },
  {
    "name": "BrandInfo",
    "fields": [
      {
        "name": "productName",
        "type": "string"
      },
      {
        "name": "supportEmail",
        "type": "string | null"
      }
    ],
    "actions": []
  }
]

Build:
1. One component per entity in view_dto, in components/03-create-organization/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op).
2. components/03-create-organization/03-create-organization-screen.tsx composing them. It accepts `{ data, state }` where state is one of: default, empty, loading, error, creating, slug_taken, selecting. Render a proper Skeleton for `loading`, the shared empty component for `empty` where that state exists, and the shared error component for `error`. Every other state is rendered as the PNG or the screen spec shows it; dialog states render the dialog open.
3. mocks/03-create-organization.ts exporting realistic mock data typed against types/index.ts: one fixture for `default`, and a fixture for each other state in the list. Write the copy in English, with believable names, dates and lengths (include one long title and one short title to expose truncation problems). No lorem ipsum.
4. app/create-organization/page.tsx that imports the default mock and renders the screen. Navigation targets from navigates_to are plain links, nothing more:
   - Select an organization -> /settings/members
   - Create organization succeeds -> /settings/members
   - Sign out -> /sign-in
   - Cancel (shown only when the user already has an active organization, for example when arriving from the switcher) -> /settings/members

Forbidden fields (anti_fields): unjoinedOrganizationList, foreignMemberCount. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Components must be reusable with real data later without modification.

Output only the files above.
```


---

## Prompt 4B-5: 05-accept-invite · Accept an invitation

Attach: `screens/05-accept-invite.png`, `screens/05-accept-invite.html`.

Note for you: `invitation` is null in `wrong_account`, `invite_invalid` and `invite_expired`: the component must render nothing about the organization then. The invited address only ever appears masked, through `invitedAddress`.

```text
Build screen 05-accept-invite ("Accept an invitation", route /accept-invite/[invitationId]) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the screen spec: Centered single-column card, max width 28rem, with the product name (BrandInfo) above it. Organization logo and name, inviter line, role badge, expiry, Accept and Decline buttons (Decline needs no confirmation because the invitee can be invited again). What a visitor may see depends on what is confirmed: needs_sign_in shows the organization name and the masked invited address with Sign in and Create account; wrong_account shows only the masked invited address, no organization details, and Sign out; invalid and expired invitations show nothing about the organization. org_full says the organization has no free seat and to ask an owner.

Data contract (view_dto, already defined in types/index.ts):
[
  {
    "name": "InvitationPreview",
    "fields": [
      {
        "name": "id",
        "type": "string"
      },
      {
        "name": "organizationName",
        "type": "string"
      },
      {
        "name": "organizationLogoUrl",
        "type": "string | null"
      },
      {
        "name": "inviterName",
        "type": "string"
      },
      {
        "name": "roleLabel",
        "type": "string"
      },
      {
        "name": "expiresAt",
        "type": "IsoDateString"
      }
    ],
    "actions": [
      "onAccept",
      "onDecline",
      "onSignInToAccept",
      "onCreateAccountToAccept",
      "onSignOut"
    ]
  },
  {
    "name": "InvitedAddressHint",
    "fields": [
      {
        "name": "inviteeEmailMasked",
        "type": "string"
      }
    ],
    "actions": []
  },
  {
    "name": "ScreenError",
    "fields": [
      {
        "name": "code",
        "type": "string"
      },
      {
        "name": "message",
        "type": "string"
      }
    ],
    "actions": []
  },
  {
    "name": "BrandInfo",
    "fields": [
      {
        "name": "productName",
        "type": "string"
      },
      {
        "name": "supportEmail",
        "type": "string | null"
      }
    ],
    "actions": []
  }
]

Build:
1. One component per entity in view_dto, in components/05-accept-invite/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op).
2. components/05-accept-invite/05-accept-invite-screen.tsx composing them. It accepts `{ data, state }` where state is one of: default, loading, error, accepting, invite_expired, invite_invalid, wrong_account, needs_sign_in, needs_verification, org_full. Render a proper Skeleton for `loading`, the shared empty component for `empty` where that state exists, and the shared error component for `error`. Every other state is rendered as the PNG or the screen spec shows it; dialog states render the dialog open.
3. mocks/05-accept-invite.ts exporting realistic mock data typed against types/index.ts: one fixture for `default`, and a fixture for each other state in the list. Write the copy in English, with believable names, dates and lengths (include one long title and one short title to expose truncation problems). No lorem ipsum.
4. app/accept-invite/[invitationId]/page.tsx that imports the default mock and renders the screen. Navigation targets from navigates_to are plain links, nothing more:
   - Accept invitation succeeds -> /settings/members
   - Decline invitation, user already belongs to an organization -> /settings/members
   - Decline invitation, user has no organization -> /create-organization
   - Sign in to accept, or use the invited account (returns here after signing in) -> /sign-in
   - Create an account to accept (sign-up mode, returns here after verifying) -> /sign-in
   - Email not verified -> /verify-email

Forbidden fields (anti_fields): inviteToken, foreignOrganizationData. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Components must be reusable with real data later without modification.

Output only the files above.
```


---

## Prompt 4B-6: 06-billing · Organization billing

Attach: `screens/06-billing.png`, `screens/06-billing.html`.

Note for you: Plans come from props, one to N cards. Never hard-code 'Free' or 'Pro' in the component; the fixtures use them as example data only.

```text
Build screen 06-billing ("Organization billing", route /settings/billing) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the screen spec: App shell as in 04-members. Content: current plan summary card with seat usage Progress (text '7 of 10 seats' beside the bar); plan comparison card grid (from config, one to N cards, long names truncate); a 'Manage billing' button that opens the Stripe portal, where payment details and invoices are handled. Free is the default plan, so there is no empty state. After returning from Stripe the screen shows confirming_payment until the provider has confirmed the new state; a canceled checkout shows checkout_canceled; a scheduled cancellation shows cancel_scheduled with a Resume action; a viewer without billing.manage sees read_only (plan and usage, no buttons) and any non-active provider status shows an Alert with its plain meaning.

Data contract (view_dto, already defined in types/index.ts):
[
  {
    "name": "AppShellData",
    "fields": [
      {
        "name": "user",
        "type": "ShellUser"
      },
      {
        "name": "organizations",
        "type": "OrganizationSwitcherItem[]"
      },
      {
        "name": "activeOrganizationId",
        "type": "string"
      },
      {
        "name": "brand",
        "type": "BrandInfo"
      }
    ],
    "actions": [
      "onSwitchOrganization",
      "onCreateOrganization",
      "onSignOut"
    ]
  },
  {
    "name": "BillingPlan",
    "fields": [
      {
        "name": "id",
        "type": "PlanId"
      },
      {
        "name": "name",
        "type": "string"
      },
      {
        "name": "priceMonthlyCents",
        "type": "number | null"
      },
      {
        "name": "currency",
        "type": "string"
      },
      {
        "name": "seatLimit",
        "type": "number | null"
      },
      {
        "name": "features",
        "type": "string[]"
      },
      {
        "name": "isCurrent",
        "type": "boolean"
      }
    ],
    "actions": [
      "onUpgradePlan"
    ]
  },
  {
    "name": "SubscriptionSummary",
    "fields": [
      {
        "name": "planId",
        "type": "PlanId"
      },
      {
        "name": "planName",
        "type": "string"
      },
      {
        "name": "status",
        "type": "SubscriptionStatus"
      },
      {
        "name": "seatsUsed",
        "type": "number"
      },
      {
        "name": "seatsIncluded",
        "type": "number | null"
      },
      {
        "name": "renewsAt",
        "type": "IsoDateString | null"
      },
      {
        "name": "cancelAtPeriodEnd",
        "type": "boolean"
      }
    ],
    "actions": [
      "onOpenBillingPortal",
      "onResumeSubscription"
    ]
  },
  {
    "name": "BillingPermissions",
    "fields": [
      {
        "name": "canManageBilling",
        "type": "boolean"
      }
    ],
    "actions": []
  },
  {
    "name": "ScreenError",
    "fields": [
      {
        "name": "code",
        "type": "string"
      },
      {
        "name": "message",
        "type": "string"
      }
    ],
    "actions": [
      "onRetry"
    ]
  },
  {
    "name": "BrandInfo",
    "fields": [
      {
        "name": "productName",
        "type": "string"
      },
      {
        "name": "supportEmail",
        "type": "string | null"
      }
    ],
    "actions": []
  }
]

Build:
1. One component per entity in view_dto, in components/06-billing/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op).
2. components/06-billing/06-billing-screen.tsx composing them. It accepts `{ data, state }` where state is one of: default, loading, error, past_due, forbidden, redirecting, confirming_payment, checkout_canceled, cancel_scheduled, read_only. Render a proper Skeleton for `loading`, the shared empty component for `empty` where that state exists, and the shared error component for `error`. Every other state is rendered as the PNG or the screen spec shows it; dialog states render the dialog open.
3. mocks/06-billing.ts exporting realistic mock data typed against types/index.ts: one fixture for `default`, and a fixture for each other state in the list. Write the copy in English, with believable names, dates and lengths (include one long title and one short title to expose truncation problems). No lorem ipsum.
4. app/settings/billing/page.tsx that imports the default mock and renders the screen. Navigation targets from navigates_to are plain links, nothing more:
   - Nav: Members -> /settings/members
   - Nav: Account -> /settings/account
   - Create organization in switcher -> /create-organization
   - Sign out -> /sign-in
   - Switch organization in switcher -> /settings/billing
   - No active organization (deep link, or removed from the organization) -> /create-organization
   - Signed out or session expired -> /sign-in

Forbidden fields (anti_fields): cardNumber, cardCvc, stripeCustomerId, secretKey, foreignOrganizationData. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Components must be reusable with real data later without modification.

Output only the files above.
```


---

## Prompt 4B-7: 07-account-security · Account and security

Attach: `screens/07-account-security.png`, `screens/07-account-security.html`.

Note for you: Hide the Connected accounts card when `connectedAccounts` is empty. The reserved security-modules slot renders nothing in this phase.

```text
Build screen 07-account-security ("Account and security", route /settings/account) as UI only, using the shell and conventions from the foundation.

Visual target: the attached PNG is the exact design to reproduce. Use the attached HTML for structure and spacing. Match layout, hierarchy, spacing, typography and states. Do not redesign or add elements that are not in the PNG.

Layout notes from the screen spec: App shell as in 04-members. Content: stacked Card sections (Profile, Password, Connected accounts, Active sessions), each saving on its own and saying so. Password has a show-password toggle and no confirm field; when hasPassword is false the section says the account has no password yet and points to Forgot password on the sign-in page. Connected accounts is not rendered when no provider was chosen; disconnecting the only sign-in method is disabled with a one-line reason. Revoking a session, revoking all other sessions and disconnecting a provider use a confirmation dialog; the current session has no revoke action. A reserved slot after Password renders security modules such as 2FA only when installed.

Data contract (view_dto, already defined in types/index.ts):
[
  {
    "name": "AppShellData",
    "fields": [
      {
        "name": "user",
        "type": "ShellUser"
      },
      {
        "name": "organizations",
        "type": "OrganizationSwitcherItem[]"
      },
      {
        "name": "activeOrganizationId",
        "type": "string"
      },
      {
        "name": "brand",
        "type": "BrandInfo"
      }
    ],
    "actions": [
      "onSwitchOrganization",
      "onCreateOrganization",
      "onSignOut"
    ]
  },
  {
    "name": "AccountProfile",
    "fields": [
      {
        "name": "name",
        "type": "string"
      },
      {
        "name": "email",
        "type": "string"
      },
      {
        "name": "imageUrl",
        "type": "string | null"
      },
      {
        "name": "hasPassword",
        "type": "boolean"
      }
    ],
    "actions": []
  },
  {
    "name": "ProfileForm",
    "fields": [
      {
        "name": "name",
        "type": "string"
      }
    ],
    "actions": [
      "onUpdateProfile"
    ]
  },
  {
    "name": "ChangePasswordForm",
    "fields": [
      {
        "name": "currentPassword",
        "type": "string"
      },
      {
        "name": "newPassword",
        "type": "string"
      }
    ],
    "actions": [
      "onChangePassword"
    ]
  },
  {
    "name": "ConnectedAccount",
    "fields": [
      {
        "name": "providerId",
        "type": "ProviderId"
      },
      {
        "name": "label",
        "type": "string"
      },
      {
        "name": "connected",
        "type": "boolean"
      },
      {
        "name": "isOnlySignInMethod",
        "type": "boolean"
      }
    ],
    "actions": [
      "onConnectProvider",
      "onDisconnectProvider"
    ]
  },
  {
    "name": "SessionRow",
    "fields": [
      {
        "name": "id",
        "type": "string"
      },
      {
        "name": "deviceLabel",
        "type": "string"
      },
      {
        "name": "lastActiveAt",
        "type": "IsoDateString"
      },
      {
        "name": "isCurrent",
        "type": "boolean"
      }
    ],
    "actions": [
      "onRevokeSession",
      "onRevokeOtherSessions"
    ]
  },
  {
    "name": "ScreenError",
    "fields": [
      {
        "name": "code",
        "type": "string"
      },
      {
        "name": "message",
        "type": "string"
      }
    ],
    "actions": [
      "onRetry"
    ]
  },
  {
    "name": "FormFieldError",
    "fields": [
      {
        "name": "field",
        "type": "string"
      },
      {
        "name": "message",
        "type": "string"
      }
    ],
    "actions": []
  },
  {
    "name": "BrandInfo",
    "fields": [
      {
        "name": "productName",
        "type": "string"
      },
      {
        "name": "supportEmail",
        "type": "string | null"
      }
    ],
    "actions": []
  }
]

Build:
1. One component per entity in view_dto, in components/07-account-security/, each with a typed props interface imported from types/index.ts. Actions listed for an entity become optional callback props (default no-op).
2. components/07-account-security/07-account-security-screen.tsx composing them. It accepts `{ data, state }` where state is one of: default, loading, error, saving, saved, confirm_disconnect_provider, confirm_revoke_session, confirm_revoke_other_sessions. Render a proper Skeleton for `loading`, the shared empty component for `empty` where that state exists, and the shared error component for `error`. Every other state is rendered as the PNG or the screen spec shows it; dialog states render the dialog open.
3. mocks/07-account-security.ts exporting realistic mock data typed against types/index.ts: one fixture for `default`, and a fixture for each other state in the list. Write the copy in English, with believable names, dates and lengths (include one long title and one short title to expose truncation problems). No lorem ipsum.
4. app/settings/account/page.tsx that imports the default mock and renders the screen. Navigation targets from navigates_to are plain links, nothing more:
   - Nav: Members -> /settings/members
   - Nav: Billing -> /settings/billing
   - Create organization in switcher -> /create-organization
   - Sign out -> /sign-in
   - Switch organization in switcher (the page content does not reload) -> /settings/account
   - Signed out or session expired -> /sign-in

Forbidden fields (anti_fields): passwordHash, sessionToken, accessToken. They must not appear in types, props, mocks or UI.

Hard constraints: UI only. No backend, no database, no external API calls, no fetch, no server actions, no auth, no business logic, no state beyond a Shadcn primitive's own open/closed state. Semantic Tailwind color classes only. Components must be reusable with real data later without modification.

Output only the files above.
```


---

## Stage 5: checks to run on v0's output

Run these before any backend work and send me the results.

```bash
# No logic leaked in (expect no hits outside mocks/)
grep -rnE "fetch\(|axios|use server|process\.env|localStorage|drizzle|prisma|supabase|next-auth|setTimeout" components app --include="*.ts" --include="*.tsx"

# No raw colors (expect no hits)
grep -rnE "#[0-9a-fA-F]{3,8}\b|bg-\[|text-\[|border-\[" components app --include="*.ts" --include="*.tsx"

# Physical instead of logical properties (expect no hits)
grep -rnE "\b(ml|mr|pl|pr)-[0-9]|\btext-(left|right)\b|\b(left|right)-[0-9]" components app --include="*.tsx"

# Types compile and types/index.ts is unchanged from types.ts
diff types.ts types/index.ts && bunx tsc --noEmit

# Banned data (expect no hits)
grep -rnE "emailRegistered|passwordHash|resetToken|verificationToken|organizationData|unjoinedOrganizationList|foreignMemberCount|foreignOrganizationData|sessionToken|inviteToken|cardNumber|cardCvc|stripeCustomerId|secretKey|accessToken" components app types mocks

bun run lint && bun run build
```

Then, by eye: each screen against its Stitch PNG at 1280 and 390 wide; switch the mock fixture through every state (the lists are in the prompts above); dark mode; keyboard focus visible and dialogs trapping focus. Commit the UI layer on its own, before any backend work.
