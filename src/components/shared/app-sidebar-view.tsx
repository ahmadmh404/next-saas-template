import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { OrganizationSwitcher } from "@/components/shared/department-switcher";
import {
  getCurrentOrganization,
  getCurrentUser,
  isSuperAdmin,
} from "@/lib/auth";
import {
  orgMainNavItems,
  orgSettingsNavItems,
  superAdminNavItems,
} from "@/constants";
import { notFound } from "next/navigation";
import { NavigationItem } from "./navigation-item";
import { OrganizationSwitcherItem } from "@/features/department/components/accessible-department-item";
import { SidebarUserButton } from "../users/sidebar-user-button";

export async function AppSidebar() {
  const [{ user }, { orgId }, { superAdmin }] = await Promise.all([
    await getCurrentUser({ allData: true }),
    await getCurrentOrganization({ allData: false }),
    await isSuperAdmin(),
  ]);

  if (orgId == null || user == null) return notFound();

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="p-4">
        {/* Organization Switcher */}
        <OrganizationSwitcher />
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        {/* Super Admin Navigation (when no org selected) */}
        <SuperAdminNavigation isSuperAdmin={superAdmin ?? false} />

        {/* Organization Navigation (when org is selected) */}
        <OrganizationNavigation />

        {/* Back to Platform (for super admin when in org) */}
        <SuperAdminBackNavigation />
      </SidebarContent>

      <SidebarFooter className="p-2">
        <SidebarUserButton />
      </SidebarFooter>
    </Sidebar>
  );
}

// super admin navigation when no normal org is selected.
async function SuperAdminNavigation({
  isSuperAdmin,
}: {
  isSuperAdmin: boolean;
}) {
  const { department } = await getCurrentOrganization({ allData: true });

  if (isSuperAdmin && department != null && department.type === "system") {
    return (
      <SidebarGroup>
        <SidebarGroupLabel>Platform</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {superAdminNavItems.map((item) => (
              <NavigationItem key={item.title} item={item} />
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  }
}

// normal department navigation when it's selected.
async function OrganizationNavigation() {
  const { department } = await getCurrentOrganization({ allData: true });

  if (department != null && department.type !== "system") {
    return (
      <>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {orgMainNavItems.map((item) => (
                <NavigationItem key={item.title} item={item} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Settings</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {orgSettingsNavItems.map((item) => (
                <NavigationItem key={item.title} item={item} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </>
    );
  }
}

// sidebar group section to show a button to go back to the system department view.
async function SuperAdminBackNavigation() {
  const { department } = await getCurrentOrganization({ allData: true });

  if (department != null && department.type !== "system") {
    return (
      <SidebarGroup>
        <SidebarGroupContent>
          <SidebarMenu>
            <OrganizationSwitcherItem back />
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  }
}
