"use client";

import type { NavigationItem } from "@/types";
import { SidebarMenuButton, SidebarMenuItem } from "../ui/sidebar";
import { useNavigationStore } from "@/lib/store";

interface NavigationItemProps {
  item: NavigationItem;
}

export function NavigationItem({ item }: NavigationItemProps) {
  const { currentView, setCurrentView } = useNavigationStore();

  return (
    <SidebarMenuItem key={item.view} className={item.className}>
      <SidebarMenuButton
        isActive={currentView === item.view}
        onClick={() => setCurrentView(item.view)}
      >
        {item.icon}
        <span>{item.title}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
