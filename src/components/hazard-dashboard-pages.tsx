'use client';

import { useState } from 'react';
import { Card, StatusBadge } from '@/components/ui';
import { useDashboardContext } from '@/components/dashboard-context';
import {
  classifyFloodRisk,
  classifyLandslideRisk,
  fixtureHazardMonitoringDataSource,
  getSimulatedHoursToFull,
  type FloodDamReading,
  type FixtureShelter,
  type LandslideReading,
  type TestRiskLevel,
} from '@/lib/data/hazard-monitoring';

const riskLabels: Record<TestRiskLevel, string> = {
  safe: 'Safe',
  watch: 'Watch',
  alert: 'Alert',
  critical: 'Critical',
  unavailable: 'Unavailable',
};

const riskStyles: Record<TestRiskLevel, string> = {
  safe: 'border-green-300 bg-green-50 text-green-950',
  watch: 'border-yellow-400 bg-yellow-50 text-yellow-950',
  alert: 'border-orange-400 bg-orange-50 text-orange-950',
  critical: 'border-red-400 bg-red-50 text-red-950',
  unavailable: 'border-slate-400 bg-slate-100 text-slate-950',
};

const riskIcons: Record<TestRiskLevel, string> = {
  safe: '✓',
  watch: '!',
  alert: '▲',
  critical: '◆',
  unavailable: '?',
};

const riskSummaries: Record<TestRiskLevel, string> = {
  safe: 'Fixture inputs fall below the supplied test bands; this is not an all-clear.',
  watch: 'Fixture inputs match a supplied watch band; this is not a real warning.',
  alert: 'Fixture inputs match a supplied alert band; this is not a real warning.',
  critical: 'Fixture inputs match a supplied critical condition; this is not an emergency alert.',
  unavailable: 'Required fixture inputs are missing or invalid; status cannot be calculated.',
};

function RiskBanner({ level, system }: { level: TestRiskLevel; system: string }) {
  return (
    <section
      className={`rounded-xl border-2 p-4 md:p-5 ${riskStyles[level]}`}
      aria-label={`${system} TEST ONLY risk preview`}
    >
      <div className="flex items-start gap-3">
        <span
          className="grid h-10 w-10 flex-none place-items-center rounded-full border border-current text-xl font-black"
          aria-hidden="true"
        >
          {riskIcons[level]}
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em]">
            Test-only {system} preview · not an official warning
          </p>
          <h2 className="mt-1 text-xl font-bold">{riskLabels[level]}</h2>
          <p className="mt-1 text-sm">{riskSummaries[level]}</p>
        </div>
      </div>
    </section>
  );
}

function FixtureFeedNotice({ age }: { age: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-slate-300 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold">No live data feed is connected</p>
        <p className="text-sm">
          MQTT / WebSocket unavailable · values below are fixtures, not current field readings.
        </p>
      </div>
      <StatusBadge status={`Sample age: ${age}`} tone="neutral" />
    </div>
  );
}

function Metric({
  label,
  value,
  unit,
  detail,
}: {
  label: string;
  value: string | number;
  unit?: string;
  detail: string;
}) {
  return (
    <Card>
      <p className="text-sm font-semibold text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-3xl font-bold tabular-nums text-[var(--primary-dark)]">
        {value}
        {unit ? <span className="ml-1 text-base font-semibold">{unit}</span> : null}
      </p>
      <p className="mt-1 text-xs text-[var(--muted)]">{detail}</p>
    </Card>
  );
}

function SectionTitle({ title, detail }: { title: string; detail: string }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-[var(--primary-dark)]">{title}</h2>
      <p className="mt-1 text-sm text-[var(--muted)]">{detail}</p>
    </div>
  );
}

