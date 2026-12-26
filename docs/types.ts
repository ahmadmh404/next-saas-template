/**
 * types.ts: the single data contract for the template UI.
 *
 * - Every entity here matches an entity in screens-manifest.json (names and fields).
 * - UI components are presentational: they receive these types as props and call the
 *   callback types below. During the UI phase they are fed mock data.
 * - Role ids, plan ids and provider ids are plain strings because they come from the
 *   template's single config file. Never hard-code them in components.
 * - Dates are ISO 8601 strings. Money is integer minor units (cents) plus a currency code.
 *
 * v2 (2026-12-26): regenerated with the updated ui-design-to-code plugin. Added BrandInfo,
 * InvitedAddressHint, new screen states, isLastOwner, hasPassword, isOnlySignInMethod, onLeaveOrganization,
 * onCreateAccountToAccept. Removed confirmPassword fields, emailVerified, connectedAt, the invitee's
 * full address, and the billing `empty` state.
 */

// ---------------------------------------------------------------------------
// Shared
// ---------------------------------------------------------------------------

export type RoleId = string;
export type PlanId = string;
export type ProviderId = string;
export type IsoDateString = string;

export interface ScreenError {
  code: string;
  message: string;
}

export interface FormFieldError {
  field: string;
  message: string;
}

export interface BrandInfo {
  productName: string;
  supportEmail: string | null;
}

export interface ShellUser {
  id: string;
  name: string;
  email: string;
  imageUrl: string | null;
}

export interface OrganizationSwitcherItem {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  roleLabel: string;
  isActive: boolean;
}

export interface AppShellData {
  user: ShellUser;
  organizations: OrganizationSwitcherItem[];
  activeOrganizationId: string;
  brand: BrandInfo;
}

export interface RoleOption {
  id: RoleId;
  label: string;
  description: string;
}

export type OnSignOut = () => void;
export type OnSwitchOrganization = (organizationId: string) => void;
export type OnCreateOrganizationFromSwitcher = () => void;
export type OnRetry = () => void;

// ---------------------------------------------------------------------------
// 01-auth  (/sign-in; also renders /sign-up, /forgot-password, /reset-password)
// ---------------------------------------------------------------------------

export type AuthMode = 'sign_in' | 'sign_up' | 'forgot_password' | 'reset_password';

export type AuthScreenState =
  | 'default'
  | 'loading'
  | 'error'
  | 'reset_link_sent'
  | 'reset_link_invalid'
  | 'password_updated'
  | 'session_expired'
  | 'rate_limited';

export interface SocialProviderButton {
  providerId: ProviderId;
  label: string;
}

export interface SignInForm {
  email: string;
  password: string;
}

export interface SignUpForm {
  name: string;
  email: string;
  password: string;
}

export interface ForgotPasswordForm {
  email: string;
}

export interface ResetPasswordForm {
  password: string;
}

export type OnSignIn = (values: SignInForm) => void;
export type OnSignUp = (values: SignUpForm) => void;
export type OnForgotPassword = (values: ForgotPasswordForm) => void;
export type OnResetPassword = (values: ResetPasswordForm) => void;
export type OnSocialSignIn = (providerId: ProviderId) => void;
export type OnChangeAuthMode = (mode: AuthMode) => void;

export interface AuthScreenProps {
  mode: AuthMode;
  brand: BrandInfo;
  state: AuthScreenState;
  socialProviders: SocialProviderButton[];
  error: ScreenError | null;
  fieldErrors: FormFieldError[];
  onSignIn: OnSignIn;
  onSignUp: OnSignUp;
  onForgotPassword: OnForgotPassword;
  onResetPassword: OnResetPassword;
  onSocialSignIn: OnSocialSignIn;
  onChangeMode: OnChangeAuthMode;
}

// ---------------------------------------------------------------------------
// 02-verify-email  (/verify-email)
// ---------------------------------------------------------------------------

export type VerifyEmailScreenState =
  | 'default'
  | 'loading'
  | 'error'
  | 'verified'
  | 'link_expired'
  | 'link_expired_signed_out'
  | 'resent'
  | 'resend_failed';

export interface EmailVerificationStatus {
  email: string;
  resendCooldownSeconds: number;
}

export type OnResendVerification = () => void;

export interface VerifyEmailScreenProps {
  state: VerifyEmailScreenState;
  brand: BrandInfo;
  status: EmailVerificationStatus;
  error: ScreenError | null;
  onResend: OnResendVerification;
  onSignOut: OnSignOut;
}

