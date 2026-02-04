"use client";

import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "../ui/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Item } from "@/types";

type Props = {
  items: Item[];
  className?: string;
};

export function SidebarNavMenuGroup({ items, className = "" }: Props) {
  const pathname = usePathname();

  return (
    <SidebarGroup className={className}>
      <SidebarMenu>
        {items.map((item, key) => (
          <SidebarMenuItem key={key}>
            <SidebarMenuButton asChild isActive={pathname === item.href}>
              <Link href={item.href}>
                {item.icon}
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
