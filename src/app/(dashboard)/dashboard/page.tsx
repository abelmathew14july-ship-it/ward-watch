import { Card, EmptyState, StatusBadge } from '@/components/ui';

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Ward Watch monitoring summary</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card><p className="text-sm text-[var(--muted)]">Stations</p><p className="mt-2 text-2xl font-semibold">--</p></Card>
        <Card><p className="text-sm text-[var(--muted)]">Active alerts</p><p className="mt-2 text-2xl font-semibold">--</p></Card>
        <Card><p className="text-sm text-[var(--muted)]">Wards</p><p className="mt-2 text-2xl font-semibold">--</p></Card>
        <Card><p className="text-sm text-[var(--muted)]">System status</p><div className="mt-2"><StatusBadge status="Pending setup" tone="neutral" /></div></Card>
      </div>
      <EmptyState title="No live readings" description="Data pages will appear after Task 02 and Task 03 are implemented." />
    </div>
  );
}
