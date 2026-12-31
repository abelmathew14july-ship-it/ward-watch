import { beforeEach, describe, expect, it, vi } from 'vitest';

const { signInWithOAuth } = vi.hoisted(() => ({
  signInWithOAuth: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: vi.fn(async () => ({
    auth: { signInWithOAuth },
  })),
}));

vi.mock('@/lib/auth/route-protection', () => ({
  getAuthSiteUrl: () => 'http://localhost:3000',
  getSafeDashboardRoute: (path: string | null) => path ?? '/dashboard',
}));

import { POST } from '@/app/auth/sign-in/route';

describe('Google sign-in route', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('switches the browser to GET when redirecting to Supabase OAuth', async () => {
    signInWithOAuth.mockResolvedValue({
      data: { url: 'https://supabase.example/auth/v1/authorize?provider=google' },
      error: null,
    });

    const formData = new FormData();
    formData.set('next', '/dashboard');

    const response = await POST(
      new Request('http://localhost:3000/auth/sign-in', {
        method: 'POST',
        body: formData,
      }),
    );

    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe(
      'https://supabase.example/auth/v1/authorize?provider=google',
    );
  });

  it('switches to GET when returning sign-in errors to the page', async () => {
    signInWithOAuth.mockResolvedValue({
      data: { url: null },
      error: new Error('OAuth provider unavailable'),
    });

    const response = await POST(
      new Request('http://localhost:3000/auth/sign-in', {
        method: 'POST',
        body: new FormData(),
      }),
    );

    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe(
      'http://localhost:3000/sign-in?error=auth',
    );
  });
});
