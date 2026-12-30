import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getSafeDashboardRoute } from '@/lib/auth/route-protection';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const safeNext = getSafeDashboardRoute(requestUrl.searchParams.get('next'));

  if (code) {
    try {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(new URL(safeNext, requestUrl.origin));
      }
    } catch {
      return NextResponse.redirect(new URL('/sign-in?error=callback', requestUrl.origin));
    }
  }

  return NextResponse.redirect(new URL('/sign-in?error=callback', requestUrl.origin));
}
