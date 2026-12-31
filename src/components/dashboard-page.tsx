'use client';

import { useMemo, useState } from 'react';
import { useDashboardContext, type DashboardViewState } from '@/components/dashboard-context';
import {
  type Alert,
  type Responder,
  type Station,
  type StationStatus,
  type Ward,
} from '@/lib/data/dashboard';
import { Card, EmptyState, ErrorState, StatusBadge, Table } from '@/components/ui';
import { FloodDamPage, LandslideGuidePage } from '@/components/hazard-dashboard-pages';

type DashboardPageKey =
  | 'overview'
  | 'live-monitoring'
  | 'flood-dam'
  | 'landslide-guide'
  | 'map'
  | 'stations'
  | 'alerts'
  | 'wards'
  | 'responders'
  | 'analytics'
  | 'settings';

const pageDetails: Record<DashboardPageKey, { title: string; description: string; empty: string }> =
  {
    overview: {
      title: 'Overview',
      description: 'A quick view of station health and recent ward activity.',
      empty: 'No overview records match this filter.',
    },
    'live-monitoring': {
      title: 'Live Monitoring',
      description: 'Sample sensor readings, station health and communication status.',
      empty: 'No monitoring records match this filter.',
    },
    'flood-dam': {
      title: 'Flood & Dam',
      description: 'Simulated rainfall, river and reservoir monitoring.',
      empty: 'Flood and dam fixtures are unavailable.',
    },
    'landslide-guide': {
      title: 'Landslide & Safety',
      description:
        'Test-only slope indicators, illustrative shelter locations and emergency guidance.',
      empty: 'Landslide and shelter fixtures are unavailable.',
    },
    map: {
      title: 'Map View',
      description: 'Illustrative ward boundaries and sample station positions.',
      empty: 'No mapped stations match this filter.',
    },
    stations: {
      title: 'Station Details',
      description: 'Station identity, latest samples, health and maintenance context.',
      empty: 'No stations match this filter.',
    },
    alerts: {
      title: 'Alert Management',
      description: 'Sample alert activity. Acknowledgement does not resolve an alert.',
      empty: 'No alerts match this filter.',
    },
    wards: {
      title: 'Ward Management',
      description: 'Ward-level station coverage and monitoring health.',
      empty: 'No wards match this filter.',
    },
    responders: {
      title: 'Responder Management',
      description: 'Responder roles, availability and assigned sample events.',
      empty: 'No responders match this filter.',
    },
    analytics: {
      title: 'Analytics',
      description:
        'Illustrative trends from fixture readings; historical service is not connected.',
      empty: 'No analytics records match this filter.',
    },
    settings: {
      title: 'Settings',
      description: 'Interface preferences and controlled configuration entry points.',
      empty: 'No settings are available for this account.',
    },
  };

const stateLabels: Record<DashboardViewState, string> = {
  success: 'Success',
  loading: 'Loading',
  empty: 'Empty',
  error: 'Error',
  offline: 'Offline',
  stale: 'Stale data',
  'permission-denied': 'Permission denied',
};

function matchesSearch(query: string, ...values: Array<string | number | null>) {
  const normalized = query.trim().toLocaleLowerCase();
  return (
    !normalized ||
    values.some((value) =>
      String(value ?? '')
        .toLocaleLowerCase()
        .includes(normalized),
    )
  );
}

function getStationStatusLabel(status: StationStatus) {
  if (status === 'active') return 'Active';
  if (status === 'offline') return 'Offline';
  return 'Sensor fault';
}

function statusTone(status: StationStatus) {
  if (status === 'active') return 'safe' as const;
  if (status === 'offline') return 'warning' as const;
  return 'danger' as const;
}

function freshnessLabel(freshness: Station['freshness']) {
  if (freshness === 'live') return 'Live sample';
  if (freshness === 'delayed') return 'Delayed';
  if (freshness === 'stale') return 'Stale';
  return 'Cached';
}

function freshnessTone(freshness: Station['freshness']) {
  return freshness === 'live'
    ? ('safe' as const)
    : freshness === 'delayed' || freshness === 'stale'
      ? ('warning' as const)
      : ('neutral' as const);
}

