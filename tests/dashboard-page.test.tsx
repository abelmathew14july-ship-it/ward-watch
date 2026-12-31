import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DashboardPage } from '@/components/dashboard-page';
import { DashboardProvider, type DashboardViewState } from '@/components/dashboard-context';

afterEach(cleanup);

const pages = [
  ['overview', 'Overview'],
  ['live-monitoring', 'Live Monitoring'],
  ['flood-dam', 'Flood & Dam'],
  ['landslide-guide', 'Landslide & Safety'],
  ['map', 'Map View'],
  ['stations', 'Station Details'],
  ['alerts', 'Alert Management'],
  ['wards', 'Ward Management'],
  ['responders', 'Responder Management'],
  ['analytics', 'Analytics'],
  ['settings', 'Settings'],
] as const;

const states: Array<[DashboardViewState, RegExp]> = [
  ['loading', /Loading fixture data/],
  ['empty', /No data to display/],
  ['error', /Unable to load data/],
  ['success', /FIXTURE DATA/],
  ['offline', /Offline preview/],
  ['stale', /Stale data preview/],
  ['permission-denied', /Access restricted/],
];

describe.each(pages)('%s dashboard page', (page, title) => {
  it('renders the page title with fixture data', () => {
    render(
      <DashboardProvider>
        <DashboardPage page={page} />
      </DashboardProvider>,
    );

    expect(screen.getByRole('heading', { name: title, level: 1 })).toBeVisible();
    expect(screen.getByText('FIXTURE DATA · TEST ONLY')).toBeVisible();
  });

  it.each(states)('supports the %s state', (state, expectedText) => {
    render(
      <DashboardProvider initialViewState={state}>
        <DashboardPage page={page} />
      </DashboardProvider>,
    );

    expect(screen.getByText(expectedText)).toBeVisible();
  });
});

describe('dashboard fixture behavior', () => {
  it('filters station readings by ward', () => {
    render(
      <DashboardProvider initialWardId="ward-cn">
        <DashboardPage page="live-monitoring" />
      </DashboardProvider>,
    );

    expect(screen.getByText('WW-021')).toBeVisible();
    expect(screen.queryByText('Puthenvelikkara North')).not.toBeInTheDocument();
  });

  it('never labels a delayed station reading as live', () => {
    render(
      <DashboardProvider>
        <DashboardPage page="live-monitoring" />
      </DashboardProvider>,
    );

    const delayedRow = screen.getByRole('row', { name: /WW-021/ });
    expect(within(delayedRow).getByText('Delayed')).toBeVisible();
    expect(within(delayedRow).queryByText('Live sample')).not.toBeInTheDocument();
  });

  it('surfaces a sensor fault without substituting a safe reading', () => {
    render(
      <DashboardProvider>
        <DashboardPage page="stations" />
      </DashboardProvider>,
    );

    fireEvent.change(screen.getByRole('combobox', { name: 'Select station details' }), {
      target: { value: 'WW-008' },
    });

    expect(screen.getByText(/Soil moisture sensor not responding/)).toBeVisible();
    expect(screen.getByText('Unavailable · fault')).toBeVisible();
    expect(
      screen.getByRole('img', {
        name: /Soil moisture trend chart.*latest value Unavailable/,
      }),
    ).toBeVisible();
  });

  it('removes live labels from readings when the page is forced stale', () => {
    render(
      <DashboardProvider initialViewState="stale">
        <DashboardPage page="live-monitoring" />
      </DashboardProvider>,
    );

    expect(screen.queryByText('Live sample')).not.toBeInTheDocument();
    expect(screen.getAllByText(/Stale/).length).toBeGreaterThan(1);
  });

  it('hides responder contact details unless the fixture role is administrator', () => {
    const { rerender } = render(
      <DashboardProvider>
        <DashboardPage page="responders" />
      </DashboardProvider>,
    );

    expect(screen.queryByText(/TEST ONLY: \+91/)).not.toBeInTheDocument();
    expect(screen.getAllByText('Restricted to administrators')).toHaveLength(3);

    rerender(
      <DashboardProvider initialViewerRole="administrator">
        <DashboardPage page="responders" />
      </DashboardProvider>,
    );

    expect(screen.getAllByText(/TEST ONLY: \+91/)).toHaveLength(3);
  });

  it('shows text and icon station status on map markers and selects stations', () => {
    render(
      <DashboardProvider>
        <DashboardPage page="map" />
      </DashboardProvider>,
    );

    const activeMarker = screen.getByRole('button', {
      name: /Select station 14 \(WW-014\)/,
    });
    const offlineMarker = screen.getByRole('button', {
      name: /Select station 21 \(WW-021\)/,
    });
    const faultMarker = screen.getByRole('button', {
      name: /Select station 08 \(WW-008\)/,
    });

    expect(within(activeMarker).getByText('✓')).toBeVisible();
    expect(within(offlineMarker).getByText('!')).toBeVisible();
    expect(within(faultMarker).getByText('×')).toBeVisible();
    expect(screen.getAllByText('Active').length).toBeGreaterThan(1);
    expect(screen.getByText('Offline')).toBeVisible();
    expect(screen.getByText('Sensor fault')).toBeVisible();

    fireEvent.click(offlineMarker);
    expect(screen.getByRole('heading', { name: 'Chendamangalam East' })).toBeVisible();
  });
});
