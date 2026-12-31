import { EmptyState } from '@/components/ui';

export default function StationsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Stations</h1>
      <EmptyState title="No stations" description="Station registration is not included in this foundation task." />
    </div>
  );
}
