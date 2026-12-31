'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const navItems = [
  ['Overview', '/dashboard'],
  ['Live Monitoring', '/live-monitoring'],
  ['Map View', '/map'],
  ['Wards', '/wards'],
  ['Stations', '/stations'],
  ['Alerts', '/alerts'],
  ['Responders', '/responders'],
  ['Analytics', '/analytics'],
  ['Settings', '/settings'],
] as const;

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside
        className={`${menuOpen ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-40 w-72 flex-col border-r border-[var(--border)] bg-white p-4 lg:static lg:flex lg:w-auto`}
      >
        <div className="flex h-16 items-center justify-between px-2">
          <Link href="/dashboard" className="text-lg font-bold text-[var(--primary)]">
            Ward Watch
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-lg border border-[var(--border)] lg:hidden"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
          >
            X
          </button>
        </div>
        <nav className="mt-2 space-y-1" aria-label="Dashboard navigation">
          {navItems.map(([label, href]) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                  active
                    ? 'bg-green-50 text-[var(--primary)]'
                    : 'text-[var(--muted)] hover:bg-[var(--surface-muted)]'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {menuOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation overlay"
        />
      ) : null}

      <main className="min-w-0">
        <header className="sticky top-0 z-20 flex min-h-16 items-center gap-3 border-b border-[var(--border)] bg-white px-4 md:px-6">
          <button
            type="button"
            className="grid h-10 w-10 flex-none place-items-center rounded-lg border border-[var(--border)] lg:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
          >
            Menu
          </button>
          <div className="hidden min-w-28 text-sm font-semibold md:block">Dashboard</div>
          <label className="ml-auto hidden md:block">
            <span className="sr-only">Select ward</span>
            <select className="min-h-11 rounded-lg border border-[var(--border)] bg-white px-3" defaultValue="">
              <option value="" disabled>All wards</option>
              <option value="placeholder">No wards configured</option>
            </select>
          </label>
          <label className="hidden lg:block">
            <span className="sr-only">Search</span>
            <input
              type="search"
              placeholder="Search"
              className="min-h-11 w-48 rounded-lg border border-[var(--border)] px-3"
            />
          </label>
          <button type="button" className="grid h-11 w-11 flex-none place-items-center rounded-full border border-[var(--border)]" aria-label="Notifications">
            !
          </button>
          <button type="button" className="hidden h-11 items-center gap-2 rounded-full border border-[var(--border)] px-3 sm:flex" aria-label="Profile">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-green-100 text-xs font-bold">WW</span>
            <span className="hidden md:inline">Profile</span>
          </button>
          <form action="/auth/sign-out" method="post" className="hidden sm:block">
            <button type="submit" className="min-h-11 rounded-lg border border-[var(--border)] px-3 text-sm font-semibold">
              Sign out
            </button>
          </form>
        </header>
        <div className="p-4 md:p-6">{children}</div>
      </main>
    </div>
  );
}
