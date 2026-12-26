# Stitch prompts

Status: Draft v2 for your review (Stage 2 of the UI pipeline), regenerated 2026-12-26 with the updated plugin from `design-system.md` v2 and `screens-manifest.json` v2. Awaiting Gate A.
Source: `design-system.md`, `screens-manifest.json`, `types.ts`, `docs/design/brief.md`

Everything in a code block is meant to be pasted into Google Stitch as is. Text outside code blocks is for you.

## How this differs from the default

The pipeline normally uses screen 1 as the anchor. Here the anchor is **04-members**, because it is the screen that defines the app shell (sidebar, organization switcher, user menu), the table style and the dialogs that screens 06 and 07 reuse. Screen 01 is only a centered card and would leave the shell undefined. Screen ids stay as they are because the backend documents refer to them; only the order of work changes. File names still use the screen ids; the anchor export is `anchor.png`, and it is the same screen as `screens/04-members.png`.

## Order to generate

1. `04-members` (anchor)
2. `01-auth`
3. `02-verify-email`
4. `03-create-organization`
5. `05-accept-invite`
6. `06-billing`
7. `07-account-security`

Every prompt works without an attached image. If Stitch has an image reference slot, also attach `anchor.png` for screens 2 to 7.

Viewport: desktop 1280px for all seven (from `design-system.md`), plus the mobile follow-ups at the end. All sample names and the organization 'Northwind Labs' are mock data. 'Your Product' is a placeholder wordmark (it comes from the config file in the real app).


---

## Screen 1: 04-members · Members, roles and invites (ANCHOR)

- **Stitch action:** Create initial screen & lock theme (this is the design anchor)
- **Viewport:** Desktop, 1280px wide

**Prompt**

```text
Create a desktop web app screen, 1280px wide: the Members page of a multi-organization SaaS app, in English. This is the foundation screen of the project: it fully defines the theme, color tokens, type scale, spacing rhythm and navigation shell that every other screen will reuse.

Design system, apply exactly. Light mode. Canvas #FFFFFF. Sidebar and subtle surfaces #F4F4F5. Hover and selected rows #EEF2FF. Text #18181B. Secondary text #52525B. Card borders and dividers #D4D4D8. Form control borders #71717A. The single accent, used for primary buttons and focus rings, is #1D4ED8 with white text. Destructive #B91C1C. Success #15803D. Warning #B45309. Fonts: Inter for all text, the system monospace font for codes and identifiers. Type scale: page title 24/28 semibold, section title 20/24 semibold, body 16/24, dense table and helper text 14/20, caption 12/16. Field labels are 14px medium in secondary text; the values are 16px in the main text color. Corner radius: 4px for badges, 6px for inputs and buttons, 8px for cards and dialogs. Spacing follows a 4px grid; card padding 24px; page gutter 24px; controls are 40px high, 32px inside table rows. Surfaces are separated by 1px borders, never by shadows; only dropdowns and dialogs get a soft shadow. Text links use the normal text color with an underline, never blue. The default badge is neutral gray; the progress bar fill is the dark text color. Color is used only for the one primary action per view, focus rings and status. Status is never shown by color alone: always pair it with an icon or a label. Motion is minimal. Language is English, left-to-right. Write realistic product copy, no lorem ipsum.

App shell, desktop: a fixed 256px left sidebar on #F4F4F5 with a 1px #D4D4D8 right border. At the very top, a 24px logo mark with the wordmark 'Your Product' in 14px semibold. Below it, an organization switcher button: a 32px square organization logo, the organization name 'Northwind Labs' in 14px medium, a caption 'Owner' in secondary text, and an up-down chevron. Below it, a navigation list with icons, grouped under two small caption headings in secondary text: 'Organization' with Members and Billing, and 'You' with Account. The active item has an #EEF2FF background and medium-weight text. At the bottom, a user menu button: a 32px avatar, the name 'Maya Chen', the email 'maya@northwind.example' truncated, and a chevron. The content area is white with a 24px gutter and content up to 960px wide.

Page content: a header row with the page title 'Members' and, under it in secondary text, 'Manage who has access to Northwind Labs.' On the right of the header row, the single primary button 'Invite member' (#1D4ED8, white text, plus icon).
Below, a bordered card containing a table with these columns: Member (32px avatar, full name in 14px medium, email in 14px secondary text), Role (a 32px-high select showing Owner, Admin or Member), Joined (a date such as 'Mar 4, 2026'), and an actions column with a three-dot menu. Five rows: Maya Chen (the signed-in user and the only owner: a small 'You' badge, role Owner, role select disabled, and a menu whose only item is 'Leave organization' shown disabled with the helper text 'You are the only owner'), Daniel Okafor (Admin), Priya Raman (Member), Lucas Meyer (Member), Sofia Rossi (Member). The menu of every other row has one item, 'Remove member'.
Below the table, a section titled 'Pending invitations' with a second bordered table: Email, Role (badge), Invited by, Expires ('in 5 days'), and two text buttons per row, 'Resend' and 'Revoke'. Two pending rows.
Table rows are 48px high with 1px dividers; hovered rows use #EEF2FF.

Guardrails: show members of this one organization only. No passwords, sign-in session details, or invitation links or tokens anywhere on the page. No billing figures on this page.

Navigation: the organization switcher opens a dropdown of the user's organizations; 'Billing' and 'Account' in the sidebar lead to those pages; the user menu contains 'Sign out'; 'Invite member' opens a dialog; the role select changes a member's role.
```

