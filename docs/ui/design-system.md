# Design system: Next.js SaaS template

Status: Draft v2 (regenerated 2026-12-26 with the updated ui-design-to-code plugin; awaiting the reviewer pass and Gate A). Previous version: v1, approved at Gate A on 2026-12-12. Source: `docs/project-doc.md`, `CLAUDE.md`, `docs/design/brief.md`.
Rule: colors, fonts and radii come only from these tokens. Never hard-code them in components. After Gate A this file is the single source of truth and overrules generic frontend or design skills on visuals.

## 1. Locale & platform

| Field | Value |
|---|---|
| locale | `en` (English) |
| direction | LTR only. Use logical Tailwind properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`) so RTL can be added later |
| primary viewport | Desktop, 1280 x 800 |
| secondary viewport | Mobile, 390 x 844 (every screen must work here) |
| breakpoints | Tailwind defaults: `sm` 640, `md` 768, `lg` 1024, `xl` 1280 |
| color modes | Light and dark. Follows the system setting, no in-app toggle in the template |
| platform | Responsive web (Next.js). Not a native iOS app, so only two Apple rules are taken: touch targets of at least 44px at the mobile viewport, and safe-area insets for fixed bars |
| expressiveness | `restrained`. There are no marketing or landing screens in the template, so there are no expressive zones |
| anchor screen | `04-members` defines the app shell (sidebar, organization switcher, page header, table style). Card-only screens (01, 02, 03, 05) reuse its tokens and the shell's top bar logic where relevant. The manifest keeps the screen ids unchanged; only the order of work in Stitch differs |

## 2. Aesthetic direction

| Keyword | What it means in the UI | Rules out |
|---|---|---|
| Neutral | Grayscale surfaces; the only hue is one blue accent | Gradients, multi-color decoration, brand-colored backgrounds |
| Precise | 4px spacing grid, aligned edges, consistent control heights (40px default) | Mixed radii, ad-hoc spacing, off-grid nudging |
| Quiet | Borders over shadows; motion only as feedback (150 to 200 ms); color only for state and the primary action | Illustrations, animated heroes, confetti, toasts for routine success |
| Legible | Body text at 16px (14px in dense tables), strong contrast, plain wording | Low-contrast gray-on-gray, text under 12px, jargon in error messages |

## 3. Color palette

Mapped to shadcn CSS variables. Contrast ratios are computed (WCAG relative luminance).

### Light

| Variable | Hex | Notes |
|---|---|---|
| `--background` | `#FFFFFF` | |
| `--foreground` | `#18181B` | 17.7:1 on background |
| `--card` | `#FFFFFF` | |
| `--card-foreground` | `#18181B` | 17.7:1 |
| `--popover` | `#FFFFFF` | |
| `--popover-foreground` | `#18181B` | |
| `--primary` | `#1D4ED8` | the single accent; 6.7:1 on background |
| `--primary-foreground` | `#FFFFFF` | 6.7:1 on primary |
| `--secondary` | `#F4F4F5` | |
| `--secondary-foreground` | `#18181B` | |
| `--accent` | `#EEF2FF` | hover and selected rows; foreground 15.8:1 |
| `--accent-foreground` | `#18181B` | |
| `--muted` | `#F4F4F5` | |
| `--muted-foreground` | `#52525B` | 7.7:1 on background, 7.0:1 on muted, 6.9:1 on accent |
| `--border` | `#D4D4D8` | decorative dividers only (1.5:1, never the only cue) |
| `--input` | `#71717A` | control borders, 4.8:1 against background (needs 3:1) |
| `--ring` | `#1D4ED8` | focus ring, 6.7:1 |
| `--destructive` | `#B91C1C` | 6.5:1 on background, 5.8:1 on accent |
| `--destructive-foreground` | `#FFFFFF` | |
| `--success` | `#15803D` | state only (extra token); 5.0:1 on background |
| `--warning` | `#B45309` | state only (extra token); 5.0:1 on background |

### Dark

Depth in dark mode comes from lighter surfaces, not shadows (section 5).

