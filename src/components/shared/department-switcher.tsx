import {
  departmentsMembers,
  departmentSettings,
  departments,
  users,
} from "@/drizzle/schema";
import { Check, ChevronDown, Globe, Plus } from "lucide-react";
import { Avatar } from "./avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { db } from "@/drizzle/db";
import { eq } from "drizzle-orm";
import { cacheTag } from "next/cache";
import { ScrollArea } from "../ui/scroll-area";
import { getUserAccessibleOrgsTag } from "@/features/users/db/cache";
import { Suspense } from "react";
import { OrganizationSwitcherItem } from "@/features/department/components/accessible-department-item";

import {
  getCurrentOrganization,
  getCurrentUser,
  isSuperAdmin,
} from "@/lib/auth";

export function OrganizationSwitcher() {
  return (
    <Suspense>
      <OrganizationSwitcherSuspense />
    </Suspense>
  );
}

async function OrganizationSwitcherSuspense() {
  const [{ user }, { department }, { superAdmin }] = await Promise.all([
    await getCurrentUser({ allData: true }),
    await getCurrentOrganization({ allData: true }),
    await isSuperAdmin(),
  ]);

  if (user == null) return null;

  console.log("is super admin: ", superAdmin);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex w-full items-center gap-3 rounded-lg p-2 transition-colors hover:bg-sidebar-accent">
          {department ? (
            <div className="flex justify-start items-center gap-3">
              <Avatar
                src={department.image}
                name={department.name}
                size={"md"}
                className="rounded-lg object-cover"
              />

              <span className="text-sm text-left font-semibold text-sidebar-foreground">
                {department.name}
              </span>
            </div>
          ) : (
            <>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                <Globe className="h-4 w-4" />
              </div>
              <div className="flex flex-1 flex-col text-left">
                <span className="text-sm font-semibold text-sidebar-foreground">
                  Platform Admin
                </span>
                <span className="text-xs text-muted-foreground">
                  Super Admin View
                </span>
              </div>
            </>
          )}
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="border-none w-64">
        {superAdmin && (
          <>
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Platform
            </DropdownMenuLabel>
            <DropdownMenuItem
              // onClick={() => handleOrgSwitch(null)}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded bg-primary text-primary-foreground">
                  <Globe className="h-3 w-3" />
                </div>
                <span>Platform Admin</span>
              </div>
              {/* Current Org Id */}
              {!department && <Check className="h-4 w-4 text-primary" />}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Organizations
        </DropdownMenuLabel>

        <Suspense>
          <UserAccessibleOrganizations
            userId={user.id}
            orgId={department ? department.id : null}
            isSuperAdmin={superAdmin || false}
          />
        </Suspense>
        {superAdmin && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Plus className="mr-2 h-4 w-4" />
              Create Organization
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface UserAccessibleOrganizationsProps {
  userId: string;
  orgId: string | null;
  isSuperAdmin: boolean;
}

async function UserAccessibleOrganizations({
  userId,
  orgId,
  isSuperAdmin,
}: UserAccessibleOrganizationsProps) {
  const accessibleOrgs = await getUserAccessibleOrganizations(
    userId,
    orgId,
    isSuperAdmin,
  );

  if (accessibleOrgs == null) {
    return null;
  }

  return (
    <ScrollArea className="max-h-48">
      {accessibleOrgs.departments.map((org) => (
        <OrganizationSwitcherItem key={org.id} department={org} />
      ))}
    </ScrollArea>
  );
}

export type AccessibleOrganization = Pick<
  typeof departments.$inferSelect,
  "id" | "name"
> & {
  settings: Pick<typeof departmentSettings.$inferSelect, "primaryColor"> | null;
} & {
  members: Pick<typeof users.$inferSelect, "id">[];
};

type AccessibleOrgQueryReturnType = Promise<{
  departments: AccessibleOrganization[];
} | null>;

async function getUserAccessibleOrganizations(
  userId: string,
  departmentId: string | null,
  isSuper: boolean,
): AccessibleOrgQueryReturnType {
  "use cache";
  cacheTag(getUserAccessibleOrgsTag());

  // super admin case.
  if (isSuper && !departmentId) {
    return {
      departments: await db.query.departments.findMany({
        columns: { id: true, name: true },
        with: {
          members: { columns: { id: true } },
          settings: { columns: { primaryColor: true } },
        },
      }),
    };
  }

  if (departmentId) {
    return {
      departments: await db.query.departments.findMany({
        where: { id: departmentId },
        columns: { id: true, name: true },
        with: {
          settings: { columns: { primaryColor: true } },
          members: {
            columns: { id: true },
            where: { id: userId },
          },
        },
      }),
    };
  }

  return null;
}
