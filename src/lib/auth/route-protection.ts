export const protectedRoutes = [
  '/dashboard',
  '/live-monitoring',
  '/flood-dam',
  '/landslide-guide',
  '/map',
  '/wards',
  '/stations',
  '/alerts',
  '/responders',
  '/analytics',
  '/settings',
];

export function isProtectedRoute(pathname: string) {
  return protectedRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export function getSignInRedirect(pathname: string) {
  return `/sign-in?next=${encodeURIComponent(pathname)}`;
}

export function getSafeDashboardRoute(value: string | null | undefined) {
  if (!value) return '/dashboard';
  if (!value.startsWith('/') || value.startsWith('//')) return '/dashboard';
  if (value.includes('\n') || value.includes('\r')) return '/dashboard';
  return value;
}

export function getAuthSiteUrl(requestUrl: string) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL;
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        return url.origin;
      }
    } catch {
      // Fall back to the request origin below.
    }
  }

  return new URL(requestUrl).origin;
}
