/**
 * types.ts: the single data contract for the template UI.
 *
 * - Every entity here matches an entity in screens-manifest.json (names and fields).
 * - UI components are presentational: they receive these types as props and call the
 *   callback types below. During the UI phase they are fed mock data.
 * - Role ids, plan ids and provider ids are plain strings because they come from the
 *   template's single config file. Never hard-code them in components.
 * - Dates are ISO 8601 strings. Money is integer minor units (cents) plus a currency code.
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
  | 'reset_link_invalid';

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
  confirmPassword: string;
}

export type OnSignIn = (values: SignInForm) => void;
export type OnSignUp = (values: SignUpForm) => void;
export type OnForgotPassword = (values: ForgotPasswordForm) => void;
export type OnResetPassword = (values: ResetPasswordForm) => void;
export type OnSocialSignIn = (providerId: ProviderId) => void;
export type OnChangeAuthMode = (mode: AuthMode) => void;

export interface AuthScreenProps {
  mode: AuthMode;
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
  | 'resent';

export interface EmailVerificationStatus {
  email: string;
  resendCooldownSeconds: number;
}

export type OnResendVerification = () => void;

export interface VerifyEmailScreenProps {
  state: VerifyEmailScreenState;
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
  | 'confirm_remove_member';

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
  inviteeEmail: string;
  expiresAt: IsoDateString;
}

export type OnAcceptInvitation = (invitationId: string) => void;
export type OnDeclineInvitation = (invitationId: string) => void;
export type OnSignInToAccept = () => void;

export interface AcceptInviteScreenProps {
  state: AcceptInviteScreenState;
  invitation: InvitationPreview | null;
  currentUserEmail: string | null;
  error: ScreenError | null;
  onAccept: OnAcceptInvitation;
  onDecline: OnDeclineInvitation;
  onSignInToAccept: OnSignInToAccept;
  onSignOut: OnSignOut;
}

// ---------------------------------------------------------------------------
// 06-billing  (/settings/billing)
// Plans come from the template's config file, never hard-coded in components.
// ---------------------------------------------------------------------------

export type BillingScreenState =
  | 'default'
  | 'loading'
  | 'empty'
  | 'error'
  | 'past_due'
  | 'forbidden'
  | 'redirecting';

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

export interface PaymentMethodSummary {
  brand: string;
  cardLast4: string;
  expMonth: number;
  expYear: number;
}

export interface InvoiceRow {
  id: string;
  number: string;
  amountCents: number;
  currency: string;
  status: 'paid' | 'open' | 'void' | 'uncollectible';
  issuedAt: IsoDateString;
  hostedUrl: string;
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
  paymentMethod: PaymentMethodSummary | null;
  invoices: InvoiceRow[];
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

export type AccountScreenState = 'default' | 'loading' | 'error' | 'saving' | 'saved';

export interface AccountProfile {
  name: string;
  email: string;
  emailVerified: boolean;
  imageUrl: string | null;
}

export interface ProfileForm {
  name: string;
}

export interface ChangePasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ConnectedAccount {
  providerId: ProviderId;
  label: string;
  connected: boolean;
  connectedAt: IsoDateString | null;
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
