import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getAuthSiteUrl, getSafeDashboardRoute } from '@/lib/auth/route-protection';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const next = getSafeDashboardRoute(
      typeof formData.get('next') === 'string'
        ? String(formData.get('next'))
        : '/dashboard',
    );
    const supabase = await createSupabaseServerClient();
    const origin = getAuthSiteUrl(request.url);

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
        queryParams: { prompt: 'select_account' },
      },
    });

    if (error || !data.url) {
      return NextResponse.redirect(new URL('/sign-in?error=auth', request.url), {
        status: 303,
      });
    }

    return NextResponse.redirect(data.url, { status: 303 });
  } catch {
    return NextResponse.redirect(new URL('/sign-in?error=auth', request.url), {
      status: 303,
    });
  }
}
