'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { DashboardProvider, useDashboardContext } from '@/components/dashboard-context';

const navItems = [
  { label: 'Overview', href: '/dashboard' },
  { label: 'Live Monitoring', href: '/live-monitoring' },
  { label: 'Flood & Dam', href: '/flood-dam' },
  { label: 'Landslide & Safety', href: '/landslide-guide' },
  { label: 'Map View', href: '/map' },
  { label: 'Wards', href: '/wards' },
  { label: 'Stations', href: '/stations' },
  { label: 'Alerts', href: '/alerts' },
  { label: 'Responders', href: '/responders' },
  { label: 'Analytics', href: '/analytics' },
  { label: 'Settings', href: '/settings' },
] as const;

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <DashboardProvider>
      <DashboardLayout>{children}</DashboardLayout>
    </DashboardProvider>
  );
}

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const {
    snapshot,
    selectedWardId,
    setSelectedWardId,
    viewState,
    setViewState,
    searchQuery,
    setSearchQuery,
  } = useDashboardContext();
  const currentPage =
    navItems.find(({ href }) => pathname === href || pathname.startsWith(`${href}/`))?.label ??
    'Dashboard';

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside
        className={`${menuOpen ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-40 w-72 flex-col border-r border-[var(--border)] bg-[var(--primary-dark)] p-4 text-white lg:static lg:flex lg:w-auto`}
      >
        <div className="flex h-16 items-center justify-between px-2">
          <Link href="/dashboard" className="text-lg font-bold tracking-tight text-white">
            Ward Watch <span className="text-xs font-medium text-slate-300">FIELD DESK</span>
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-lg border border-white/20 lg:hidden"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <p className="px-3 pb-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-300">
          Monitoring
        </p>
        <nav className="space-y-1" aria-label="Dashboard navigation">
          {navItems.map(({ label, href }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? 'bg-white text-[var(--primary-dark)]' : 'text-slate-200 hover:bg-white/10 hover:text-white'}`}
                aria-current={active ? 'page' : undefined}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto rounded-xl border border-white/15 bg-white/5 p-3 text-xs text-slate-200">
          <p className="font-semibold text-white">Fixture environment</p>
          <p className="mt-1">Sample values only. No live stations connected.</p>
        </div>
      </aside>

      {menuOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation overlay"
        />
      ) : null}

      <main className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-white/95 px-4 py-3 backdrop-blur md:px-6">
          <div className="flex min-h-11 items-center gap-3">
            <button
              type="button"
              className="grid h-10 w-10 flex-none place-items-center rounded-lg border border-[var(--border)] lg:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation"
            >
              <span aria-hidden="true">☰</span>
            </button>
            <div className="min-w-0">
              <p className="hidden text-xs font-medium uppercase tracking-wide text-[var(--muted)] md:block">
                Ward Watch / Dashboard
              </p>
              <p className="truncate text-sm font-semibold">{currentPage}</p>
            </div>
            <label className="ml-auto hidden md:block">
              <span className="sr-only">Filter by ward</span>
              <select
                aria-label="Filter by ward"
                value={selectedWardId}
                onChange={(event) => setSelectedWardId(event.target.value)}
                className="min-h-11 max-w-52 rounded-lg border border-[var(--border)] bg-white px-3 text-sm"
              >
                <option value="all">All wards</option>
                {snapshot.wards.map((ward) => (
                  <option key={ward.id} value={ward.id}>
                    {ward.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="hidden xl:block">
              <span className="sr-only">Search dashboard data</span>
              <input
                aria-label="Search dashboard data"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search stations, alerts..."
                className="min-h-11 w-52 rounded-lg border border-[var(--border)] px-3 text-sm"
              />
            </label>
            <form action="/auth/sign-out" method="post" className="hidden sm:block">
              <button
                type="submit"
                className="min-h-11 rounded-lg border border-[var(--border)] px-3 text-sm font-semibold hover:bg-[var(--surface-muted)]"
              >
                Sign out
              </button>
            </form>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
            <p className="text-xs font-semibold text-[var(--muted)]">
              FIXTURE DATA · SIMULATED · NOT A LIVE WARNING SYSTEM
            </p>
            <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted)]">
              <span>Preview page state</span>
              <select
                aria-label="Preview page state"
                value={viewState}
                onChange={(event) => setViewState(event.target.value as typeof viewState)}
                className="min-h-10 rounded-lg border border-[var(--border)] bg-white px-2 text-xs text-[var(--foreground)]"
              >
                <option value="success">Success</option>
                <option value="loading">Loading</option>
                <option value="empty">Empty</option>
                <option value="error">Error</option>
                <option value="offline">Offline</option>
                <option value="stale">Stale data</option>
                <option value="permission-denied">Permission denied</option>
              </select>
            </label>
          </div>
        </header>
        <div className="mx-auto w-full max-w-[1600px] p-4 md:p-6 xl:p-8">{children}</div>
      </main>
    </div>
  );
}