| Variable | Hex | Notes |
|---|---|---|
| `--background` | `#0B0B0E` | |
| `--foreground` | `#FAFAFA` | 18.8:1 on background |
| `--card` | `#131316` | |
| `--card-foreground` | `#FAFAFA` | 17.8:1 |
| `--popover` | `#1A1A1F` | lighter than card so menus and dialogs sit above it; foreground 16.6:1 |
| `--popover-foreground` | `#FAFAFA` | |
| `--primary` | `#7C9BFF` | 7.5:1 on background, 6.6:1 on popover |
| `--primary-foreground` | `#0B0B0E` | 7.5:1 on primary |
| `--secondary` | `#1F1F24` | |
| `--secondary-foreground` | `#FAFAFA` | |
| `--accent` | `#1B2240` | foreground 14.9:1 |
| `--accent-foreground` | `#FAFAFA` | |
| `--muted` | `#1F1F24` | |
| `--muted-foreground` | `#A1A1AA` | 7.7:1 on background, 7.2:1 on card, 6.1:1 on accent |
| `--border` | `#3F3F46` | decorative dividers only (1.9:1) |
| `--input` | `#85858F` | control borders, 5.4:1 on background, 5.1:1 on card (raised from `#71717A`, which was 3.8:1 on cards) |
| `--ring` | `#7C9BFF` | 7.5:1 |
| `--destructive` | `#F87171` | 7.1:1 on background, 6.7:1 on card |
| `--destructive-foreground` | `#0B0B0E` | |
| `--success` | `#4ADE80` | state only; 11.3:1 on background |
| `--warning` | `#FBBF24` | state only; 11.8:1 on background |

### Ramps and derived states

- Neutrals are the zinc ramp (50 to 900, nine steps); the surfaces above are drawn from it. Only the tokens above are used in components; the ramp exists so later additions pick from the same family.
- Derived states use the shadcn convention, never new hex values: primary hover = `primary/90`, primary pressed = `primary/80`; ghost and outline hover = `accent`; selected row = `accent`; disabled = 50% opacity and `cursor-not-allowed`.

Color rule: `--primary` appears only on the one primary action per view (or per form section on stacked-section screens such as 07) and on focus rings. Text links use `--foreground` with an underline (thicker on hover), never blue. The default `Badge` is neutral (`--secondary` background, `--foreground` text); the `Progress` fill is `--foreground` and turns `--warning` at 90% and above, always with the numbers in text beside it. State colors (`destructive`, `success`, `warning`) appear only on status text, badges and alerts, never as decoration. Status is never color alone: always an icon or text label too.

## 4. Typography

- Pairing: **Inter** (UI and body) + the system monospace stack (`ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`) for codes, IDs and error codes. Only Inter is downloaded; it covers English.
- Load Inter with `next/font/google`, `display: swap`. Numbers that are compared (seat counts, dates in tables) use tabular numerals (`tabular-nums`).
- Scale: 12, 14, 16, 20, 24 (ratio about 1.2). Two families, three weights (400, 500, 600).

| Role | Size / line height | Weight |
|---|---|---|
| Page title | 24 / 28 | 600 |
| Section title | 20 / 24 | 600 |
| Body | 16 / 24 | 400 |
| Dense (tables, lists, helper text) | 14 / 20 | 400, labels 500 |
| Caption | 12 / 16 | 400 |
| Mono (codes) | 13 / 20 | 500 |

- Labels are 14/500 in `--muted-foreground`; the values they describe are 16/400 in `--foreground`, so the value reads first.
- Max line width for prose (descriptions, errors, empty states): `65ch`.
- Forms: single column, max width `28rem` for auth and create-organization.

## 5. Shape, spacing & elevation

- Radius: `--radius: 0.5rem`. Scale: sm 4px (badges), md 6px (inputs, buttons), lg 8px (cards, dialogs), xl 12px (sheets on mobile). No other radii.
- Spacing scale (the only allowed steps): 4, 8, 12, 16, 24, 32, 48, 64. Page gutter 24px desktop, 16px mobile. Card padding 24px (16px mobile).
- Control height: 40px default, 32px dense (table row actions on desktop). At the mobile viewport every tappable control is at least 44px tall or has a 44px hit area.
- Elevation, four named steps:

| Step | Used by | Light | Dark |
|---|---|---|---|
| E0 canvas | page background | `--background` | `--background` |
| E1 surface | cards, table container, sidebar | `--card` with a 1px `--border`, no shadow | `--card` with a 1px `--border`, no shadow |
| E2 overlay | dropdowns, popovers, select lists | border plus shadow `0 8px 24px -8px rgb(0 0 0 / 0.18)` | `--popover` (lighter surface) plus border, no shadow |
| E3 modal | dialogs, alert dialogs, sheets | E2 plus a scrim `rgb(0 0 0 / 0.5)` | `--popover` plus border plus the same scrim |

- Separation between regions uses spacing and background shifts first, borders second.
- Motion: 150 ms ease-out for hover, focus and open or close of small overlays; 200 ms for dialogs and sheets. Respect `prefers-reduced-motion` (section 9).

## 6. UX rules

