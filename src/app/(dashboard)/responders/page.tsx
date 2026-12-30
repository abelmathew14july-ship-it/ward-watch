import { EmptyState } from '@/components/ui';

export default function RespondersPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Responders</h1>
      <EmptyState title="No responders" description="Responder management is not included in this foundation task." />
    </div>
  );
}
