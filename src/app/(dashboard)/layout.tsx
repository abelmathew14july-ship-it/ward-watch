import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/dashboard-shell';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect('/sign-in');
  } catch {
    redirect('/sign-in');
  }

  return <DashboardShell>{children}</DashboardShell>;
}