**State variants**: the prompt above is the `default` state. Run this follow-up in the same project after you pick the winner. It covers: `loading`, `empty`, `error`, `forbidden`, `invite_dialog_open`, `confirm_remove_member`, `confirm_revoke_invite`, `confirm_leave_organization`, `confirm_change_own_role`, `invite_seat_limit`. Items marked as a variant of the default are data or configuration variants, not states.

```text
Using the exact same design system, color palette, typography, corner radius and navigation shell as this Members screen, create these variants of the same screen. Keep everything else identical.
1. Loading: skeleton blocks in the same positions and heights as the real table rows and header; no spinner; the sidebar stays fully visible.
2. No pending invitations: the members table is unchanged; the 'Pending invitations' section shows a centered 32px muted icon, the title 'No pending invitations' and the sentence 'Invite someone to start collaborating.' with an outline button 'Invite member'.
3. Error: at the top of the content area, a destructive alert titled 'We couldn't load members', the message 'Something went wrong on our side. Try again in a moment.', the code MEMBERS_LOAD_FAILED in the monospace font, a 'Retry' button and a text link 'Contact support'. The rest of the page chrome stays visible.
4. No access: in place of both tables, a neutral alert with a lock icon: 'You don't have access to this organization's data.' with two buttons, 'Switch organization' (opens the switcher) and 'Sign out'. No member data is rendered behind it.
5. Invite dialog open: a centered dialog with a dimmed backdrop, title 'Invite a member', a text field 'Email address', a role select (options Admin and Member, each with a one-line description), and buttons 'Cancel' and 'Send invitation' (primary).
6. Invite seat limit: the same dialog with a warning alert above the buttons: 'Northwind Labs has no free seats on the Free plan.' and a text link 'Upgrade in Billing'. The 'Send invitation' button is disabled.
7. Remove confirmation: a centered confirmation dialog titled 'Remove Daniel Okafor?', body 'They will lose access to Northwind Labs immediately. This can't be undone.', buttons 'Cancel' (focused) and 'Remove member' (destructive #B91C1C).
8. Leave confirmation, shown for the signed-in user Priya Raman (role Member): dialog titled 'Leave Northwind Labs?', body 'You will lose access immediately. To rejoin, someone must invite you again.', buttons 'Cancel' and 'Leave organization' (destructive).
9. Change own role confirmation: dialog titled 'Change your own role?', body 'As a Member you will no longer be able to invite or remove members.', buttons 'Cancel' and 'Change role'.
10. Revoke invitation confirmation: dialog titled 'Revoke the invitation for sam@example.com?', body 'The link will stop working immediately.', buttons 'Cancel' and 'Revoke invitation' (destructive).
11. Organization switcher open: a dropdown under the switcher listing 'Northwind Labs' (Owner, with a check), 'Harbor Studio' (Admin) and 'Tall Pine Co' (Member), a divider, and 'Create organization' with a plus icon.
12. Member's view (a permissions variant of the default): the signed-in user is Priya Raman with role Member. There is no 'Invite member' button, roles appear as plain text instead of selects, there are no row menus except 'Leave organization' on her own row, and the pending invitations section is not shown.
```


---

## Screen 2: 01-auth · Sign in, sign up and password reset

- **Stitch action:** Add screen in the same Stitch project
- **Viewport:** Desktop, 1280px wide

**Prompt**

