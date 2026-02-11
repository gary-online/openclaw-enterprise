import { KanbanSquare } from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";

export default function PipelinePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">CRM Pipeline</h1>
        <p className="text-sm text-gray-500">
          Track deals and contacts synced from HubSpot
        </p>
      </div>

      <EmptyState
        icon={<KanbanSquare className="h-10 w-10" />}
        title="Pipeline coming soon"
        description="A Kanban view of your HubSpot deals will appear here, with Atomik's activity notes on each."
      />
    </div>
  );
}
