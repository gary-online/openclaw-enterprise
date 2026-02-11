"use client";

import { Card, CardContent } from "@/components/ui/card";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <div className="mb-4 text-gray-400">{icon}</div>
        <h3 className="mb-2 text-lg font-semibold text-gray-900">{title}</h3>
        <p className="max-w-sm text-center text-sm text-gray-500">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}
