import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DashboardShell } from '@/components/dashboard-shell';
import { DashboardPage } from '@/components/dashboard-page';

afterEach(cleanup);

vi.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: ReactNode;
    onClick?: () => void;
    className?: string;
    'aria-current'?: 'page';
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe('dashboard shell', () => {
  it('provides navigable pages and applies the ward filter to page content', () => {
    render(
      <DashboardShell>
        <DashboardPage page="overview" />
      </DashboardShell>,
    );

    expect(screen.getByRole('link', { name: 'Live Monitoring' })).toHaveAttribute(
      'href',
      '/live-monitoring',
    );
    expect(screen.getByRole('link', { name: 'Flood & Dam' })).toHaveAttribute('href', '/flood-dam');
    expect(screen.getByRole('link', { name: 'Landslide & Safety' })).toHaveAttribute(
      'href',
      '/landslide-guide',
    );
    expect(screen.getByRole('link', { name: 'Map View' })).toHaveAttribute('href', '/map');
    expect(screen.getByText('Puthenvelikkara North')).toBeVisible();

    fireEvent.change(screen.getByRole('combobox', { name: 'Filter by ward' }), {
      target: { value: 'ward-cn' },
    });

    expect(screen.getByText('Chendamangalam East')).toBeVisible();
    expect(screen.queryByText('Puthenvelikkara North')).not.toBeInTheDocument();
  });

  it('exposes all seven page-state previews in a labeled control', () => {
    render(
      <DashboardShell>
        <DashboardPage page="overview" />
      </DashboardShell>,
    );

    const stateControl = screen.getByRole('combobox', { name: 'Preview page state' });
    expect(stateControl).toHaveValue('success');
    fireEvent.change(stateControl, { target: { value: 'offline' } });
    expect(screen.getByText(/Offline preview/)).toBeVisible();
  });
});