```text
Using the exact same design system, color palette, typography, corner radius and visual style established in the anchor screen (Members), create a desktop web screen, 1280px wide: the Sign in page, in English.

Key tokens again: canvas #FFFFFF, subtle surface #F4F4F5, hover #EEF2FF, text #18181B, secondary text #52525B, borders #D4D4D8, control borders #71717A, accent and primary buttons #1D4ED8 with white text, destructive #B91C1C, success #15803D, warning #B45309. Inter and the system monospace font. Radius 4px badges, 6px inputs and buttons, 8px cards and dialogs. 4px spacing grid, 40px controls, borders instead of shadows, one primary action per view, status never by color alone.

This is a pre-sign-in style page with no sidebar: a subtle #F4F4F5 canvas, vertically and horizontally centered, with a white card (1px #D4D4D8 border, 8px radius, 24px padding, no shadow) about 448px wide. Above the card, a small 32px square product logo mark and the wordmark 'Your Product' in 14px semibold, centered.

Card content: the title 'Welcome back' (24px semibold) and the line 'Sign in to continue.' in secondary text. A field 'Email' (placeholder 'you@company.com'). A field 'Password' with a show/hide icon button; on the label row, aligned to the end, the text link 'Forgot password?'. A full-width primary button 'Sign in' (#1D4ED8, white text). A divider with the word 'or'. Two full-width outline buttons with their brand icons: 'Continue with Google' and 'Continue with GitHub'. At the bottom, centered: 'Don't have an account?' followed by the text link 'Sign up'. Text links use the normal text color with an underline, not blue.

Guardrails: no message anywhere may reveal whether an email address already has an account. No visible password text by default, and no reset codes or tokens shown on the page.

Navigation: 'Sign in' leads to the email verification page if the email is not verified, to the invitation page if the user came from an invitation link, to the create or select organization page if the user has no active organization, otherwise to the Members page; 'Forgot password?' switches this same card to the password reset request; 'Sign up' switches this card to the sign up form.
```

**State variants**: the prompt above is the `default` state. Run this follow-up in the same project after you pick the winner. It covers: `loading`, `error`, `reset_link_sent`, `reset_link_invalid`, `password_updated`, `session_expired`, `rate_limited`. Items marked as a variant of the default are data or configuration variants, not states.

```text
Using the exact same design system, color palette, typography, corner radius and visual style as this Sign in screen, create these variants. Keep the page frame and card size identical.
1. Sign up mode: title 'Create your account', line 'Start in a minute. No credit card needed.', fields 'Full name', 'Email', 'Password' (with a show/hide icon button and the hint 'Use at least 8 characters.'), primary button 'Create account', the same Google and GitHub buttons, and 'Already have an account? Sign in'.
2. Forgot password mode: title 'Reset your password', line 'Enter your email and we'll send you a link.', one field 'Email', primary button 'Send reset link', and a text link 'Back to sign in'.
3. Reset password mode: title 'Choose a new password', one field 'New password' with a show/hide icon button and the hint 'Use at least 8 characters.', primary button 'Update password'. There is no confirm-password field.
4. Loading: the 'Sign in' button shows an inline spinner with the label 'Signing in...' and is disabled; fields are disabled.
5. Error: at the top of the card, a destructive alert: 'We couldn't sign you in. Check your email and password and try again.' with the code AUTH_INVALID_CREDENTIALS in the monospace font. The message is the same for every kind of failure.
6. Reset link sent: after the reset request, a neutral confirmation with a mail icon: 'If an account exists for that address, a reset link is on its way.' and a text link 'Back to sign in'.
7. Reset link invalid: a destructive alert 'This reset link is invalid or has expired.' and a primary button 'Request a new link'.
8. Password updated: the Sign in card with a neutral success notice above the form, check icon plus 'Your password was updated. Sign in with your new password.'
9. Session expired: the Sign in card with a neutral notice above the form, clock icon plus 'Your session expired. Sign in again to continue.'
10. Rate limited: a warning alert above the form: 'Too many attempts. Try again in 5 minutes.' with the code AUTH_RATE_LIMITED in the monospace font; the 'Sign in' button is disabled.
11. No social providers (a configuration variant of the default): the same Sign in card without the divider and without the Google and GitHub buttons.
```


---

## Screen 3: 02-verify-email · Verify your email

- **Stitch action:** Add screen in the same Stitch project
- **Viewport:** Desktop, 1280px wide

**Prompt**

