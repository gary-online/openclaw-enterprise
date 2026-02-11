import { Calendar, AlertTriangle, Activity } from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";

export default function BriefingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Morning Briefing</h1>
        <p className="text-sm text-gray-500">
          Your daily overview from Atomik
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <EmptyState
          icon={<Calendar className="h-10 w-10" />}
          title="Today's Schedule"
          description="Your calendar events and meetings will appear here once connected to Google Calendar."
        />
        <EmptyState
          icon={<AlertTriangle className="h-10 w-10" />}
          title="Urgent Items"
          description="Flagged emails, overdue tasks, and items needing your attention will show here."
        />
        <EmptyState
          icon={<Activity className="h-10 w-10" />}
          title="Bot Activity"
          description="A summary of what Atomik handled overnight — emails triaged, CRM updated, and more."
        />
      </div>
    </div>
  );
}