// ---------------------------------------------------------------------------
// 03-create-organization  (/create-organization)
// The explicit destination for "no active organization". Never a redirect loop.
// ---------------------------------------------------------------------------

export type CreateOrganizationScreenState =
  | 'default'
  | 'empty'
  | 'loading'
  | 'error'
  | 'creating'
  | 'selecting'
  | 'slug_taken';

export interface OrganizationOption {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  roleLabel: string;
  memberCount: number;
}

export interface CreateOrganizationForm {
  name: string;
  slug: string;
}

export type OnSelectOrganization = (organizationId: string) => void;
export type OnCreateOrganization = (values: CreateOrganizationForm) => void;

export interface CreateOrganizationScreenProps {
  state: CreateOrganizationScreenState;
  brand: BrandInfo;
  canCancel: boolean;
  user: ShellUser;
  organizations: OrganizationOption[];
  error: ScreenError | null;
  fieldErrors: FormFieldError[];
  onSelectOrganization: OnSelectOrganization;
  onCreateOrganization: OnCreateOrganization;
  onSignOut: OnSignOut;
  onRetry: OnRetry;
}

// ---------------------------------------------------------------------------
// 04-members  (/settings/members)
// ---------------------------------------------------------------------------

export type MembersScreenState =
  | 'default'
  | 'loading'
  | 'empty'
  | 'error'
  | 'forbidden'
  | 'invite_dialog_open'
  | 'invite_seat_limit'
  | 'confirm_remove_member'
  | 'confirm_leave_organization'
  | 'confirm_change_own_role'
  | 'confirm_revoke_invite';

export interface MembersPermissions {
  canInvite: boolean;
  canChangeRoles: boolean;
  canRemoveMembers: boolean;
}

export interface MemberRow {
  id: string;
  userId: string;
  name: string;
  email: string;
  imageUrl: string | null;
  roleId: RoleId;
  roleLabel: string;
  joinedAt: IsoDateString;
  isCurrentUser: boolean;
  isLastOwner: boolean;
}

export interface PendingInvite {
  id: string;
  email: string;
  roleId: RoleId;
  roleLabel: string;
  invitedByName: string;
  expiresAt: IsoDateString;
}

export interface InviteForm {
  email: string;
  roleId: RoleId;
}

export type OnInviteMember = (values: InviteForm) => void;
export type OnChangeMemberRole = (memberId: string, roleId: RoleId) => void;
export type OnRemoveMember = (memberId: string) => void;
export type OnLeaveOrganization = () => void;
export type OnRevokeInvite = (inviteId: string) => void;
export type OnResendInvite = (inviteId: string) => void;

export interface MembersScreenProps {
  state: MembersScreenState;
  shell: AppShellData;
  organizationName: string;
  members: MemberRow[];
  pendingInvites: PendingInvite[];
  roles: RoleOption[];
  permissions: MembersPermissions;
  error: ScreenError | null;
  fieldErrors: FormFieldError[];
  onInviteMember: OnInviteMember;
  onChangeMemberRole: OnChangeMemberRole;
  onRemoveMember: OnRemoveMember;
  onLeaveOrganization: OnLeaveOrganization;
  onRevokeInvite: OnRevokeInvite;
  onResendInvite: OnResendInvite;
  onSwitchOrganization: OnSwitchOrganization;
  onCreateOrganization: OnCreateOrganizationFromSwitcher;
  onSignOut: OnSignOut;
  onRetry: OnRetry;
}

// ---------------------------------------------------------------------------
// 05-accept-invite  (/accept-invite/[invitationId])
// ---------------------------------------------------------------------------

export type AcceptInviteScreenState =
  | 'default'
  | 'loading'
  | 'error'
  | 'accepting'
  | 'org_full'
  | 'invite_expired'
  | 'invite_invalid'
  | 'wrong_account'
  | 'needs_sign_in'
  | 'needs_verification';

export interface InvitationPreview {
  id: string;
  organizationName: string;
  organizationLogoUrl: string | null;
  inviterName: string;
  roleLabel: string;
  expiresAt: IsoDateString;
}

/** Shown when the viewer is not confirmed as the invitee; never carries organization details. */
export interface InvitedAddressHint {
  inviteeEmailMasked: string;
}

export type OnAcceptInvitation = (invitationId: string) => void;
export type OnDeclineInvitation = (invitationId: string) => void;
export type OnSignInToAccept = () => void;
export type OnCreateAccountToAccept = () => void;

