import { EmptyState } from '@/components/ui';

export default function MapPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Map View</h1>
      <EmptyState title="Map unavailable" description="Station locations will appear after data setup." />
    </div>
  );
}
