# Design system: Next.js SaaS template

Status: DRAFT for Gate A. Source: `docs/project-doc.md`, `CLAUDE.md`, `docs/design/brief.md`.
Rule: colors, fonts and radii come only from these tokens. Never hard-code them in components.

## 1. Locale & platform

| Field | Value |
|---|---|
| locale | `en` (English) |
| direction | LTR only. Use logical Tailwind properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`) so RTL can be added later |
| primary viewport | Desktop, 1280 x 800 |
| secondary viewport | Mobile, 390 x 844 (every screen must work here) |
| breakpoints | Tailwind defaults: `sm` 640, `md` 768, `lg` 1024, `xl` 1280 |
| color modes | Light and dark. Follows the system setting, no in-app toggle in the template |

## 2. Aesthetic direction

| Keyword | What it means in the UI | Rules out |
|---|---|---|
| Neutral | Grayscale surfaces; the only hue is one blue accent | Gradients, multi-color decoration, brand-colored backgrounds |
| Precise | 4px spacing grid, aligned edges, consistent control heights (40px default) | Mixed radii, ad-hoc spacing, off-grid nudging |
| Quiet | Borders over shadows; motion only as feedback (150 ms); color only for state and the primary action | Illustrations, animated heroes, confetti, toasts for routine success |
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
| `--primary` | `#1D4ED8` | the single accent |
| `--primary-foreground` | `#FFFFFF` | 6.7:1 on primary |
| `--secondary` | `#F4F4F5` | |
| `--secondary-foreground` | `#18181B` | |
| `--accent` | `#EEF2FF` | hover and selected rows |
| `--accent-foreground` | `#18181B` | |
| `--muted` | `#F4F4F5` | |
| `--muted-foreground` | `#52525B` | 7.7:1 on background, 7.0:1 on muted |
| `--border` | `#D4D4D8` | decorative dividers only |
| `--input` | `#71717A` | control borders, needs 3:1 against background |
| `--ring` | `#1D4ED8` | focus ring, 6.7:1 |
| `--destructive` | `#B91C1C` | 6.5:1 on background |
| `--destructive-foreground` | `#FFFFFF` | |
| `--success` | `#15803D` | state only (extra token) |
| `--warning` | `#B45309` | state only (extra token) |

### Dark

| Variable | Hex | Notes |
|---|---|---|
| `--background` | `#0B0B0E` | |
| `--foreground` | `#FAFAFA` | 18.8:1 on background |
| `--card` | `#131316` | |
| `--card-foreground` | `#FAFAFA` | 17.8:1 |
| `--popover` | `#131316` | |
| `--popover-foreground` | `#FAFAFA` | |
| `--primary` | `#7C9BFF` | |
| `--primary-foreground` | `#0B0B0E` | 7.5:1 on primary |
| `--secondary` | `#1F1F24` | |
| `--secondary-foreground` | `#FAFAFA` | |
| `--accent` | `#1B2240` | |
| `--accent-foreground` | `#FAFAFA` | |
| `--muted` | `#1F1F24` | |
| `--muted-foreground` | `#A1A1AA` | 7.7:1 on background, 6.4:1 on muted |
| `--border` | `#3F3F46` | decorative dividers only |
| `--input` | `#71717A` | control borders |
| `--ring` | `#7C9BFF` | 7.5:1 |
| `--destructive` | `#F87171` | 7.1:1 on background |
| `--destructive-foreground` | `#0B0B0E` | |
| `--success` | `#4ADE80` | state only |
| `--warning` | `#FBBF24` | state only |

Color rule: `--primary` appears only on the one primary action per view and on focus rings. State colors (`destructive`, `success`, `warning`) appear only on status text, badges and alerts, never as decoration. Status is never color alone: always an icon or text label too.

## 4. Typography

- Pairing: **Inter** (UI and body) + **JetBrains Mono** (codes, IDs, error codes, API-style values). Both cover English.
- Load with `next/font/google`, `display: swap`.

