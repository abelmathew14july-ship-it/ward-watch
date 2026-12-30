import { EmptyState } from '@/components/ui';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <EmptyState title="No settings configured" description="Application settings will be added in later tasks." />
    </div>
  );
}
