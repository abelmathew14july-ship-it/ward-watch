import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const formData = await request.formData();
  const next = String(formData.get('next') ?? '/dashboard');
  const safeNext = next.startsWith('/') ? next : '/dashboard';
  const supabase = await createSupabaseServerClient();
  const origin = new URL(request.url).origin;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
      queryParams: { prompt: 'select_account' },
    },
  });

  if (error || !data.url) {
    return NextResponse.redirect(new URL('/sign-in?error=auth', request.url));
  }

  return NextResponse.redirect(data.url);
}
