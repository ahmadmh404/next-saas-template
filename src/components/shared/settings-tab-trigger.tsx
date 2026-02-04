import { TabsTrigger } from "@/components/ui/tabs";

export function SettingsTabTrigger({
  value,
  icon,
  label,
}: {
  value: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <TabsTrigger
      value={value}
      className="justify-start gap-3 px-3 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
    >
      {icon}
      <span className="text-sm font-medium">{label}</span>
    </TabsTrigger>
  );
}
