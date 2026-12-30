import { describe, expect, it } from 'vitest';
import {
  getSignInRedirect,
  isProtectedRoute,
} from '@/lib/auth/route-protection';

describe('route protection', () => {
  it('protects dashboard routes and nested paths', () => {
    expect(isProtectedRoute('/dashboard')).toBe(true);
    expect(isProtectedRoute('/stations/123')).toBe(true);
  });

  it('allows public routes', () => {
    expect(isProtectedRoute('/')).toBe(false);
    expect(isProtectedRoute('/sign-in')).toBe(false);
  });

  it('creates a safe sign-in redirect', () => {
    expect(getSignInRedirect('/alerts')).toBe('/sign-in?next=%2Falerts');
  });
});