1. **Unsure means empty.** If tenant data cannot be confirmed as belonging to the user's active organization, the screen shows the "no access" state. It never shows partial, cached or placeholder rows.
2. **No silent actions.** Every action gets a visible response within 100 ms, and every failure shows an inline alert with a plain message, an error code in mono, and a next action (retry, go back, or sign in). A skeleton (a read) that lasts longer than 10 seconds becomes an error state; a slow submit stays pending (section 9). A screen is never blank.
3. **No active organization is a destination, not a loop.** The user always lands on the create/select-organization screen with explicit choices; no screen redirects another screen that redirects back.
4. **Secrets never render.** Keys, tokens, hashes and full card numbers are never displayed; only masked values (last 4) and plain status.

## 7. Shadcn component mapping

For each row: the signifier (how the user knows it is operable) and the constraint (what stops a wrong action) are in the last column.

| App feature | Primitive | Signifier and constraint |
|---|---|---|
| Sign-in, sign-up, reset forms | `Card`, `Form`, `Input`, `Button`, `Separator` | Labeled fields; the one primary button is filled; submit disabled while pending |
| Social login buttons | `Button` (variant `outline`) with provider icon | Provider name in the label; all disabled while one is pending |
| Verification status, errors, no-access | `Alert` | Icon plus title plus next action |
| Organization switcher | `DropdownMenu` (desktop), `Sheet` (mobile) | Shows the current organization name with a chevron; current item marked with a check |
| App shell navigation | `Sidebar` (desktop), `Sheet` (mobile) | Current page marked with `accent` background and `aria-current` |
| Sign out | `DropdownMenu` item in the user menu | Same place on every shell screen |
| Members list | `Table` (desktop), stacked `Card` rows (mobile) | Row actions in a `DropdownMenu`; no action reachable only by hover |
| Role change | `Select` | Disabled with a one-line reason for the last owner and for rows the viewer may not change |
| Invite member | `Dialog` + `Form` | Primary button disabled until the email is valid |
| Confirm remove, leave, revoke, disconnect, change own role | `AlertDialog` | Names the object and the consequence; destructive button repeats the verb; focus starts on Cancel |
| Pending invites | `Table` with `Badge` | Status badge has text plus icon |
| Plan comparison | `Card` grid (one to N cards, set by the config), `Badge` for current plan | The current plan has no button; only the recommended upgrade card has the filled primary button, the others use outline |
| Organization list (select an organization) | `Card` rows, each with an outline `Button` "Open" | Whole row is clickable; role shown as plain text |
| Seat usage | `Progress` | Text "7 of 10 seats" beside the bar, never the bar alone |
| Account sections | Stacked `Card` sections | Each section saves on its own and says so |
| Sessions list | `Table` with `Badge` "This device" | The current session has no revoke action |
| Loading | `Skeleton` | Matches the final layout |
| Feedback after save | Inline text next to the button (`aria-live`) | See section 9; `Sonner` only for background failures |

## 8. Global states

- **Loading:** `Skeleton` blocks matching the final layout (same heights, same columns). No full-page spinners. Buttons show an inline spinner and are disabled while submitting.
- **Empty:** centered in the content area, 32px muted icon, 20px title, one sentence at 65ch max, at most one primary action. Example shape: "No pending invites. Invite someone to start collaborating."
- **Error:** `Alert` (destructive) at the top of the affected region: title, one-sentence plain message, error code in mono, and the one action that can help. That is `Retry` when trying again can work; for an expired or invalid link it is "Sign in" or "Request a new link" instead. When the config sets a support address, the alert adds "Contact support" with the code prefilled. The rest of the page stays usable where it is safe to.
- **No access (forbidden / unsure):** `Alert` (neutral, lock icon) in place of the data: "You don't have access to this organization's data." with actions "Switch organization" and "Sign out". No data is rendered behind it.

## 9. Interaction feedback

Defined once; screens reuse it and add only their special cases in `states`. Durations: 150 ms for hover, focus and small overlays; 200 ms for dialogs and sheets; 1500 ms for the new-row highlight. Reduced motion: when `prefers-reduced-motion` is set, all transitions and the highlight fade are removed and state changes are instant (the new-row highlight stays as a static `accent` background for 3 seconds).