function FloodStatus({ reading }: { reading: FloodDamReading }) {
  const { viewState } = useDashboardContext();
  const age =
    viewState === 'stale'
      ? 'stale fixture preview'
      : viewState === 'offline'
        ? 'cached fixture preview'
        : reading.sampleAge;
  const floodRisk = classifyFloodRisk(reading);
  const simulatedHoursToFull = getSimulatedHoursToFull(reading);
  const storagePct =
    reading.currentStorageMcm !== null &&
    reading.totalStorageCapacityMcm !== null &&
    reading.totalStorageCapacityMcm > 0
      ? Math.min(100, (reading.currentStorageMcm / reading.totalStorageCapacityMcm) * 100)
      : null;

  return (
    <div className="space-y-5">
      <RiskBanner level={floodRisk} system="Flood and dam" />
      <FixtureFeedNotice age={age} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Metric
          label="Rainfall intensity"
          value={reading.rainfallIntensityMmPerHour ?? 'Unavailable'}
          unit={reading.rainfallIntensityMmPerHour === null ? undefined : 'mm/hr'}
          detail={`Fixture sample · ${age}`}
        />
        <Metric
          label="Rainfall total · last 24 hours"
          value={reading.rainfall24hMm ?? 'Unavailable'}
          unit={reading.rainfall24hMm === null ? undefined : 'mm'}
          detail="Simulated hourly series"
        />
        <Metric
          label="Nearby stream level"
          value={reading.riverLevelM ?? 'Unavailable'}
          unit={reading.riverLevelM === null ? undefined : 'm'}
          detail={`Fixture gauge · ${age}`}
        />
      </div>

      <Card>
        <SectionTitle
          title="Dam monitoring · test fixture"
          detail="Sample reservoir only. No live dam SCADA/MQTT/WebSocket connection or operating data."
        />
        <div className="mt-5 grid gap-6 xl:grid-cols-[1.25fr_1fr]">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-sm font-semibold">Storage used</p>
                <p className="mt-1 text-3xl font-bold tabular-nums">
                  {storagePct === null ? 'Unavailable' : `${storagePct.toFixed(1)}%`}
                </p>
              </div>
              <StatusBadge
                status={
                  reading.currentStorageMcm === null || reading.totalStorageCapacityMcm === null
                    ? 'Storage unavailable'
                    : `${reading.currentStorageMcm} / ${reading.totalStorageCapacityMcm} MCM`
                }
                tone="neutral"
              />
            </div>
            <progress
              className="mt-4 h-4 w-full overflow-hidden rounded-full accent-[var(--secondary)]"
              aria-label="Test reservoir storage used"
              value={storagePct ?? 0}
              max={100}
            />
            <div className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm">
              <span>
                Current level:{' '}
                {reading.currentWaterLevelM === null
                  ? 'Unavailable'
                  : `${reading.currentWaterLevelM} m`}
              </span>
              <span>
                FRL:{' '}
                {reading.fullReservoirLevelM === null
                  ? 'Unavailable'
                  : `${reading.fullReservoirLevelM} m`}
              </span>
            </div>
            <p className="mt-2 text-xs text-[var(--muted)]">
              Fixture capacity is illustrative; it does not represent a real reservoir.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Metric
              label="Inflow"
              value={reading.inflowCumecs ?? 'Unavailable'}
              unit={reading.inflowCumecs === null ? undefined : 'cumecs'}
              detail="Test fixture"
            />
            <Metric
              label="Outflow"
              value={reading.outflowCumecs ?? 'Unavailable'}
              unit={reading.outflowCumecs === null ? undefined : 'cumecs'}
              detail="Test fixture"
            />
            <div className="rounded-xl border border-[var(--border)] bg-white p-4 sm:col-span-2">
              <p className="text-sm font-semibold">Time to full · simulated arithmetic only</p>
              <p className="mt-1 text-2xl font-bold">
                {simulatedHoursToFull === null
                  ? 'Unavailable'
                  : `~${simulatedHoursToFull.toFixed(1)} hours`}
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Calculated from fixture storage and net inflow. Not a forecast; excludes operating,
                catchment and weather factors.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border)] p-3">
          <StatusBadge
            status={
              reading.shuttersOpen === null || reading.totalShutters === null
                ? 'Shutter state unavailable'
                : `${reading.shuttersOpen} of ${reading.totalShutters} shutters open`
            }
            tone="warning"
          />
          <span className="text-sm">
            Fixture opening: {reading.shutterLiftCm ?? 'Unavailable'}
            {reading.shutterLiftCm === null ? '' : ' cm raised'} · not a real gate command/status.
          </span>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <HistoryChart
          title="Rainfall · last 24 hours"
          description="24 hourly fixture samples · mm/hr"
          values={reading.rainfallHistoryMm}
          unit="mm/hr"
        />
        <HistoryChart
          title="River level · last 24 hours"
          description="24 hourly fixture samples · meters"
          values={reading.riverLevelHistoryM}
          unit="m"
        />
        <div className="xl:col-span-2">
          <HistoryChart
            title="Reservoir storage · last 24 hours"
            description="24 hourly fixture samples · percent of sample capacity"
            values={reading.damStorageHistoryPct}
            unit="%"
          />
        </div>
      </div>
      <TestThresholds system="Flood and dam" />
    </div>
  );
}