```text
Using the exact same design system, color palette, typography, corner radius and visual style established in the anchor screen (Members), create a desktop web screen, 1280px wide: the Verify your email page, in English.

Key tokens again: canvas #FFFFFF, subtle surface #F4F4F5, hover #EEF2FF, text #18181B, secondary text #52525B, borders #D4D4D8, control borders #71717A, accent and primary buttons #1D4ED8 with white text, destructive #B91C1C, success #15803D, warning #B45309. Inter and the system monospace font. Radius 4px badges, 6px inputs and buttons, 8px cards and dialogs. 4px spacing grid, 40px controls, borders instead of shadows, one primary action per view, status never by color alone.

This is a pre-sign-in style page with no sidebar: a subtle #F4F4F5 canvas, vertically and horizontally centered, with a white card (1px #D4D4D8 border, 8px radius, 24px padding, no shadow) about 448px wide. Above the card, a small 32px square product logo mark and the wordmark 'Your Product' in 14px semibold, centered.

Card content, centered text: a 32px mail icon in secondary text, the title 'Check your email' (24px semibold), and the body 'We sent a verification link to maya@northwind.example. Open it to continue.' (max 65 characters wide). Below, a full-width outline button 'Resend email' shown disabled, with the caption 'You can request another link in 0:42.' beneath it. At the bottom, a text link 'Use a different account'. There is no primary button on this view.

Guardrails: never show a verification code, token or link on the page. Show nothing about organizations or any other account data on this page.

Navigation: opening the emailed link continues automatically to the create or select organization page (or to the invitation page if the user came from an invitation link); 'Use a different account' signs the user out and leads to the sign in page.
```

**State variants**: the prompt above is the `default` state. Run this follow-up in the same project after you pick the winner. It covers: `loading`, `error`, `verified`, `link_expired`, `resent`, `resend_failed`, `link_expired_signed_out`. Items marked as a variant of the default are data or configuration variants, not states.

```text
Using the exact same design system, color palette, typography, corner radius and visual style as this Verify your email screen, create these variants. Keep the page frame and card size identical.
1. Loading: skeleton blocks in place of the icon, title and body.
2. Resent: the button reads 'Resend email' disabled with the cooldown caption again, and above it a success message with a check icon: 'A new link is on its way.'
3. Verified: a success alert with a check icon 'Your email is verified. Continuing...' with a thin indeterminate progress line, and a full-width outline button 'Continue' as a fallback.
4. Link expired, signed in: a destructive alert 'This verification link has expired.' and a full-width primary button 'Send a new link'.
5. Link expired, signed out: a destructive alert 'This verification link has expired.' and a full-width primary button 'Sign in to get a new link'.
6. Resend failed: a destructive alert 'We couldn't send the email. You can try again.' with the code EMAIL_SEND_FAILED in the monospace font; the 'Resend email' button is enabled.
7. Error: a destructive alert 'We couldn't check your verification status.' with the code VERIFY_STATUS_FAILED in the monospace font and a 'Retry' button.
```


---

## Screen 4: 03-create-organization · Create or select an organization

- **Stitch action:** Add screen in the same Stitch project
- **Viewport:** Desktop, 1280px wide

**Prompt**

```text
Using the exact same design system, color palette, typography, corner radius and visual style established in the anchor screen (Members), create a desktop web screen, 1280px wide: the Create or select an organization page, in English. This is the explicit page a signed-in user lands on when they have no active organization.

Key tokens again: canvas #FFFFFF, subtle surface #F4F4F5, hover #EEF2FF, text #18181B, secondary text #52525B, borders #D4D4D8, control borders #71717A, accent and primary buttons #1D4ED8 with white text, destructive #B91C1C, success #15803D, warning #B45309. Inter and the system monospace font. Radius 4px badges, 6px inputs and buttons, 8px cards and dialogs. 4px spacing grid, 40px controls, borders instead of shadows, one primary action per view, status never by color alone.

This is a pre-sign-in style page with no sidebar: a subtle #F4F4F5 canvas, vertically and horizontally centered, with a white card (1px #D4D4D8 border, 8px radius, 24px padding, no shadow) about 448px wide. Above the card, a small 32px square product logo mark and the wordmark 'Your Product' in 14px semibold, centered.

Card content: at the very top of the card, a small row in secondary text 'Signed in as maya@northwind.example' with a text link 'Sign out' at the end. The title 'Choose an organization' and the line 'Choose an organization to continue, or create a new one.' Then a list of selectable rows, each 56px high with a 1px border and 6px radius: a 32px square logo, the organization name in 14px medium, its short address in the monospace font ('northwind-labs'), the role as plain text (Owner, Admin or Member), a caption '6 members' and an outline button 'Open'. Three rows: Northwind Labs (Owner), Harbor Studio (Admin), Tall Pine Co (Member). Hovered rows use #EEF2FF. A divider with the text 'or create a new one'. A form: field 'Organization name' (placeholder 'Acme Inc'), field 'Address' with the helper text 'Lowercase letters, numbers and hyphens.', and a full-width primary button 'Create organization'.

Guardrails: list only organizations the user is already an active member of. No browsing, searching or suggestions of other organizations, and no member counts for organizations the user does not belong to.

Navigation: selecting a row or creating an organization leads to the Members page; 'Sign out' leads to the sign in page.
```

