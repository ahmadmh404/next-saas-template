"use client";

import { Sparkles } from "lucide-react";
import { SidebarGroup } from "../ui/sidebar";
import {
  useAuthStore,
  useNavigationStore,
  useOnboardingStore,
} from "@/lib/store";

export function QuestProgress() {
  const { showOnboarding, currentQuestIndex, completeQuest, quests } =
    useOnboardingStore();
  const { setCurrentView } = useNavigationStore();

  const completedQuests = currentQuestIndex;
  const totalQuests = quests.length - 1;

  return (
    <>
      {/* Quest Progress */}
      {showOnboarding && completedQuests < totalQuests && (
        <SidebarGroup>
          <button
            onClick={() => setCurrentView("onboarding")}
            className="mx-2 flex items-center gap-3 rounded-lg bg-primary/10 p-3 transition-colors hover:bg-primary/20"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-xs font-medium text-sidebar-foreground">
                Getting Started
              </p>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-1.5 flex-1 rounded-full bg-sidebar-border">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{
                      width: `${(completedQuests / totalQuests) * 100}%`,
                    }}
                  />
                </div>
                <span className="text-xs text-muted-foreground">
                  {completedQuests}/{totalQuests}
                </span>
              </div>
            </div>
          </button>
        </SidebarGroup>
      )}
    </>
  );
}
