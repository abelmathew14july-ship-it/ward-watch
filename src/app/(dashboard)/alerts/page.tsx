import { EmptyState } from '@/components/ui';

export default function AlertsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Alerts</h1>
      <EmptyState title="No alerts" description="Alert history will be connected in later tasks." />
    </div>
  );
}