**State variants**: the prompt above is the `default` state. Run this follow-up in the same project after you pick the winner. It covers: `empty`, `loading`, `error`, `creating`, `slug_taken`, `selecting`. Items marked as a variant of the default are data or configuration variants, not states.

```text
Using the exact same design system, color palette, typography, corner radius and visual style as this Create or select an organization screen, create these variants. Keep the page frame and card size identical.
1. First run, no organizations: title 'Create your first organization', the sentence 'Organizations hold your team, billing and data. You'll be its owner.', and only the form (name, address, primary button 'Create organization'). No list and no divider.
2. Loading: skeleton blocks in place of the three rows.
3. Error: a destructive alert 'We couldn't load your organizations.' with the code ORGS_LOAD_FAILED in the monospace font and a 'Retry' button; the create form stays below, usable.
4. Creating: the primary button shows an inline spinner with the label 'Creating...' and all fields are disabled.
5. Selecting: the clicked row's 'Open' button shows an inline spinner and 'Opening...'; the other rows and the form are disabled.
6. Address taken: the 'Address' field has a destructive border and the message 'That address is already taken.' with an alert icon; the rest is unchanged.
7. Opened from the switcher: the same card as the default with a text link 'Cancel' at the end of the title row, for a user who already has an active organization.
```


---

## Screen 5: 05-accept-invite · Accept an invitation

- **Stitch action:** Add screen in the same Stitch project
- **Viewport:** Desktop, 1280px wide

**Prompt**

```text
Using the exact same design system, color palette, typography, corner radius and visual style established in the anchor screen (Members), create a desktop web screen, 1280px wide: the Accept an invitation page, in English.

Key tokens again: canvas #FFFFFF, subtle surface #F4F4F5, hover #EEF2FF, text #18181B, secondary text #52525B, borders #D4D4D8, control borders #71717A, accent and primary buttons #1D4ED8 with white text, destructive #B91C1C, success #15803D, warning #B45309. Inter and the system monospace font. Radius 4px badges, 6px inputs and buttons, 8px cards and dialogs. 4px spacing grid, 40px controls, borders instead of shadows, one primary action per view, status never by color alone.

This is a pre-sign-in style page with no sidebar: a subtle #F4F4F5 canvas, vertically and horizontally centered, with a white card (1px #D4D4D8 border, 8px radius, 24px padding, no shadow) about 448px wide. Above the card, a small 32px square product logo mark and the wordmark 'Your Product' in 14px semibold, centered.

Card content, centered: a 48px square organization logo, the title 'Join Northwind Labs' (24px semibold), and the body 'Daniel Okafor invited you to join Northwind Labs.' Below, a small summary block with one line: 'Your role' with the badge 'Admin'. A caption in secondary text 'This invitation expires in 5 days.' Then two buttons stacked full width: the primary 'Accept invitation' and an outline 'Decline'. Declining needs no confirmation dialog.

Guardrails: before accepting, show only the organization name and logo, who invited, the role and the expiry. No member list, no organization data, and no invitation link or token.

Navigation: 'Accept invitation' leads to the Members page; 'Decline' leads to the Members page if the user already belongs to an organization, otherwise to the create or select organization page; the states that need an account lead to the sign in or verify email pages.
```

**State variants**: the prompt above is the `default` state. Run this follow-up in the same project after you pick the winner. It covers: `loading`, `error`, `accepting`, `invite_expired`, `invite_invalid`, `wrong_account`, `needs_sign_in`, `needs_verification`, `org_full`. Items marked as a variant of the default are data or configuration variants, not states.

```text
Using the exact same design system, color palette, typography, corner radius and visual style as this Accept an invitation screen, create these variants. Keep the page frame and card size identical.
1. Loading: skeleton blocks in place of the logo, title, body and summary.
2. Accepting: the primary button shows an inline spinner with 'Joining Northwind Labs...'; 'Decline' is disabled.
3. Needs sign in: the organization logo, name and role stay; the body says 'This invitation was sent to m***@northwind.example.' Then an alert 'Sign in or create an account with that address to accept.' and two full-width buttons: the primary 'Sign in to accept' and an outline 'Create an account'. No Accept or Decline buttons.
4. Needs verification: an alert 'Verify your email before joining an organization.' and a full-width primary button 'Verify email'.
5. Wrong account: no organization name, logo or inviter anywhere. A warning alert 'You're signed in with a different account than the one this invitation was sent to (m***@northwind.example).' and a full-width outline button 'Sign out and use the invited account'. No Accept button.
6. Organization full: the organization logo and name stay; a neutral alert 'Northwind Labs has no free seats right now. Ask an owner to free one up.' No Accept button; a text link 'Go to your organizations'.
7. Invitation expired: no organization details. A neutral alert with a clock icon 'This invitation has expired. Ask an owner or admin to send a new one.' and a text link 'Go to your organizations'.
8. Invitation invalid: no organization details. A neutral alert 'This invitation is no longer valid.' with a text link 'Go to your organizations'.
9. Error: a destructive alert 'We couldn't load this invitation.' with the code INVITE_LOAD_FAILED in the monospace font and a 'Retry' button.
```