export function FloodDamPage() {
  const { viewState } = useDashboardContext();
  return (
    <div className="space-y-5">
      <FloodStatus reading={fixtureHazardMonitoringDataSource.getFloodDamReading()} />
      {viewState === 'success' ? null : (
        <p className="sr-only" role="status">
          Dashboard preview state: {viewState}
        </p>
      )}
    </div>
  );
}

function HistoryChart({
  title,
  description,
  values,
  unit,
}: {
  title: string;
  description: string;
  values: number[];
  unit: string;
}) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 1);
  const points = values
    .map((value, index) => {
      const x = 20 + (index * 460) / Math.max(values.length - 1, 1);
      const y = 132 - ((value - min) / range) * 104;
      return `${x},${y}`;
    })
    .join(' ');
  const latest = values[values.length - 1];
  return (
    <Card>
      <figure>
        <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-bold">{title}</span>
          <span className="text-sm font-semibold tabular-nums">
            Latest fixture: {latest} {unit}
          </span>
        </figcaption>
        <p className="mt-1 text-xs text-[var(--muted)]">{description}</p>
        <svg
          className="mt-3 w-full"
          viewBox="0 0 500 165"
          role="img"
          aria-label={`${title}. Latest fixture value ${latest} ${unit}; not live data.`}
        >
          {[30, 65, 100, 135].map((y) => (
            <line key={y} x1="20" x2="480" y1={y} y2={y} stroke="#dce4ec" />
          ))}
          <polyline
            points={points}
            fill="none"
            stroke="#0f766e"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x="20" y="158" fill="#526174" fontSize="11">
            24h ago
          </text>
          <text x="434" y="158" fill="#526174" fontSize="11">
            Sample now
          </text>
        </svg>
        <p className="text-xs text-[var(--muted)]">TEST ONLY · not measured or operational data.</p>
      </figure>
    </Card>
  );
}

function TestThresholds({ system }: { system: 'Flood and dam' | 'Landslide' }) {
  if (system === 'Flood and dam') {
    return (
      <details className="rounded-xl border border-[var(--border)] bg-white p-4">
        <summary className="cursor-pointer font-semibold">
          TEST ONLY · supplied flood and dam bands
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[38rem] text-left text-sm">
            <caption className="sr-only">Unvalidated test-only flood and dam bands</caption>
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th scope="col" className="p-2">
                  Preview
                </th>
                <th scope="col" className="p-2">
                  Rainfall intensity
                </th>
                <th scope="col" className="p-2">
                  Storage
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="p-2">
                  Safe
                </th>
                <td className="p-2">&lt; 15 mm/hr</td>
                <td className="p-2">&lt; 70%</td>
              </tr>
              <tr>
                <th scope="row" className="p-2">
                  Watch
                </th>
                <td className="p-2">15–&lt;35 mm/hr</td>
                <td className="p-2">70–&lt;85%</td>
              </tr>
              <tr>
                <th scope="row" className="p-2">
                  Alert
                </th>
                <td className="p-2">35–65 mm/hr</td>
                <td className="p-2">85–95%</td>
              </tr>
              <tr>
                <th scope="row" className="p-2">
                  Critical
                </th>
                <td className="p-2">&gt;65 mm/hr</td>
                <td className="p-2">&gt;95% with net inflow</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-amber-950">
          These values came from a request and are not calibrated or approved. Do not use for
          operational decisions.
        </p>
      </details>
    );
  }
  return (
    <details className="rounded-xl border border-[var(--border)] bg-white p-4">
      <summary className="cursor-pointer font-semibold">
        TEST ONLY · supplied landslide bands
      </summary>
      <p className="mt-3 text-sm">
        Safe: soil moisture &lt; 40% and 3-day rain &lt; 50 mm. Watch: 40–&lt;60% or 50–&lt;100 mm.
        Alert: 60–80% or 100–200 mm. Critical: soil moisture &gt; 80% with continuous heavy rain.
      </p>
      <p className="mt-2 text-sm text-amber-950">
        These request-supplied values are unvalidated and must not be used for operational
        decisions.
      </p>
    </details>
  );
}