function PageState({
  state,
  emptyMessage,
  children,
}: {
  state: DashboardViewState;
  emptyMessage: string;
  children: React.ReactNode;
}) {
  if (state === 'loading') {
    return (
      <div
        className="grid min-h-56 place-items-center rounded-xl border border-[var(--border)] bg-white"
        role="status"
        aria-live="polite"
      >
        Loading fixture data…
      </div>
    );
  }
  if (state === 'empty') {
    return <EmptyState title="No data to display" description={emptyMessage} />;
  }
  if (state === 'error') {
    return (
      <ErrorState detail="The fixture data source could not provide this page. Try another preview state." />
    );
  }
  if (state === 'permission-denied') {
    return (
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4" role="alert">
        <h2 className="font-semibold">Access restricted</h2>
        <p className="mt-1 text-sm">
          Your current role does not have permission to view this page.
        </p>
      </div>
    );
  }
  if (state === 'offline') {
    return (
      <div className="space-y-4">
        <div
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          role="status"
        >
          <strong>Offline preview.</strong> Showing cached fixture values. Their age is shown beside
          each reading.
        </div>
        {children}
      </div>
    );
  }
  if (state === 'stale') {
    return (
      <div className="space-y-4">
        <div
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          role="status"
        >
          <strong>Stale data preview.</strong> These readings are not current and are not labelled
          live.
        </div>
        {children}
      </div>
    );
  }
  return children;
}

export function DashboardPage({ page }: { page: DashboardPageKey }) {
  const {
    snapshot,
    selectedWardId,
    selectedStationId,
    setSelectedStationId,
    viewState,
    searchQuery,
  } = useDashboardContext();
  const [selectedPeriod, setSelectedPeriod] = useState('7 days');
  const currentPage = pageDetails[page];
  const stations = useMemo(
    () =>
      snapshot.stations.filter((station) =>
        matchesSearch(searchQuery, station.id, station.name, station.location),
      ),
    [snapshot.stations, searchQuery],
  );
  const alerts = useMemo(
    () =>
      snapshot.alerts.filter((alert) =>
        matchesSearch(searchQuery, alert.id, alert.category, alert.assignedResponder),
      ),
    [snapshot.alerts, searchQuery],
  );
  const wards = useMemo(
    () =>
      snapshot.wards
        .filter((ward) => selectedWardId === 'all' || ward.id === selectedWardId)
        .filter((ward) => matchesSearch(searchQuery, ward.name, ward.district)),
    [snapshot.wards, selectedWardId, searchQuery],
  );
  const responders = useMemo(
    () =>
      snapshot.responders.filter((responder) =>
        matchesSearch(searchQuery, responder.name, responder.role),
      ),
    [snapshot.responders, searchQuery],
  );
  const noRecords =
    page === 'alerts'
      ? alerts.length === 0
      : page === 'wards'
        ? wards.length === 0
        : page === 'responders'
          ? responders.length === 0
          : page === 'settings'
            ? false
            : stations.length === 0;
  const state = viewState === 'success' && noRecords ? 'empty' : viewState;
  const displayStations = stations.map((station) => {
    if (state === 'offline') return { ...station, freshness: 'cached' as const };
    if (state === 'stale') return { ...station, freshness: 'stale' as const };
    return station;
  });
  const displaySelectedStation =
    displayStations.find((station) => station.id === selectedStationId) ?? displayStations[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900">
            <span aria-hidden="true">▦</span> FIXTURE DATA · TEST ONLY
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--primary-dark)] md:text-3xl">
            {currentPage.title}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-[var(--muted)]">{currentPage.description}</p>
        </div>
        <span className="self-start rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--muted)] sm:self-auto">
          Preview: {stateLabels[state]}
        </span>
      </div>
      <PageState state={state} emptyMessage={currentPage.empty}>
        <PageContent
          page={page}
          stations={displayStations}
          alerts={alerts}
          wards={wards}
          responders={responders}
          allWards={snapshot.wards}
          selectedStation={displaySelectedStation}
          selectedStationId={selectedStationId}
          setSelectedStationId={setSelectedStationId}
          canViewContacts={snapshot.canViewResponderContacts}
          selectedPeriod={selectedPeriod}
          setSelectedPeriod={setSelectedPeriod}
        />
      </PageState>
    </div>
  );
}

