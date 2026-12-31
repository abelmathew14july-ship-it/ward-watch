import { EmptyState } from '@/components/ui';

export default function LiveMonitoringPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Live Monitoring</h1>
      <EmptyState title="No live monitoring data" description="Live station readings have not been connected yet." />
    </div>
  );
}