---

## Screen 6: 06-billing · Organization billing

- **Stitch action:** Add screen in the same Stitch project
- **Viewport:** Desktop, 1280px wide

**Prompt**

```text
Using the exact same design system, color palette, typography, corner radius and navigation shell established in the anchor screen (Members), create a desktop web app screen, 1280px wide: the Billing page, in English.

Key tokens again: canvas #FFFFFF, subtle surface #F4F4F5, hover #EEF2FF, text #18181B, secondary text #52525B, borders #D4D4D8, control borders #71717A, accent and primary buttons #1D4ED8 with white text, destructive #B91C1C, success #15803D, warning #B45309. Inter and the system monospace font. Radius 4px badges, 6px inputs and buttons, 8px cards and dialogs. 4px spacing grid, 40px controls, borders instead of shadows, one primary action per view, status never by color alone.

App shell, desktop: a fixed 256px left sidebar on #F4F4F5 with a 1px #D4D4D8 right border. At the very top, a 24px logo mark with the wordmark 'Your Product' in 14px semibold. Below it, an organization switcher button: a 32px square organization logo, the organization name 'Northwind Labs' in 14px medium, a caption 'Owner' in secondary text, and an up-down chevron. Below it, a navigation list with icons, grouped under two small caption headings in secondary text: 'Organization' with Members and Billing, and 'You' with Account. The active item has an #EEF2FF background and medium-weight text. At the bottom, a user menu button: a 32px avatar, the name 'Maya Chen', the email 'maya@northwind.example' truncated, and a chevron. The content area is white with a 24px gutter and content up to 960px wide. On this page the 'Billing' item is the active one.

Page content: the title 'Billing' and, under it in secondary text, 'Plan and seats for Northwind Labs.'
First, a bordered plan summary card: the plan name 'Pro' (20px semibold) with a success badge 'Active' (check icon plus label), the line 'Renews on January 14, 2027', a progress bar labeled 'Seats' with the text '5 of 10 seats used', and, at the end of the card, an outline button 'Manage billing' with an external-link icon (it opens the payment provider's portal).
Below, a section titled 'Plans' with a two-column grid of equal cards: 'Free' ($0 per month, 'Up to 3 members', 'Community support') and 'Pro' ($29 per month, 'Up to 10 members', 'Priority email support'). The Pro card carries a 'Current plan' badge and no button; the Free card has no button either.

Guardrails: no card numbers, no security codes, no payment provider customer identifiers and no secret keys anywhere. No invoice list and no saved card details on this page; payment details and invoices are handled in the provider's portal behind 'Manage billing'. Show only this organization's billing.

Navigation: 'Manage billing' opens the payment provider's billing portal; the sidebar leads to Members and Account; the switcher and user menu behave as on the Members page.
```

**State variants**: the prompt above is the `default` state. Run this follow-up in the same project after you pick the winner. It covers: `loading`, `error`, `past_due`, `forbidden`, `redirecting`, `confirming_payment`, `checkout_canceled`, `cancel_scheduled`, `read_only`. Items marked as a variant of the default are data or configuration variants, not states.