function PageContent({
  page,
  stations,
  alerts,
  wards,
  allWards,
  responders,
  selectedStation,
  selectedStationId,
  setSelectedStationId,
  canViewContacts,
  selectedPeriod,
  setSelectedPeriod,
}: {
  page: DashboardPageKey;
  stations: Station[];
  alerts: Alert[];
  wards: Ward[];
  allWards: Ward[];
  responders: Responder[];
  selectedStation?: Station;
  selectedStationId: string;
  setSelectedStationId: (stationId: string) => void;
  canViewContacts: boolean;
  selectedPeriod: string;
  setSelectedPeriod: (period: string) => void;
}) {
  switch (page) {
    case 'flood-dam':
      return <FloodDamPage />;
    case 'landslide-guide':
      return <LandslideGuidePage />;
    case 'overview':
      return (
        <OverviewContent stations={stations} alerts={alerts} wards={wards} allWards={allWards} />
      );
    case 'live-monitoring':
      return <MonitoringContent stations={stations} />;
    case 'map':
      return (
        <MapContent
          stations={stations}
          selectedStation={selectedStation}
          setSelectedStationId={setSelectedStationId}
        />
      );
    case 'stations':
      return (
        <StationDetailsContent
          stations={stations}
          selectedStation={selectedStation}
          selectedStationId={selectedStationId}
          setSelectedStationId={setSelectedStationId}
        />
      );
    case 'alerts':
      return <AlertsContent alerts={alerts} wards={allWards} />;
    case 'wards':
      return <WardsContent wards={wards} stations={stations} responders={responders} />;
    case 'responders':
      return (
        <RespondersContent
          responders={responders}
          wards={wards}
          canViewContacts={canViewContacts}
        />
      );
    case 'analytics':
      return (
        <AnalyticsContent
          stations={stations}
          selectedPeriod={selectedPeriod}
          setSelectedPeriod={setSelectedPeriod}
        />
      );
    case 'settings':
      return <SettingsContent />;
  }
}

function MetricCard({
  label,
  value,
  note,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  note: string;
  tone?: 'default' | 'warning' | 'danger';
}) {
  const toneClass =
    tone === 'danger' ? 'border-red-200' : tone === 'warning' ? 'border-amber-200' : '';
  return (
    <Card className={toneClass}>
      <p className="text-sm font-medium text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-3xl font-bold tabular-nums text-[var(--primary-dark)]">{value}</p>
      <p className="mt-1 text-xs text-[var(--muted)]">{note}</p>
    </Card>
  );
}

function OverviewContent({
  stations,
  alerts,
  wards,
  allWards,
}: {
  stations: Station[];
  alerts: Alert[];
  wards: Ward[];
  allWards: Ward[];
}) {
  const onlineCount = stations.filter((station) => station.status === 'active').length;
  const offlineCount = stations.filter((station) => station.status === 'offline').length;
  const faultCount = stations.filter((station) => station.status === 'fault').length;
  const activeAlerts = alerts.filter((alert) => alert.status === 'Active').length;
  const latestStations = [...stations].sort((a, b) => a.ageMinutes - b.ageMinutes);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Registered stations"
          value={stations.length}
          note="Across selected wards"
        />
        <MetricCard
          label="Active stations"
          value={onlineCount}
          note="Fixture status · not a field signal"
        />
        <MetricCard
          label="Offline / fault"
          value={`${offlineCount} / ${faultCount}`}
          note="Investigate before relying on readings"
          tone={offlineCount + faultCount ? 'warning' : 'default'}
        />
        <MetricCard
          label="Active alerts"
          value={activeAlerts}
          note="Acknowledgement is not resolution"
          tone={activeAlerts ? 'danger' : 'default'}
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <SectionHeading
            title="Latest station updates"
            detail="Reading age and state are shown separately."
          />
          <StationTable stations={latestStations} compact />
        </Card>
        <Card>
          <SectionHeading
            title="Ward monitoring summary"
            detail="Status labels include text and icons."
          />
          <div className="mt-4 space-y-3">
            {wards.map((ward) => {
              const wardStations = stations.filter((station) => station.wardId === ward.id);
              const faults = wardStations.filter((station) => station.status !== 'active').length;
              return (
                <div
                  key={ward.id}
                  className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-3 last:border-0"
                >
                  <div>
                    <p className="font-semibold">{ward.name}</p>
                    <p className="text-xs text-[var(--muted)]">
                      {wardStations.length} station{wardStations.length === 1 ? '' : 's'} ·{' '}
                      {ward.district}
                    </p>
                  </div>
                  <StatusBadge
                    status={faults ? `${faults} needs attention` : 'All active'}
                    tone={faults ? 'warning' : 'safe'}
                  />
                </div>
              );
            })}
          </div>
        </Card>
      </div>
      <Card>
        <SectionHeading
          title="Recent alert activity"
          detail="Sample event log · not an official warning."
        />
        <AlertsTable alerts={alerts.slice(0, 3)} wards={allWards} />
      </Card>
    </div>
  );
}

