import { authifyNavLinks } from "@/features/auth/lib/utils";
import { SidebarNavMenuGroup } from "@/components/shared/sidebar-nav-menu-group";
import { Item } from "@/types";

export async function AuthenticatedNav({
  items,
  className,
}: {
  items: Item[];
  className?: string;
}) {
  // Logic is encapsulated here
  const filteredItems = await authifyNavLinks(items);

  return <SidebarNavMenuGroup items={filteredItems} className={className} />;
}