```text
Using the exact same design system, color palette, typography, corner radius and navigation shell as this Billing screen, create these variants. Keep everything else identical.
1. Loading: skeleton blocks matching the summary card and the two plan cards.
2. Free plan, no subscription (the default for a new organization): the summary card reads 'Free' with a neutral badge 'No subscription', 'Seats' progress '2 of 3 seats used', and no 'Manage billing' button. The Free card carries the 'Current plan' badge; the Pro card has the single primary button 'Upgrade to Pro'.
3. Past due: a warning alert at the top of the content: 'Your last payment failed. Update your payment method within 7 days to keep your Pro plan.' with a primary button 'Update payment' that opens the portal. The summary badge reads 'Past due' with an alert icon.
4. Error: a destructive alert 'We couldn't load billing details.' with the code BILLING_LOAD_FAILED in the monospace font, a 'Retry' button and a text link 'Contact support'.
5. No access: in place of the content, a neutral alert with a lock icon: 'You don't have access to billing for this organization. Ask an owner.' with buttons 'Switch organization' and 'Sign out'.
6. Redirecting: the 'Manage billing' or 'Upgrade to Pro' button shows an inline spinner with 'Opening billing portal...' and is disabled, with a thin indeterminate progress line under the page title.
7. Confirming payment: after returning from checkout, a neutral alert with a spinner: 'Confirming your payment...' above the summary card; the plan still reads Free; no buttons are enabled.
8. Checkout canceled: a neutral alert 'Checkout was canceled. You were not charged.' with a text link 'Dismiss'; the page is otherwise the Free plan view.
9. Cancellation scheduled: the summary card shows the badge 'Ends Jan 14, 2027' with a warning icon and the line 'Your Pro plan ends on January 14, 2027. Resume it to keep your seats.' and a primary button 'Resume subscription'.
10. Read only (permissions variant): the viewer can see the plan and seat usage but there is no 'Manage billing' button and no upgrade button; a caption 'Only owners can change billing.'
```


---

## Screen 7: 07-account-security · Account and security

- **Stitch action:** Add screen in the same Stitch project
- **Viewport:** Desktop, 1280px wide

**Prompt**

```text
Using the exact same design system, color palette, typography, corner radius and navigation shell established in the anchor screen (Members), create a desktop web app screen, 1280px wide: the Account page, in English.

Key tokens again: canvas #FFFFFF, subtle surface #F4F4F5, hover #EEF2FF, text #18181B, secondary text #52525B, borders #D4D4D8, control borders #71717A, accent and primary buttons #1D4ED8 with white text, destructive #B91C1C, success #15803D, warning #B45309. Inter and the system monospace font. Radius 4px badges, 6px inputs and buttons, 8px cards and dialogs. 4px spacing grid, 40px controls, borders instead of shadows, one primary action per view, status never by color alone.

App shell, desktop: a fixed 256px left sidebar on #F4F4F5 with a 1px #D4D4D8 right border. At the very top, a 24px logo mark with the wordmark 'Your Product' in 14px semibold. Below it, an organization switcher button: a 32px square organization logo, the organization name 'Northwind Labs' in 14px medium, a caption 'Owner' in secondary text, and an up-down chevron. Below it, a navigation list with icons, grouped under two small caption headings in secondary text: 'Organization' with Members and Billing, and 'You' with Account. The active item has an #EEF2FF background and medium-weight text. At the bottom, a user menu button: a 32px avatar, the name 'Maya Chen', the email 'maya@northwind.example' truncated, and a chevron. The content area is white with a 24px gutter and content up to 960px wide. On this page the 'Account' item is the active one.

Page content: the title 'Account'. Four stacked bordered cards, each with a section title (20px semibold) and a one-line description. Each card has its own save button, and the buttons in the cards are outline buttons except the one in Profile, which is the primary.
1. 'Profile': a 48px avatar, a field 'Full name' with 'Maya Chen', a read-only field 'Email' with 'maya@northwind.example', and the primary button 'Save changes'.
2. 'Password': fields 'Current password' and 'New password', each with a show/hide icon button, helper text 'Use at least 8 characters.', and an outline button 'Update password'. There is no confirm-password field.
3. 'Connected accounts': two rows, each with a brand icon: 'Google' with the caption 'Connected' and an outline small button 'Disconnect'; 'GitHub' with the caption 'Not connected' and an outline small button 'Connect'.
4. 'Active sessions': a table with columns Device ('Chrome on macOS' with a badge 'This device', 'Safari on iPhone', 'Firefox on Windows'), Last active ('Now', '2 hours ago', 'Yesterday') and a text button 'Revoke' on the rows that are not the current device. Under the table, an outline button 'Sign out other devices'.

Guardrails: no password text or hashes, no session identifiers or tokens (devices appear only by name and time), and no sign-in provider tokens anywhere.

Navigation: the sidebar leads to Members and Billing; the switcher and user menu behave as on the Members page; 'Revoke', 'Sign out other devices' and 'Disconnect' open a confirmation dialog.
```

**State variants**: the prompt above is the `default` state. Run this follow-up in the same project after you pick the winner. It covers: `loading`, `error`, `saving`, `saved`, `confirm_disconnect_provider`, `confirm_revoke_session`, `confirm_revoke_other_sessions`. Items marked as a variant of the default are data or configuration variants, not states.

