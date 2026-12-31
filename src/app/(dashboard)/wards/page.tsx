import { EmptyState } from '@/components/ui';

export default function WardsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Wards</h1>
      <EmptyState title="No wards" description="Ward management is available after database setup." />
    </div>
  );
}
