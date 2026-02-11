import { Inbox } from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";

export default function InboxPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Inbox Triage</h1>
        <p className="text-sm text-gray-500">
          Review and approve Atomik's email drafts
        </p>
      </div>

      <EmptyState
        icon={<Inbox className="h-10 w-10" />}
        title="No items to review"
        description="When Atomik drafts email responses, they'll appear here for your approval before sending."
      />
    </div>
  );
}
