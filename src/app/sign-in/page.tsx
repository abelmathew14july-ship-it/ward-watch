import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const safeNext =
    params.next && params.next.startsWith('/') && !params.next.startsWith('//')
      ? params.next
      : '/dashboard';
  let user = null;

  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    // The sign-in page remains usable when environment variables are not configured.
  }

  if (user) {
    redirect(safeNext);
  }

  return (
    <main className="grid min-h-screen place-items-center px-6">
      <section className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-white p-8 shadow-sm">
        <div className="mb-6">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
            Ward Watch
          </span>
          <h1 className="mt-2 text-3xl font-semibold">Sign in</h1>
          <p className="mt-2 text-[var(--muted)]">
            Use your approved Google account to continue.
          </p>
          {params.error ? (
            <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="alert">
              Google sign-in could not be completed. Check the Supabase provider, redirect URLs and environment settings.
            </p>
          ) : null}
        </div>
        <form action="/auth/sign-in" method="post">
          <input type="hidden" name="next" value={safeNext} />
          <button
            type="submit"
            className="flex min-h-12 w-full items-center justify-center rounded-lg bg-[var(--primary)] px-4 py-3 font-semibold text-white hover:bg-[var(--primary-strong)]"
          >
            Continue with Google
          </button>
        </form>
      </section>
    </main>
  );
}
