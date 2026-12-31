import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { getSignInRedirect, isProtectedRoute } from '@/lib/auth/route-protection';

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!isProtectedRoute(request.nextUrl.pathname)) {
    return response;
  }

  if (!url || !anonKey) {
    return NextResponse.redirect(new URL(getSignInRedirect(request.nextUrl.pathname), request.url));
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL(getSignInRedirect(request.nextUrl.pathname), request.url));
  }

  return response;
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/live-monitoring/:path*',
    '/flood-dam/:path*',
    '/landslide-guide/:path*',
    '/map/:path*',
    '/wards/:path*',
    '/stations/:path*',
    '/alerts/:path*',
    '/responders/:path*',
    '/analytics/:path*',
    '/settings/:path*',
  ],
};
