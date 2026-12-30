import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <section className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-red-50 text-2xl" aria-hidden="true">
          !
        </div>
        <h1 className="text-2xl font-semibold">Access denied</h1>
        <p className="mt-2 text-[var(--muted)]">
          You do not have permission to view this page.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--primary)] px-4 py-2 font-semibold text-white"
        >
          Return to dashboard
        </Link>
      </section>
    </main>
  );
}
