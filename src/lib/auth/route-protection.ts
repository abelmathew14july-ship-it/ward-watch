export const protectedRoutes = [
  '/dashboard',
  '/live-monitoring',
  '/map',
  '/wards',
  '/stations',
  '/alerts',
  '/responders',
  '/analytics',
  '/settings',
];

export function isProtectedRoute(pathname: string) {
  return protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function getSignInRedirect(pathname: string) {
  return `/sign-in?next=${encodeURIComponent(pathname)}`;
}
