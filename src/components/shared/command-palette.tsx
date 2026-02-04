"use client";

import { useEffect } from "react";
import {
  Building2,
  Users,
  Shield,
  Settings,
  CreditCard,
  User,
  LayoutDashboard,
  FileText,
  Key,
  Bell,
  Plus,
  Search,
  Moon,
  Sun,
  LogOut,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useNavigationStore, useAuthStore } from "@/lib/store";

const navigationCommands = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    view: "dashboard",
    shortcut: "D",
  },
  { title: "Members", icon: Users, view: "members", shortcut: "M" },
  { title: "Permissions", icon: Shield, view: "permissions", shortcut: "P" },
  { title: "Audit Logs", icon: FileText, view: "audit", shortcut: "A" },
  {
    title: "Organization Settings",
    icon: Building2,
    view: "org-settings",
    shortcut: "O",
  },
  { title: "Billing", icon: CreditCard, view: "billing", shortcut: "B" },
  { title: "API Keys", icon: Key, view: "api-keys", shortcut: "K" },
  { title: "Notifications", icon: Bell, view: "notifications", shortcut: "N" },
  { title: "Profile", icon: User, view: "profile", shortcut: "U" },
];

const quickActions = [
  { title: "Invite Member", icon: Plus, action: "invite" },
  { title: "Create API Key", icon: Key, action: "create-key" },
  { title: "Search", icon: Search, action: "search" },
];

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, setCurrentView } =
    useNavigationStore();
  const { logout } = useAuthStore();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  const handleSelect = (view: string) => {
    setCurrentView(view);
    setCommandPaletteOpen(false);
  };

  const handleAction = (action: string) => {
    switch (action) {
      case "invite":
        setCurrentView("members");
        break;
      case "create-key":
        setCurrentView("api-keys");
        break;
      case "search":
        // Keep palette open for search
        return;
      default:
        break;
    }
    setCommandPaletteOpen(false);
  };

  return (
    <CommandDialog
      open={commandPaletteOpen}
      onOpenChange={setCommandPaletteOpen}
      title="Command Palette"
      description="Search for commands, navigate, or perform quick actions"
    >
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Quick Actions">
          {quickActions.map((action) => (
            <CommandItem
              key={action.action}
              onSelect={() => handleAction(action.action)}
            >
              <action.icon className="mr-2 h-4 w-4" />
              {action.title}
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Navigation">
          {navigationCommands.map((command) => (
            <CommandItem
              key={command.view}
              onSelect={() => handleSelect(command.view)}
            >
              <command.icon className="mr-2 h-4 w-4" />
              {command.title}
              <CommandShortcut>{command.shortcut}</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Account">
          <CommandItem onSelect={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Log out
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
