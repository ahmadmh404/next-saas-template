import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList } from "@/components/ui/tabs";
import { ReactNode, Suspense } from "react";
import { SettingsTabTrigger } from "./settings-tab-trigger";
import { SectionHeader } from "./settings-section-header";
import { IconType } from "react-icons/lib";

export type tabItem = {
  value: string;
  icon: IconType;
  label: string;
};

export type SectionItem = {
  title: string;
  description: string;
  value: string;
  section: ReactNode;
  fallback?: ReactNode;
};

interface SettingsDialogProps {
  children: ReactNode;
  title: string;
  navTitle: string;
  navItems: tabItem[];
  sections: SectionItem[];
}

export function SettingsDialog({
  children,
  title,
  navTitle,
  navItems,
  sections,
}: SettingsDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="w-full md:max-w-6xl p-0 overflow-hidden h-162.5 flex flex-col gap-0">
        <DialogHeader>
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <DialogDescription className="sr-only" />
        </DialogHeader>

        <Tabs defaultValue="profile" className="h-full">
          <div className="flex h-full">
            {/* Sidebar Nav */}
            <aside className="w-60 h-full border-r bg-muted/30 p-4 flex flex-col gap-4">
              <div className="px-2">
                <h2 className="text-sm font-semibold text-muted-foreground">
                  {navTitle}
                </h2>
              </div>

              <TabsList className="flex flex-col bg-transparent h-auto items-stretch gap-1">
                {navItems.map((item) => (
                  <SettingsTabTrigger
                    key={item.value}
                    value={item.value}
                    icon={<item.icon className="h-4 w-4" />}
                    label={item.label}
                  />
                ))}
              </TabsList>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto p-8">
              {sections.map((section) => (
                <TabsContent
                  key={section.value}
                  value={section.value}
                  className="m-0 space-y-6"
                >
                  <SectionHeader
                    title={section.title}
                    description={section.description}
                  />

                  <Suspense fallback={section.fallback}>
                    {section.section}
                  </Suspense>
                </TabsContent>
              ))}
            </main>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
