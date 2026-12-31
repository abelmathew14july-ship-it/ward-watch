import { EmptyState } from '@/components/ui';

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Analytics</h1>
      <EmptyState title="No analytics" description="Historical analytics will be connected in later tasks." />
    </div>
  );
}