| Role | Size / line height | Weight |
|---|---|---|
| Page title | 24 / 32 | 600 |
| Section title | 18 / 28 | 600 |
| Body | 16 / 24 | 400 |
| Dense (tables, lists, helper text) | 14 / 20 | 400, labels 500 |
| Caption | 12 / 16 | 400 |
| Mono (codes) | 13 / 20 | 500 |

- Max line width for prose (descriptions, errors, empty states): `65ch`.
- Forms: single column, max width `28rem` for auth and create-organization.

## 5. Shape, spacing & elevation

- Radius: `--radius: 0.5rem`. Scale: sm 4px (badges), md 6px (inputs, buttons), lg 8px (cards, dialogs), xl 12px (sheets on mobile). No other radii.
- Spacing: 4px base. Allowed steps: 4, 8, 12, 16, 24, 32, 48. Page gutter 24px desktop, 16px mobile. Card padding 24px (16px mobile).
- Elevation: borders (`--border`) separate surfaces; no shadows on cards. Only popovers, dropdowns and dialogs get a shadow: `0 8px 24px -8px rgb(0 0 0 / 0.18)`.
- Control height: 40px default, 32px dense (table row actions).
- Motion: 150 ms ease-out for hover, focus, and open/close. Respect `prefers-reduced-motion` (no motion).

## 6. UX rules

1. **Unsure means empty.** If tenant data cannot be confirmed as belonging to the user's active organization, the screen shows the "no access" state. It never shows partial, cached or placeholder rows.
2. **No silent states.** Every failure shows an inline alert with a plain message, an error code in mono, and a next action (retry, go back, or sign in). A skeleton that lasts longer than 10 seconds becomes an error state. A screen is never blank.
3. **No active organization is a destination, not a loop.** The user always lands on the create/select-organization screen with explicit choices; no screen redirects another screen that redirects back.
4. **Secrets never render.** Keys, tokens, hashes and full card numbers are never displayed; only masked values (last 4) and plain status. Destructive actions (remove member, revoke session, cancel) always go through a confirmation dialog naming what will happen.

## 7. Shadcn component mapping

| App feature | Primitive |
|---|---|
| Sign-in, sign-up, reset forms | `Card`, `Form`, `Input`, `Button`, `Separator` |
| Social login buttons | `Button` (variant `outline`) with provider icon |
| Verification status, errors, no-access | `Alert` |
| Organization switcher | `DropdownMenu` (desktop), `Sheet` (mobile) |
| App shell navigation | `Sidebar` (desktop), `Sheet` (mobile) |
| Members list | `Table` (desktop), stacked `Card` rows (mobile) |
| Role change | `Select` |
| Invite member | `Dialog` + `Form` |
| Confirm remove / revoke / cancel | `AlertDialog` |
| Pending invites | `Table` with `Badge` |
| Plan comparison | `Card` grid, `Badge` for current plan |
| Seat usage | `Progress` |
| Invoices | `Table`, `Badge` for status |
| Account sections | `Tabs` or stacked `Card` sections |
| Sessions list | `Table` with `Badge` "This device" |
| Loading | `Skeleton` |
| Feedback after save | inline text next to the button, `Sonner` only for background failures |

## 8. Global states

- **Loading:** `Skeleton` blocks matching the final layout (same heights, same columns). No full-page spinners. Buttons show an inline spinner and are disabled while submitting.
- **Empty:** centered in the content area, 32px muted icon, 18px title, one sentence at 65ch max, at most one primary action. Example shape: "No pending invites. Invite someone to start collaborating."
- **Error:** `Alert` (destructive) at the top of the affected region: title, one-sentence plain message, error code in mono, and a `Retry` button. The rest of the page stays usable where it is safe to.
- **No access (forbidden / unsure):** `Alert` (neutral, lock icon) in place of the data: "You don't have access to this organization's data." with actions "Switch organization" and "Sign out". No data is rendered behind it.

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
  --popover: #131316;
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
  --input: #71717A;
  --ring: #7C9BFF;
  --destructive: #F87171;
  --destructive-foreground: #0B0B0E;
  --success: #4ADE80;
  --warning: #FBBF24;
}

@theme inline {
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-jetbrains-mono), ui-monospace, monospace;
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