function LandslideRiskMonitor({ reading }: { reading: LandslideReading }) {
  return (
    <div className="space-y-4">
      <RiskBanner level={classifyLandslideRisk(reading)} system="Landslide" />
      <FixtureFeedNotice age="simulated fixture; no live feed" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="Soil moisture"
          value={reading.soilMoisturePct ?? 'Unavailable'}
          unit={reading.soilMoisturePct === null ? undefined : '%'}
          detail="Test sensor value · not a safe/unsafe determination"
        />
        <Metric
          label="Cumulative rainfall · 3 days"
          value={reading.cumulativeRainfall3dMm ?? 'Unavailable'}
          unit={reading.cumulativeRainfall3dMm === null ? undefined : 'mm'}
          detail="Test-only input to the supplied bands"
        />
        <Metric
          label="Cumulative rainfall · 5 days"
          value={reading.cumulativeRainfall5dMm ?? 'Unavailable'}
          unit={reading.cumulativeRainfall5dMm === null ? undefined : 'mm'}
          detail="Fixture summary · not a forecast"
        />
        <Metric
          label="Ground tilt / movement"
          value={reading.groundTiltMm === null ? 'Unavailable' : reading.groundTiltMm}
          unit={reading.groundTiltMm === null ? undefined : 'mm'}
          detail={
            reading.groundTiltMm === null
              ? 'Tilt sensor not configured; missing is not zero'
              : 'Fixture-only sensor sample'
          }
        />
      </div>
      <TestThresholds system="Landslide" />
    </div>
  );
}

function shelterMarkerText(item: FixtureShelter) {
  return item.kind === 'camp'
    ? `C${item.id.endsWith('school') ? '1' : '2'}`
    : `P${item.id.endsWith('ground') ? '1' : '2'}`;
}