export interface AcceptInviteScreenProps {
  state: AcceptInviteScreenState;
  brand: BrandInfo;
  /** Null in wrong_account, invite_invalid and invite_expired: nothing about the organization is shown. */
  invitation: InvitationPreview | null;
  invitedAddress: InvitedAddressHint | null;
  currentUserEmail: string | null;
  error: ScreenError | null;
  onAccept: OnAcceptInvitation;
  onDecline: OnDeclineInvitation;
  onSignInToAccept: OnSignInToAccept;
  onCreateAccountToAccept: OnCreateAccountToAccept;
  onSignOut: OnSignOut;
}

// ---------------------------------------------------------------------------
// 06-billing  (/settings/billing)
// Plans come from the template's config file, never hard-coded in components.
// Invoices and payment details are handled in the Stripe billing portal; this screen does not list them.
// ---------------------------------------------------------------------------

export type BillingScreenState =
  | 'default'
  | 'loading'
  | 'error'
  | 'past_due'
  | 'forbidden'
  | 'redirecting'
  | 'confirming_payment'
  | 'checkout_canceled'
  | 'cancel_scheduled'
  | 'read_only';

export type SubscriptionStatus =
  | 'active'
  | 'trialing'
  | 'past_due'
  | 'canceled'
  | 'incomplete';

export interface BillingPlan {
  id: PlanId;
  name: string;
  priceMonthlyCents: number | null;
  currency: string;
  seatLimit: number | null;
  features: string[];
  isCurrent: boolean;
}

export interface SubscriptionSummary {
  planId: PlanId;
  planName: string;
  status: SubscriptionStatus;
  seatsUsed: number;
  seatsIncluded: number | null;
  renewsAt: IsoDateString | null;
  cancelAtPeriodEnd: boolean;
}

export interface BillingPermissions {
  canManageBilling: boolean;
}

export type OnUpgradePlan = (planId: PlanId) => void;
export type OnOpenBillingPortal = () => void;
export type OnResumeSubscription = () => void;

export interface BillingScreenProps {
  state: BillingScreenState;
  shell: AppShellData;
  plans: BillingPlan[];
  subscription: SubscriptionSummary | null;
  permissions: BillingPermissions;
  error: ScreenError | null;
  onUpgradePlan: OnUpgradePlan;
  onOpenBillingPortal: OnOpenBillingPortal;
  onResumeSubscription: OnResumeSubscription;
  onSwitchOrganization: OnSwitchOrganization;
  onCreateOrganization: OnCreateOrganizationFromSwitcher;
  onSignOut: OnSignOut;
  onRetry: OnRetry;
}

// ---------------------------------------------------------------------------
// 07-account-security  (/settings/account)
// Optional security modules (for example 2FA) add sections here only when installed.
// ---------------------------------------------------------------------------

export type AccountScreenState =
  | 'default'
  | 'loading'
  | 'error'
  | 'saving'
  | 'saved'
  | 'confirm_disconnect_provider'
  | 'confirm_revoke_session'
  | 'confirm_revoke_other_sessions';

export interface AccountProfile {
  name: string;
  email: string;
  imageUrl: string | null;
  hasPassword: boolean;
}

export interface ProfileForm {
  name: string;
}

export interface ChangePasswordForm {
  currentPassword: string;
  newPassword: string;
}

export interface ConnectedAccount {
  providerId: ProviderId;
  label: string;
  connected: boolean;
  isOnlySignInMethod: boolean;
}

export interface SessionRow {
  id: string;
  deviceLabel: string;
  lastActiveAt: IsoDateString;
  isCurrent: boolean;
}

export type OnUpdateProfile = (values: ProfileForm) => void;
export type OnChangePassword = (values: ChangePasswordForm) => void;
export type OnConnectProvider = (providerId: ProviderId) => void;
export type OnDisconnectProvider = (providerId: ProviderId) => void;
export type OnRevokeSession = (sessionId: string) => void;
export type OnRevokeOtherSessions = () => void;

export interface AccountScreenProps {
  state: AccountScreenState;
  shell: AppShellData;
  profile: AccountProfile;
  connectedAccounts: ConnectedAccount[];
  sessions: SessionRow[];
  error: ScreenError | null;
  fieldErrors: FormFieldError[];
  onUpdateProfile: OnUpdateProfile;
  onChangePassword: OnChangePassword;
  onConnectProvider: OnConnectProvider;
  onDisconnectProvider: OnDisconnectProvider;
  onRevokeSession: OnRevokeSession;
  onRevokeOtherSessions: OnRevokeOtherSessions;
  onSwitchOrganization: OnSwitchOrganization;
  onCreateOrganization: OnCreateOrganizationFromSwitcher;
  onSignOut: OnSignOut;
  onRetry: OnRetry;
}