function MonitoringContent({ stations }: { stations: Station[] }) {
  const primary = stations.find((station) => station.status === 'active') ?? stations[0];
  if (!primary)
    return (
      <EmptyState
        title="No station selected"
        description="Choose a ward with stations to view sample readings."
      />
    );

  return (
    <div className="space-y-5">
      <Card className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="font-semibold">
            {primary.name}{' '}
            <span className="text-sm font-normal text-[var(--muted)]">· {primary.id}</span>
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Updated {primary.ageLabel} · sample value
          </p>
        </div>
        <StatusBadge
          status={`${freshnessLabel(primary.freshness)} · ${primary.ageLabel}`}
          tone={freshnessTone(primary.freshness)}
        />
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Rainfall"
          value={`${primary.rainfallMm.toFixed(1)} mm`}
          note={`Updated ${primary.ageLabel}`}
        />
        <MetricCard
          label="Rolling rainfall"
          value={`${primary.rollingRainfallMm.toFixed(1)} mm`}
          note="Fixture aggregate; no risk thresholds applied"
        />
        <MetricCard
          label="Soil moisture"
          value={primary.soilMoisturePct === null ? 'Unavailable' : `${primary.soilMoisturePct}%`}
          note={primary.sensorFault ? 'Sensor fault · not safe' : `Updated ${primary.ageLabel}`}
          tone={primary.sensorFault || primary.soilMoisturePct === null ? 'danger' : 'default'}
        />
        <MetricCard label="Battery" value={`${primary.batteryPct}%`} note="Sample station health" />
        <MetricCard
          label="Communication reliability"
          value={`${primary.communicationReliabilityPct}%`}
          note="Fixture history; not measured reliability"
        />
        <MetricCard
          label="Station health"
          value={getStationStatusLabel(primary.status)}
          note={primary.sensorFault ?? 'No sample fault reported'}
          tone={
            primary.status === 'fault'
              ? 'danger'
              : primary.status === 'offline'
                ? 'warning'
                : 'default'
          }
        />
      </div>
      <ChartGrid station={primary} />
      <Card>
        <SectionHeading
          title="Station health and data age"
          detail="Offline, fault and stale readings are not considered safe."
        />
        <StationTable stations={stations} />
      </Card>
    </div>
  );
}