| Moment | Response |
|---|---|
| Hover and focus | Hover changes background by the derived-state rule (section 3). Keyboard focus shows a 2px `--ring` outline with 2px offset, instantly. Pressed uses `primary/80`. No scaling or bouncing |
| Pending (submit, retry, resend, connect, upgrade) | The control is disabled, a 16px spinner replaces its leading icon, the label switches to the present participle ("Signing in…", "Sending…"), and the button width stays fixed. Related fields are disabled. A read (skeleton) that lasts 10 seconds becomes the error state (rule 2). A submit never becomes an error just because it is slow: after 10 seconds the label adds "Still working…" and the control stays pending until the request really fails or succeeds, so nobody submits twice |
| Routine success (profile saved, role changed, password changed, invitation re-sent, subscription resumed) | Inline confirmation next to the control: check icon plus "Saved" or a specific phrase, `aria-live="polite"`, visible 4 seconds, then removed. No toast |
| Success that changes the list (invitation sent, member removed, invitation revoked) | The list updates in place. A new row gets the highlight; a removed row is gone and the dialog that caused it closes. A one-line inline status above the list names what happened ("Invitation sent to dana@example.com") for 4 seconds |
| Success that changes the page (sign in, sign up, organization created, invitation accepted, email verified) | The next screen is the confirmation. It opens in its loading state, then shows the result. No extra confirmation message |
| Select or toggle change (role select, connect or disconnect provider) | The control is disabled with a spinner until the change is confirmed, then shows the routine-success response. On failure the previous value is restored and an inline error with a code appears under the control |
| Form validation | Password fields have a show-password toggle instead of a confirm field. Fields validate on blur after the first visit and on submit. On submit with errors, focus moves to the first invalid field and a one-line summary appears at the top of the form. Each message sits under its field, 14px, `--destructive` with an icon, in plain words that say how to fix it. Server field errors use the same style. Password rules are shown as helper text before typing. Messages clear when the field becomes valid |
| Form-level failure | `Alert` at the top of the form with title, plain message and error code in mono; the form stays filled in |
| Destructive confirmation | `AlertDialog` that names the object and the consequence ("Remove Dana Whitfield from Northwind Labs? She will lose access immediately."). Buttons: Cancel (default focus) and the verb ("Remove member"). Escape and outside click cancel. The pending state follows the pending rule inside the dialog |
| Long-running or external handoff (open billing portal, upgrade, social sign-in, accept invitation) | The button goes pending with a specific label ("Opening billing portal…", "Redirecting to Google…", "Joining Northwind Labs…"); the region shows an indeterminate `Progress` line when the page itself is waiting. The screen's own `redirecting` or `accepting` state is used |
| Resend with cooldown | The button is disabled and shows "Resend in 0:42" counting down; when it ends the label returns and `aria-live` announces "You can resend now". After sending, the routine-success response appears |
| Switch organization | The menu closes, the switcher shows the new organization name at once, and the content region shows its loading skeleton until the new data is confirmed |
| Sign out | The menu closes and the app goes to `/sign-in`. If it fails, an `Alert` says so with a retry: at the top of the shell on shell screens, inside the card on card screens |
| Retry | The retry button goes pending and the failed region returns to its loading skeleton |
| Switching auth mode (sign in, sign up, forgot password) | The card content swaps instantly, focus moves to the new title, and entered values that still apply (the email) are kept. No loading state |
| Navigation links | The destination opens in its loading state. No page-level spinner |
| Notices after a redirect (password updated, session expired, rate limited) | An `Alert` (neutral, or warning for rate limited) above the form with one sentence and, for rate limited, when to try again. It clears when the user starts typing |
| Leaving and own-role changes | Leaving an organization and lowering your own role use the destructive confirmation, and the dialog says what you will lose ("You will no longer be able to invite or remove members.") |

## Appendix: `globals.css` token block

```css
:root {
  --radius: 0.5rem;
  --background: #FFFFFF;
  --foreground: #18181B;
  --card: #FFFFFF;
  --card-foreground: #18181B;
  --popover: #FFFFFF;
  --popover-foreground: #18181B;
  --primary: #1D4ED8;
  --primary-foreground: #FFFFFF;
  --secondary: #F4F4F5;
  --secondary-foreground: #18181B;
  --accent: #EEF2FF;
  --accent-foreground: #18181B;
  --muted: #F4F4F5;
  --muted-foreground: #52525B;
  --border: #D4D4D8;
  --input: #71717A;
  --ring: #1D4ED8;
  --destructive: #B91C1C;
  --destructive-foreground: #FFFFFF;
  --success: #15803D;
  --warning: #B45309;
}

.dark {
  --background: #0B0B0E;
  --foreground: #FAFAFA;
  --card: #131316;
  --card-foreground: #FAFAFA;
  --popover: #1A1A1F;
  --popover-foreground: #FAFAFA;
  --primary: #7C9BFF;
  --primary-foreground: #0B0B0E;
  --secondary: #1F1F24;
  --secondary-foreground: #FAFAFA;
  --accent: #1B2240;
  --accent-foreground: #FAFAFA;
  --muted: #1F1F24;
  --muted-foreground: #A1A1AA;
  --border: #3F3F46;
  --input: #85858F;
  --ring: #7C9BFF;
  --destructive: #F87171;
  --destructive-foreground: #0B0B0E;
  --success: #4ADE80;
  --warning: #FBBF24;
}

@theme inline {
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 12px;
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-success: var(--success);
  --color-warning: var(--warning);
}
```
