import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DashboardPage } from '@/components/dashboard-page';
import { DashboardProvider } from '@/components/dashboard-context';

afterEach(cleanup);

describe('flood and dam page', () => {
  it('shows a test-only risk preview, capacity gauge, flows and simulation-only charts', () => {
    render(
      <DashboardProvider>
        <DashboardPage page="flood-dam" />
      </DashboardProvider>,
    );

    expect(screen.getByText(/Test-only Flood and dam preview/)).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Alert', level: 2 })).toBeVisible();
    expect(
      screen.getByRole('progressbar', { name: 'Test reservoir storage used' }),
    ).toHaveAttribute('value', '88');
    expect(screen.getByText('Inflow')).toBeVisible();
    expect(screen.getByText('Outflow')).toBeVisible();
    expect(screen.getByText(/simulated arithmetic only/)).toBeVisible();
    expect(screen.getByRole('img', { name: /Rainfall · last 24 hours/ })).toBeVisible();
    expect(screen.getByText(/No live data feed is connected/)).toBeVisible();
  });
});

describe('landslide and emergency guide page', () => {
  it('labels map and camp details as fictional and keeps camp actions disabled', () => {
    render(
      <DashboardProvider>
        <DashboardPage page="landslide-guide" />
      </DashboardProvider>,
    );

    expect(screen.getByLabelText('Landslide TEST ONLY risk preview')).toBeVisible();
    expect(screen.getByText('Fictional Hillview Community School')).toBeVisible();
    expect(screen.getByText(/Test distance: 2.4 km/)).toBeVisible();
    expect(
      screen.getAllByRole('button', { name: /Directions unavailable for fictional/ })[0],
    ).toBeDisabled();
    expect(
      screen.getAllByRole('button', { name: /Call unavailable for fictional/ })[0],
    ).toBeDisabled();
    expect(screen.getByText(/not safe zones/)).toBeVisible();
    expect(screen.getByText(/not geographic, surveyed, or safe-route data/)).toBeVisible();
  });

  it('provides requested emergency contact links and an interactive go-bag checklist', () => {
    render(
      <DashboardProvider>
        <DashboardPage page="landslide-guide" />
      </DashboardProvider>,
    );

    expect(screen.getByRole('link', { name: 'Call 112, Emergency' })).toHaveAttribute(
      'href',
      'tel:112',
    );
    expect(
      screen.getByRole('link', { name: 'Call 1077, District Emergency Operations Centre' }),
    ).toHaveAttribute('href', 'tel:1077');
    expect(screen.getByRole('link', { name: 'Call 101, Fire & Rescue' })).toHaveAttribute(
      'href',
      'tel:101',
    );

    const checklist = screen.getByRole('group', { name: 'Important documents' });
    const documentCheck = within(checklist).getByRole('checkbox', { name: 'Aadhaar card' });
    fireEvent.click(documentCheck);
    expect(documentCheck).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('1 of 16 items checked');
  });

  it('marks unavailable tilt readings as unavailable rather than zero', () => {
    render(
      <DashboardProvider>
        <DashboardPage page="landslide-guide" />
      </DashboardProvider>,
    );

    expect(screen.getByText('Ground tilt / movement')).toBeVisible();
    expect(screen.getByText('Tilt sensor not configured; missing is not zero')).toBeVisible();
    expect(screen.getByText('Unavailable')).toBeVisible();
  });
});