function MapContent({
  stations,
  selectedStation,
  setSelectedStationId,
}: {
  stations: Station[];
  selectedStation?: Station;
  setSelectedStationId: (stationId: string) => void;
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
      <Card>
        <SectionHeading
          title="Station locations"
          detail="Illustrative shapes only — not surveyed ward boundaries."
        />
        <div
          className="relative mt-4 aspect-[1.5] min-h-56 overflow-hidden rounded-xl border border-[var(--border)] bg-[#eaf2ef]"
          role="group"
          aria-label="Illustrative ward map, not to scale"
        >
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 600 400"
            role="img"
            aria-labelledby="map-title map-desc"
            preserveAspectRatio="none"
          >
            <title id="map-title">Illustrative ward boundaries and station positions</title>
            <desc id="map-desc">
              Three approximate ward shapes. Their boundaries are test visuals and are not
              geographic data.
            </desc>
            <path
              d="M0 128 C130 98 210 172 320 141 C410 116 482 101 600 127 L600 162 C486 141 420 150 330 173 C204 205 128 131 0 166 Z"
              fill="#bfdedb"
            />
            <path
              d="M32 38 L231 24 L281 129 L196 210 L44 176 Z"
              fill="#d9e8d8"
              stroke="#698a78"
              strokeDasharray="7 6"
              strokeWidth="2"
            />
            <path
              d="M282 31 L524 52 L565 209 L395 252 L275 141 Z"
              fill="#e6ebd8"
              stroke="#698a78"
              strokeDasharray="7 6"
              strokeWidth="2"
            />
            <path
              d="M171 208 L283 148 L398 254 L345 373 L112 341 L54 256 Z"
              fill="#dce8ed"
              stroke="#698a78"
              strokeDasharray="7 6"
              strokeWidth="2"
            />
            <text x="64" y="77" fill="#24443a" fontSize="13">
              Puthenvelikkara
            </text>
            <text x="392" y="88" fill="#24443a" fontSize="13">
              Chendamangalam
            </text>
            <text x="186" y="314" fill="#24443a" fontSize="13">
              Moothakunnam
            </text>
            <text x="416" y="374" fill="#526b63" fontSize="11">
              ILLUSTRATIVE · NOT TO SCALE
            </text>
          </svg>
          {stations.map((station) => {
            const markerClass =
              station.status === 'active'
                ? 'bg-green-700'
                : station.status === 'offline'
                  ? 'bg-amber-700'
                  : 'bg-red-700';
            return (
              <button
                key={station.id}
                type="button"
                aria-label={`Select station ${station.id.slice(-2)} (${station.id}), ${station.name}, ${getStationStatusLabel(station.status)}, ${freshnessLabel(station.freshness)}, ${station.ageLabel}`}
                aria-pressed={selectedStation?.id === station.id}
                onClick={() => setSelectedStationId(station.id)}
                className={`absolute grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white text-xs font-bold text-white shadow-lg ring-1 ring-black/10 ${markerClass} ${selectedStation?.id === station.id ? 'z-10 scale-110 outline outline-2 outline-offset-2 outline-[var(--primary-dark)]' : ''}`}
                style={{ left: `${station.coordinates.x}%`, top: `${station.coordinates.y}%` }}
              >
                <span aria-hidden="true">
                  {station.status === 'active' ? '✓' : station.status === 'offline' ? '!' : '×'}
                </span>
                <span className="text-[9px] leading-none">{station.id.slice(-2)}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Station status legend">
          <StatusBadge status="Active" tone="safe" />
          <StatusBadge status="Offline" tone="warning" />
          <StatusBadge status="Sensor fault" tone="danger" />
        </div>
      </Card>
      <Card>
        <SectionHeading
          title="Selected station"
          detail="Latest valid sample with age and health context."
        />
        {selectedStation ? (
          <StationSummary station={selectedStation} />
        ) : (
          <EmptyState
            title="No station selected"
            description="Select a marker on the illustrative map."
          />
        )}
      </Card>
    </div>
  );
}

function StationDetailsContent({
  stations,
  selectedStation,
  selectedStationId,
  setSelectedStationId,
}: {
  stations: Station[];
  selectedStation?: Station;
  selectedStationId: string;
  setSelectedStationId: (stationId: string) => void;
}) {
  return (
    <div className="space-y-5">
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <label htmlFor="station-selector" className="text-sm font-semibold">
            Station
          </label>
          <p className="mt-1 text-xs text-[var(--muted)]">Select a fixture station for detail.</p>
        </div>
        <select
          id="station-selector"
          aria-label="Select station details"
          value={selectedStation?.id ?? ''}
          onChange={(event) => setSelectedStationId(event.target.value)}
          className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-white px-3 sm:max-w-sm"
        >
          {stations.map((station) => (
            <option key={station.id} value={station.id}>
              {station.id} · {station.name}
            </option>
          ))}
        </select>
      </Card>
      {selectedStation ? <StationSummary station={selectedStation} /> : null}
      {selectedStation ? <ChartGrid station={selectedStation} /> : null}
      <Card>
        <SectionHeading
          title="All stations"
          detail="Health and data freshness for the selected ward filter."
        />
        <StationTable
          stations={stations}
          onSelect={setSelectedStationId}
          selectedStationId={selectedStationId}
        />
      </Card>
    </div>
  );
}

function StationSummary({ station }: { station: Station }) {
  const { snapshot } = useDashboardContext();
  const ward = snapshot.wards.find((item) => item.id === station.wardId);
  return (
    <div className="space-y-4">
      <Card className="border-l-4 border-l-[var(--secondary)]">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
              {station.id} · {ward?.name ?? 'Ward'}
            </p>
            <h2 className="mt-1 text-xl font-bold">{station.name}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {station.location} · Firmware {station.firmwareVersion}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge
              status={getStationStatusLabel(station.status)}
              tone={statusTone(station.status)}
            />
            <StatusBadge
              status={`${freshnessLabel(station.freshness)} · ${station.ageLabel}`}
              tone={freshnessTone(station.freshness)}
            />
          </div>
        </div>
        {station.sensorFault ? (
          <p
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-900"
            role="alert"
          >
            Sensor fault: {station.sensorFault}. The missing measurement is not a safe reading.
          </p>
        ) : null}
      </Card>
      <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-5">
        <MetricCard
          label="Rainfall"
          value={`${station.rainfallMm.toFixed(1)} mm`}
          note={`Age: ${station.ageLabel}`}
        />
        <MetricCard
          label="Rolling rainfall"
          value={`${station.rollingRainfallMm.toFixed(1)} mm`}
          note={`Age: ${station.ageLabel}`}
        />
        <MetricCard
          label="Soil moisture"
          value={station.soilMoisturePct === null ? 'Unavailable' : `${station.soilMoisturePct}%`}
          note={station.sensorFault ? 'Sensor fault · not safe' : `Age: ${station.ageLabel}`}
          tone={station.sensorFault || station.soilMoisturePct === null ? 'danger' : 'default'}
        />
        <MetricCard label="Battery" value={`${station.batteryPct}%`} note="Fixture health sample" />
        <MetricCard
          label="Communication"
          value={`${station.communicationReliabilityPct}%`}
          note="Fixture sample, not field-verified"
        />
      </div>
      <Card>
        <SectionHeading
          title="Maintenance history"
          detail="No real maintenance records are connected."
        />
        <p className="mt-3 text-sm text-[var(--muted)]">
          Fixture log: routine visual inspection scheduled · sample record only.
        </p>
      </Card>
    </div>
  );
}

function AlertsContent({ alerts, wards }: { alerts: Alert[]; wards: Ward[] }) {
  return (
    <Card>
      <SectionHeading
        title="Alert log"
        detail="This demo does not issue official warnings or evacuation orders."
      />
      <AlertsTable alerts={alerts} wards={wards} />
    </Card>
  );
}

function WardsContent({
  wards,
  stations,
  responders,
}: {
  wards: Ward[];
  stations: Station[];
  responders: Responder[];
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-[1.25fr_1fr]">
      <Card>
        <SectionHeading
          title="Ward directory"
          detail="Filter wards with the selector in the header."
        />
        <Table
          caption="Ward monitoring summary"
          headers={['Ward', 'District', 'Stations', 'Health']}
        >
          {wards.map((ward) => {
            const wardStations = stations.filter((station) => station.wardId === ward.id);
            const issueCount = wardStations.filter((station) => station.status !== 'active').length;
            return (
              <tr key={ward.id} className="border-t border-[var(--border)]">
                <td className="px-4 py-3 font-semibold">{ward.name}</td>
                <td className="px-4 py-3">{ward.district}</td>
                <td className="px-4 py-3">{wardStations.length}</td>
                <td className="px-4 py-3">
                  <StatusBadge
                    status={issueCount ? `${issueCount} needs attention` : 'All active'}
                    tone={issueCount ? 'warning' : 'safe'}
                  />
                </td>
              </tr>
            );
          })}
        </Table>
      </Card>
      <Card>
        <SectionHeading
          title="Ward coverage"
          detail="Fixture coverage, not an operational service level."
        />
        <div className="mt-4 space-y-4">
          {wards.map((ward) => {
            const wardStations = stations.filter((station) => station.wardId === ward.id);
            const wardResponders = responders.filter((responder) => responder.wardId === ward.id);
            return (
              <div key={ward.id} className="rounded-lg border border-[var(--border)] p-3">
                <h3 className="font-semibold">{ward.name}</h3>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--muted)]">
                  <span>{wardStations.length} station(s)</span>
                  <span>{wardResponders.length} responder(s)</span>
                </div>
                {wardStations.some((station) => station.status !== 'active') ? (
                  <p className="mt-2 text-sm font-medium text-amber-900">
                    Review offline or faulted stations before relying on this ward summary.
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function RespondersContent({
  responders,
  wards,
  canViewContacts,
}: {
  responders: Responder[];
  wards: Ward[];
  canViewContacts: boolean;
}) {
  return (
    <Card>
      <SectionHeading
        title="Responder directory"
        detail="Personal contact details are role-restricted."
      />
      <Table
        caption="Responder assignments and availability"
        headers={['Responder', 'Ward', 'Role', 'Availability', 'Assigned events', 'Contact']}
      >
        {responders.map((responder) => (
          <tr key={responder.id} className="border-t border-[var(--border)]">
            <td className="px-4 py-3 font-semibold">{responder.name}</td>
            <td className="px-4 py-3">
              {wards.find((ward) => ward.id === responder.wardId)?.name ?? '—'}
            </td>
            <td className="px-4 py-3">{responder.role}</td>
            <td className="px-4 py-3">
              <StatusBadge
                status={responder.availability}
                tone={
                  responder.availability === 'Available'
                    ? 'safe'
                    : responder.availability === 'On call'
                      ? 'warning'
                      : 'neutral'
                }
              />
            </td>
            <td className="px-4 py-3">{responder.assignedEvents}</td>
            <td className="px-4 py-3">
              {canViewContacts ? (
                responder.fixtureContact
              ) : (
                <span className="text-[var(--muted)]">Restricted to administrators</span>
              )}
            </td>
          </tr>
        ))}
      </Table>
      {!canViewContacts ? (
        <p className="mt-3 text-xs text-[var(--muted)]">
          Contact fields are hidden for the current fixture role.
        </p>
      ) : null}
    </Card>
  );
}

function AnalyticsContent({
  stations,
  selectedPeriod,
  setSelectedPeriod,
}: {
  stations: Station[];
  selectedPeriod: string;
  setSelectedPeriod: (period: string) => void;
}) {
  const station = stations.find((item) => item.status === 'active') ?? stations[0];
  if (!station)
    return (
      <EmptyState
        title="No analytics data"
        description="Choose a ward with stations to display fixture trends."
      />
    );
  return (
    <div className="space-y-5">
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Trend period</h2>
          <p className="text-sm text-[var(--muted)]">
            Fixture series contains seven sample points only.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span>Period</span>
          <select
            aria-label="Analytics period"
            value={selectedPeriod}
            onChange={(event) => setSelectedPeriod(event.target.value)}
            className="min-h-11 rounded-lg border border-[var(--border)] bg-white px-3"
          >
            <option>7 days</option>
            <option>24 hours</option>
            <option>30 days</option>
          </select>
        </label>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2">
        <ChartCard title="Rainfall" values={station.history.rainfall} unit="mm" />
        <ChartCard title="Rolling rainfall" values={station.history.rollingRainfall} unit="mm" />
        <ChartCard title="Soil moisture" values={station.history.soilMoisture} unit="%" />
        <ChartCard title="Battery health" values={station.history.battery} unit="%" />
        <ChartCard
          title="Communication reliability"
          values={station.history.communicationReliability}
          unit="%"
        />
        <Card>
          <SectionHeading
            title="Availability and sensor health"
            detail="No inference of safety from missing or stale data."
          />
          <div className="mt-4 space-y-3">
            {stations.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3 last:border-0"
              >
                <span className="font-medium">{item.name}</span>
                <StatusBadge
                  status={`${getStationStatusLabel(item.status)} · ${freshnessLabel(item.freshness)}`}
                  tone={statusTone(item.status)}
                />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function SettingsContent() {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <SectionHeading
          title="Alert preferences"
          detail="Local preview only; changes are not persisted."
        />
        <div className="mt-4 space-y-4">
          <label className="flex items-center justify-between gap-4">
            <span>
              <span className="block font-medium">In-app alert updates</span>
              <span className="text-xs text-[var(--muted)]">
                Show updates in this dashboard session.
              </span>
            </span>
            <input type="checkbox" defaultChecked className="h-5 w-5 accent-[var(--primary)]" />
          </label>
          <label className="flex items-center justify-between gap-4">
            <span>
              <span className="block font-medium">Daily summary</span>
              <span className="text-xs text-[var(--muted)]">
                Fixture preference; no messages will be sent.
              </span>
            </span>
            <input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" />
          </label>
        </div>
      </Card>
      <Card>
        <SectionHeading
          title="Configuration controls"
          detail="No safety thresholds can be edited in this fixture dashboard."
        />
        <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <strong>Calibration workflow required.</strong>
          <p className="mt-1">
            Threshold values must come from field calibration and expert review. This page does not
            invent or apply warning thresholds.
          </p>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <ButtonLink href="/responders">Manage responders</ButtonLink>
          <ButtonLink href="/wards">Review ward assignments</ButtonLink>
        </div>
      </Card>
      <Card className="xl:col-span-2">
        <SectionHeading
          title="Audit history"
          detail="Real audit records are not connected in Task 2."
        />
        <EmptyState
          title="No audit events"
          description="Audit history will be available when the backend is connected."
        />
      </Card>
    </div>
  );
}

function ButtonLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--primary-dark)] hover:bg-[var(--surface-muted)]"
    >
      {children}
    </a>
  );
}

function SectionHeading({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-base font-bold text-[var(--primary-dark)]">{title}</h2>
      <p className="text-xs text-[var(--muted)]">{detail}</p>
    </div>
  );
}

function StationTable({
  stations,
  compact = false,
  onSelect,
  selectedStationId,
}: {
  stations: Station[];
  compact?: boolean;
  onSelect?: (stationId: string) => void;
  selectedStationId?: string;
}) {
  return (
    <div className="mt-4">
      <Table
        caption="Station health and latest sample readings"
        headers={[
          'Station',
          'Status',
          'Data age',
          ...(compact ? [] : ['Rainfall', 'Soil moisture', 'Battery']),
        ]}
      >
        {stations.map((station) => (
          <tr
            key={station.id}
            className={`border-t border-[var(--border)] ${selectedStationId === station.id ? 'bg-blue-50/60' : ''}`}
          >
            <td className="px-4 py-3">
              {onSelect ? (
                <button
                  type="button"
                  onClick={() => onSelect(station.id)}
                  className="text-left font-semibold text-[var(--primary)] underline-offset-2 hover:underline"
                >
                  {station.id} · {station.name}
                </button>
              ) : (
                <>
                  <span className="block font-semibold">{station.name}</span>
                  <span className="text-xs text-[var(--muted)]">{station.id}</span>
                </>
              )}
            </td>
            <td className="px-4 py-3">
              <StatusBadge
                status={getStationStatusLabel(station.status)}
                tone={statusTone(station.status)}
              />
            </td>
            <td className="px-4 py-3">
              <span className="block">{station.ageLabel}</span>
              <span className="text-xs text-[var(--muted)]">
                {freshnessLabel(station.freshness)}
              </span>
            </td>
            {!compact ? (
              <>
                <td className="px-4 py-3 tabular-nums">{station.rainfallMm.toFixed(1)} mm</td>
                <td className="px-4 py-3 tabular-nums">
                  {station.soilMoisturePct === null
                    ? 'Unavailable · fault'
                    : `${station.soilMoisturePct}%`}
                </td>
                <td className="px-4 py-3 tabular-nums">{station.batteryPct}%</td>
              </>
            ) : null}
          </tr>
        ))}
      </Table>
    </div>
  );
}

function AlertsTable({ alerts, wards = [] }: { alerts: Alert[]; wards?: Ward[] }) {
  return (
    <div className="mt-4">
      <Table
        caption="Sample alert history"
        headers={[
          'Alert',
          'Ward / station',
          'Category',
          'Created',
          'Event status',
          'Acknowledgement',
        ]}
      >
        {alerts.map((alert) => (
          <tr key={alert.id} className="border-t border-[var(--border)]">
            <td className="px-4 py-3 font-semibold">{alert.id}</td>
            <td className="px-4 py-3">
              {wards.find((ward) => ward.id === alert.wardId)?.name ?? alert.wardId} ·{' '}
              {alert.stationId}
            </td>
            <td className="px-4 py-3">{alert.category}</td>
            <td className="px-4 py-3">{alert.createdAt}</td>
            <td className="px-4 py-3">
              <StatusBadge
                status={alert.status}
                tone={alert.status === 'Active' ? 'danger' : 'neutral'}
              />
            </td>
            <td className="px-4 py-3">{alert.acknowledgement}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

function ChartGrid({ station }: { station: Station }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <ChartCard title="Rainfall" values={station.history.rainfall} unit="mm" />
      <ChartCard title="Rolling rainfall" values={station.history.rollingRainfall} unit="mm" />
      <ChartCard title="Soil moisture" values={station.history.soilMoisture} unit="%" />
      <ChartCard title="Battery health" values={station.history.battery} unit="%" />
      <ChartCard
        title="Communication reliability"
        values={station.history.communicationReliability}
        unit="%"
      />
    </div>
  );
}

function ChartCard({
  title,
  values,
  unit,
}: {
  title: string;
  values: Array<number | null>;
  unit: string;
}) {
  const availableValues = values.filter((value): value is number => value !== null);
  const max = Math.max(...availableValues, 1) * 1.15;
  const segments: Array<Array<{ x: number; y: number }>> = [];
  let segment: Array<{ x: number; y: number }> = [];
  values.forEach((value, index) => {
    if (value === null) {
      if (segment.length) segments.push(segment);
      segment = [];
      return;
    }
    segment.push({
      x: 28 + (index * 444) / Math.max(values.length - 1, 1),
      y: 130 - (value / max) * 100,
    });
  });
  if (segment.length) segments.push(segment);
  const latest = values[values.length - 1] ?? null;
  const latestLabel = latest === null ? 'Unavailable' : `${latest} ${unit}`;
  return (
    <Card>
      <figure>
        <figcaption className="flex items-baseline justify-between gap-2">
          <span className="font-semibold">{title}</span>
          <span className="text-sm font-bold tabular-nums">
            {latest === null ? 'Unavailable' : `${latest}${unit}`}
          </span>
        </figcaption>
        <svg
          className="mt-3 w-full"
          viewBox="0 0 500 165"
          role="img"
          aria-label={`${title} trend chart. Seven sample points; latest value ${latestLabel}. Missing values are omitted.`}
        >
          {[30, 65, 100, 135].map((y) => (
            <line key={y} x1="25" x2="480" y1={y} y2={y} stroke="#dce4ec" strokeWidth="1" />
          ))}
          {segments.map((points, segmentIndex) => (
            <g key={segmentIndex}>
              {points.length > 1 ? (
                <polyline
                  points={points.map(({ x, y }) => `${x},${y}`).join(' ')}
                  fill="none"
                  stroke="#0f766e"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
              {points.map(({ x, y }, index) => (
                <circle key={`${segmentIndex}-${index}`} cx={x} cy={y} r="4" fill="#123b5d" />
              ))}
            </g>
          ))}
          <text x="25" y="158" fill="#64748b" fontSize="11">
            6 days ago
          </text>
          <text x="428" y="158" fill="#64748b" fontSize="11">
            Today
          </text>
        </svg>
        <p className="mt-1 text-xs text-[var(--muted)]">
          {values.includes(null)
            ? 'Fixture history · unavailable sensor samples are omitted, not treated as zero.'
            : 'Fixture history · sample values only'}
        </p>
      </figure>
    </Card>
  );
}