```text
Using the exact same design system, color palette, typography, corner radius and navigation shell as this Account screen, create these variants. Keep everything else identical.
1. Loading: skeleton blocks matching the four cards.
2. Saving: in the Profile card the primary button shows an inline spinner with 'Saving...' and the fields are disabled.
3. Saved: in the Profile card, a small success message with a check icon, 'Saved', next to the primary button. No toast.
4. Error: a destructive alert at the top of the content: 'We couldn't save your changes.' with the code ACCOUNT_SAVE_FAILED in the monospace font, a 'Retry' button and a text link 'Contact support'.
5. Confirm sign out other devices: a centered dialog 'Sign out other devices?' with the body 'You'll be signed out on every device except this one.' and buttons 'Cancel' and 'Sign out other devices' (destructive #B91C1C).
6. Confirm revoke one session: a centered dialog 'Sign out Safari on iPhone?' with the body 'That device will need to sign in again.' and buttons 'Cancel' and 'Sign out device' (destructive).
7. Confirm disconnect: a centered dialog 'Disconnect Google?' with the body 'You will no longer be able to sign in with Google.' and buttons 'Cancel' and 'Disconnect' (destructive).
8. Only sign-in method: in Connected accounts, Google is the only way to sign in: its 'Disconnect' button is disabled with the helper text 'This is your only way to sign in.'
9. No password yet: the Password card shows the sentence 'Your account has no password yet. To add one, use Forgot password on the sign-in page.' instead of the fields.
10. No social providers (a configuration variant of the default): the page without the 'Connected accounts' card.
```


---

## Follow-ups for mobile and dark mode

Run these on the winners, not on every draft. Dark mode only needs checking on the anchor and on `01-auth` unless something looks off.

**Mobile, for the screens with the app shell** (`04-members`, `06-billing`, `07-account-security`)

```text
Using the exact same design system, color palette, typography, corner radius and navigation shell as the desktop version of this screen, create its mobile version, 390px wide by 844px high. The 256px sidebar becomes a top bar with a menu button, the organization name and the user's avatar; the menu button opens a left sheet that contains the wordmark, the organization switcher, the navigation list and the user menu. Content uses a 16px gutter and 16px card padding. Tables become stacked cards: on Members, each card shows the avatar, name, email, role select and a three-dot menu, and the primary button 'Invite member' sits full width under the title. Pending invitations become stacked cards the same way. Controls stay 40px high with at least 44px touch targets, and fixed bars respect the bottom safe area. Keep every text and guardrail from the desktop version.
```

**Mobile, for the centered-card screens** (`01-auth`, `02-verify-email`, `03-create-organization`, `05-accept-invite`)

```text
Using the exact same design system, color palette, typography, corner radius and visual style as the desktop version of this screen, create its mobile version, 390px wide by 844px high. The centered card becomes a full-width layout with a 16px gutter on the #F4F4F5 canvas, the logo and wordmark at the top, and buttons full width at least 44px high. Keep every text, state and guardrail from the desktop version.
```

**Dark mode**

```text
Using the same layout, content and component shapes as this screen, create its dark mode version with these tokens: canvas #0B0B0E, cards and the sidebar #131316, menus, dropdowns and dialogs #1A1A1F (lighter than cards, with a 1px border and no shadow), subtle surfaces and secondary buttons #1F1F24, hover and selected rows #1B2240, text #FAFAFA, secondary text #A1A1AA, borders and dividers #3F3F46, form control borders #85858F, the accent and primary buttons #7C9BFF with dark text #0B0B0E, destructive #F87171, success #4ADE80, warning #FBBF24. Contrast must stay readable, and the status is never shown by color alone.
```


---

## What you do in Stage 3

1. Run the `04-members` prompt. Generate 2 to 4 variations until the sidebar, table style, colors and spacing feel right. Export the winner as `anchor.png` and its HTML.
2. Add each of screens 2 to 7 in the same Stitch project with its prompt (attach `anchor.png` if there is a slot). Pick one winner per screen.
3. For each screen, run its state-variants follow-up. You do not have to keep every state; keep the ones you want reviewed. Anything skipped is planned as a variant for later.
4. Run the mobile follow-up on the anchor and on `01-auth` first, and the dark-mode follow-up on the anchor.
5. Export each winner as `screens/<id>.png` and `screens/<id>.html`, using exactly these names: `04-members`, `01-auth`, `02-verify-email`, `03-create-organization`, `05-accept-invite`, `06-billing`, `07-account-security`.
6. Bring the images (and HTML) back. I check each against the Gate B list: tokens, identical shell, no banned items, realistic English copy, every state shown or planned, and navigation elements that are identifiable. If a screen drifts, I write a short corrective prompt instead of moving on.