function EvacuationMap({
  shelters,
  selectedShelter,
  setSelectedShelter,
}: {
  shelters: FixtureShelter[];
  selectedShelter: FixtureShelter;
  setSelectedShelter: (shelter: FixtureShelter) => void;
}) {
  return (
    <Card>
      <SectionTitle
        title="Illustrative evacuation map"
        detail="Fictional layout · not geographic, surveyed, or safe-route data."
      />
      <div
        className="relative mt-4 aspect-[1.4] min-h-56 overflow-hidden rounded-xl border border-[var(--border)] bg-[#edf3e9]"
        role="group"
        aria-label="Fictional, not-to-scale shelter and route illustration"
      >
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 600 420"
          role="img"
          aria-labelledby="shelter-map-title shelter-map-desc"
          preserveAspectRatio="none"
        >
          <title id="shelter-map-title">Fictional hazard, route, camp and candidate-site map</title>
          <desc id="shelter-map-desc">
            Red hatched illustrative zone, dotted route and fictional sample locations. Not for
            navigation or evacuation decisions.
          </desc>
          <defs>
            <pattern
              id="hazard-hatch"
              width="12"
              height="12"
              patternTransform="rotate(45)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="12" height="12" fill="#fee2e2" />
              <line x1="0" x2="0" y1="0" y2="12" stroke="#dc2626" strokeWidth="4" />
            </pattern>
          </defs>
          <path
            d="M25 35 L280 20 L318 155 L214 216 L46 190 Z"
            fill="url(#hazard-hatch)"
            stroke="#991b1b"
            strokeWidth="3"
          />
          <text x="53" y="72" fill="#7f1d1d" fontSize="16" fontWeight="bold">
            TEST RED ZONE
          </text>
          <path
            d="M76 320 C185 276 246 300 337 242 S478 170 548 100"
            fill="none"
            stroke="#123b5d"
            strokeDasharray="8 8"
            strokeWidth="7"
          />
          <text x="194" y="270" fill="#0b253c" fontSize="13">
            Illustrative route only
          </text>
          <path d="M0 395 L600 395" stroke="#cbd5e1" strokeWidth="3" />
        </svg>
        {shelters.map((item) => {
          const marker = shelterMarkerText(item);
          const selected = selectedShelter.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={`Select ${marker}: ${item.name}, fictional ${item.kind}`}
              aria-pressed={selected}
              onClick={() => setSelectedShelter(item)}
              className={`absolute grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white text-xs font-bold text-white shadow ring-1 ring-black/10 ${item.kind === 'camp' ? 'bg-[var(--primary)]' : 'bg-emerald-800'} ${selected ? 'outline outline-2 outline-offset-2 outline-black' : ''}`}
              style={{ left: `${item.mapPosition.x}%`, top: `${item.mapPosition.y}%` }}
            >
              {marker}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Illustrative map legend">
        <StatusBadge status="Red zone · test only" tone="danger" />
        <StatusBadge status="Camp · fictional" tone="neutral" />
        <StatusBadge status="Candidate site · review needed" tone="warning" />
      </div>
    </Card>
  );
}

function ShelterList({
  shelters,
  selectedShelter,
  setSelectedShelter,
}: {
  shelters: FixtureShelter[];
  selectedShelter: FixtureShelter;
  setSelectedShelter: (shelter: FixtureShelter) => void;
}) {
  const camps = shelters.filter((item) => item.kind === 'camp');
  const candidates = shelters.filter((item) => item.kind === 'candidate');
  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle
          title="Existing relief camps · fictional"
          detail="Names, distances, occupancy and facilities are mock data. Directions and calls are disabled."
        />
        <div className="mt-4 space-y-3">
          {camps.map((camp) => (
            <article
              key={camp.id}
              className={`rounded-lg border p-3 ${selectedShelter.id === camp.id ? 'border-[var(--primary)] bg-blue-50' : 'border-[var(--border)]'}`}
            >
              <button
                type="button"
                onClick={() => setSelectedShelter(camp)}
                aria-pressed={selectedShelter.id === camp.id}
                className="text-left font-semibold underline-offset-2 hover:underline"
              >
                {camp.name}
              </button>
              <p className="mt-1 text-sm">
                Test distance: {camp.distanceKm.toFixed(1)} km · not verified
              </p>
              {camp.occupied !== null && camp.capacity !== null ? (
                <p className="mt-1 text-sm">
                  Test occupancy: {camp.occupied} / {camp.capacity} · available:{' '}
                  {camp.capacity - camp.occupied}
                </p>
              ) : null}
              <p className="mt-1 text-xs text-[var(--muted)]">
                Fixture facilities: {camp.facilities.join(', ')}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled
                  className="min-h-10 rounded-lg border border-[var(--border)] px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                  aria-label={`Directions unavailable for fictional ${camp.name}`}
                >
                  Directions unavailable
                </button>
                <button
                  type="button"
                  disabled
                  className="min-h-10 rounded-lg border border-[var(--border)] px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                  aria-label={`Call unavailable for fictional ${camp.name}`}
                >
                  Call unavailable
                </button>
              </div>
            </article>
          ))}
        </div>
      </Card>
      <Card>
        <SectionTitle
          title="Potential setup areas · unassessed candidates"
          detail="These are fictional review prompts, not safe zones. Field, access and geotechnical review required."
        />
        <ul className="mt-3 space-y-3">
          {candidates.map((candidate) => (
            <li key={candidate.id} className="rounded-lg border border-[var(--border)] p-3">
              <button
                type="button"
                onClick={() => setSelectedShelter(candidate)}
                aria-pressed={selectedShelter.id === candidate.id}
                className="text-left font-semibold underline-offset-2 hover:underline"
              >
                {candidate.name}
              </button>
              <p className="mt-1 text-sm">
                Illustrative distance: {candidate.distanceKm.toFixed(1)} km
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">{candidate.facilities[0]}</p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

const guideSections = [
  {
    title: 'Warning signs',
    items: [
      'Trees or poles beginning to tilt.',
      'New cracks appearing in house walls or the ground.',
      'Stream water suddenly turning muddy or drying up.',
    ],
    note: 'If you notice these signs, leave the building promptly for a safer place and follow local emergency-service instructions. Do not wait for this dashboard.',
  },
  {
    title: 'Safety measures',
    items: [
      'Move away from low-lying areas, riverbanks and slopes; seek higher, open ground.',
      'Turn off electricity and gas only if the controls are safely reachable without delaying departure.',
      'Do not re-enter a dangerous building or return for belongings.',
    ],
    note: 'Follow directions from local emergency authorities. This guide is informational, not an evacuation order.',
  },
] as const;

const emergencyContacts = [
  { name: 'Emergency', number: '112' },
  { name: 'District Emergency Operations Centre', number: '1077' },
  { name: 'Fire & Rescue', number: '101' },
] as const;

const goBagGroups = [
  {
    title: 'Important documents',
    items: ['Aadhaar card', 'Ration card', 'Bank and insurance papers in a waterproof pouch'],
  },
  {
    title: 'Health',
    items: ['Regular medications', 'First aid kit', 'Sanitizer'],
  },
  {
    title: 'Food and water',
    items: ['Drinking water', 'Non-perishable food such as biscuits and dry fruits'],
  },
  {
    title: 'Tools',
    items: [
      'Torch / flashlight',
      'Extra batteries',
      'Charged power bank',
      'Phone charger',
      'Whistle',
    ],
  },
  {
    title: 'Other essentials',
    items: ['Essential cash', 'Two pairs of clothes', 'Small blanket'],
  },
] as const;

function ImmediateActionGuide() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-2">
        {guideSections.map((section) => (
          <Card key={section.title}>
            <SectionTitle title={section.title} detail="General preparedness information" />
            <ul className="mt-3 list-disc space-y-2 pl-5 text-base font-medium">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-950">
              {section.note}
            </p>
          </Card>
        ))}
      </div>
      <Card>
        <SectionTitle
          title="Emergency contacts"
          detail="India contact numbers supplied in the request; confirm current local availability."
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {emergencyContacts.map((contact) => (
            <a
              key={contact.number}
              href={`tel:${contact.number}`}
              className="flex min-h-16 items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-white px-4 py-3 font-semibold hover:bg-[var(--surface-muted)] focus-visible:outline"
            >
              <span className="text-xl tabular-nums text-[var(--primary)]">
                Call {contact.number}, {contact.name}
              </span>
            </a>
          ))}
        </div>
      </Card>
    </div>
  );
}

function GoBagChecklist() {
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const allItems = goBagGroups.flatMap((group) => group.items);
  return (
    <Card>
      <SectionTitle
        title="Emergency go-bag checklist"
        detail="Temporary checklist for this page session; it is not saved."
      />
      <p className="mt-2 text-sm font-semibold" role="status" aria-live="polite">
        {checkedItems.length} of {allItems.length} items checked
      </p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {goBagGroups.map((group) => (
          <fieldset key={group.title} className="rounded-lg border border-[var(--border)] p-3">
            <legend className="px-1 font-bold">{group.title}</legend>
            <div className="mt-2 space-y-2">
              {group.items.map((item) => {
                const checked = checkedItems.includes(item);
                const id = `go-bag-${group.title.toLowerCase().replaceAll(' ', '-')}-${allItems.indexOf(item)}`;
                return (
                  <label
                    key={item}
                    htmlFor={id}
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 py-1 hover:bg-[var(--surface-muted)]"
                  >
                    <input
                      id={id}
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedItems((current) =>
                          checked ? current.filter((entry) => entry !== item) : [...current, item],
                        )
                      }
                      className="h-5 w-5 accent-[var(--primary)]"
                    />
                    <span className={checked ? 'text-[var(--muted)] line-through' : 'font-medium'}>
                      {item}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
    </Card>
  );
}

export function LandslideGuidePage() {
  const shelters = fixtureHazardMonitoringDataSource.getShelters();
  const [selectedShelter, setSelectedShelter] = useState(shelters[0]);
  return (
    <div className="space-y-6">
      <LandslideRiskMonitor reading={fixtureHazardMonitoringDataSource.getLandslideReading()} />
      <section className="space-y-4" aria-labelledby="map-and-camps-title">
        <div>
          <h2 id="map-and-camps-title" className="text-xl font-bold text-[var(--primary-dark)]">
            Map & camps
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Fictional sample places only. No navigation or real camp information is provided.
          </p>
        </div>
        <div className="grid gap-4 xl:grid-cols-[1fr_1.1fr]">
          <EvacuationMap
            shelters={shelters}
            selectedShelter={selectedShelter}
            setSelectedShelter={setSelectedShelter}
          />
          <ShelterList
            shelters={shelters}
            selectedShelter={selectedShelter}
            setSelectedShelter={setSelectedShelter}
          />
        </div>
      </section>
      <section className="space-y-4" aria-labelledby="emergency-guide-title">
        <div>
          <h2 id="emergency-guide-title" className="text-xl font-bold text-[var(--primary-dark)]">
            Emergency instructions
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            General preparedness guidance · follow local emergency authorities.
          </p>
        </div>
        <ImmediateActionGuide />
        <GoBagChecklist />
      </section>
    </div>
  );
}
