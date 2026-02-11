import { Settings } from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500">
          Configure your Atomik workspace
        </p>
      </div>

      <EmptyState
        icon={<Settings className="h-10 w-10" />}
        title="Workspace settings"
        description="Edit your AI personality, tools, and preferences. This will update your workspace files (SOUL.md, TOOLS.md, etc.)."
      />
    </div>
  );
}
