"use client";

import { Search, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/shared/app-sidebar-view";
import { CommandPalette } from "@/components/shared/command-palette";
import {
  useNavigationStore,
  useNotificationStore,
  useAuthStore,
  usePlatformStore,
} from "@/lib/store";

// Views
import { DashboardView } from "@/components/views/dashboard-view";
import { OnboardingView } from "@/components/views/onboarding-view";
import { AuthView } from "@/components/views/auth-view";
import { MembersView } from "@/components/views/members-view";
import { PermissionsView } from "@/components/views/permissions-view";
import { AuditView } from "@/components/views/audit-view";
import { OrgSettingsView } from "@/components/views/org-settings-view";
import { BillingView } from "@/components/views/billing-view";
import { ApiKeysView } from "@/components/views/api-keys-view";
import { ProfileView } from "@/components/views/profile-view";
import { NotificationsView } from "@/components/views/notifications-view";
import { SuperAdminDashboard } from "@/components/views/super-admin-dashboard";
import { OrganizationsView } from "@/components/views/departments-view";
import { PlatformUsersView } from "@/components/views/platform-users-view";
import { PlatformAuditView } from "@/components/views/platform-audit-view";
import type React from "react";

// Organization-level views
const orgViewComponents: Record<string, React.ComponentType> = {
  dashboard: DashboardView,
  onboarding: OnboardingView,
  members: MembersView,
  permissions: PermissionsView,
  audit: AuditView,
  "org-settings": OrgSettingsView,
  billing: BillingView,
  "api-keys": ApiKeysView,
  profile: ProfileView,
  notifications: NotificationsView,
};

// Platform-level views (Super Admin)
const platformViewComponents: Record<string, React.ComponentType> = {
  "super-admin-dashboard": SuperAdminDashboard,
  departments: OrganizationsView,
  "platform-users": PlatformUsersView,
  "platform-audit": PlatformAuditView,
  profile: ProfileView,
};

export function AppShell() {
  const { currentView, setCommandPaletteOpen, setCurrentView } =
    useNavigationStore();
  const { notifications } = useNotificationStore();
  const { isAuthenticated, user, currentOrganizationId, isSuperAdmin } =
    useAuthStore();
  const { getOrganization } = usePlatformStore();

  const unreadCount = notifications.filter((n) => !n.read).length;
  const isSuper = isSuperAdmin();
  const currentOrg = currentOrganizationId
    ? getOrganization(currentOrganizationId)
    : null;

  // Determine which view to show based on context
  let CurrentViewComponent: React.ComponentType;

  if (!currentOrganizationId && isSuper) {
    // Super admin viewing platform
    CurrentViewComponent =
      platformViewComponents[currentView] || SuperAdminDashboard;
  } else {
    // Viewing department
    CurrentViewComponent = orgViewComponents[currentView] || DashboardView;
  }

  // Show auth view if not authenticated
  if (!isAuthenticated) {
    return <AuthView />;
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="flex flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/60`">
          <div className="flex items-center gap-4">
            <SidebarTrigger className="md:hidden" />

            {/* Breadcrumb / Context */}
            <div className="hidden items-center gap-2 text-sm sm:flex">
              {isSuper && !currentOrganizationId && (
                <Badge
                  variant="outline"
                  className="border-primary/50 bg-primary/10 text-primary"
                >
                  Platform Admin
                </Badge>
              )}
              {currentOrg && (
                <div className="flex items-center gap-2">
                  <div
                    className="h-5 w-5 rounded text-[10px] font-bold text-white flex items-center justify-center"
                    style={{ backgroundColor: currentOrg.primaryColor }}
                  >
                    {currentOrg.name.charAt(0)}
                  </div>
                  <span className="font-medium text-foreground">
                    {currentOrg.name}
                  </span>
                </div>
              )}
            </div>

            <Button
              variant="outline"
              className="hidden w-64 justify-start text-muted-foreground sm:flex bg-transparent"
              onClick={() => setCommandPaletteOpen(true)}
            >
              <Search className="mr-2 h-4 w-4" />
              <span>Search...</span>
              <kbd className="pointer-events-none ml-auto hidden h-5 select-none items-center gap-1 rounded border border-border bg-secondary px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:flex">
                <span className="text-xs">⌘</span>K
              </kbd>
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => setCurrentView("notifications")}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-primary p-0 text-xs text-primary-foreground">
                  {unreadCount}
                </Badge>
              )}
            </Button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">
          <CurrentViewComponent />
        </main>
      </SidebarInset>

      <CommandPalette />
    </SidebarProvider>
  );
}
