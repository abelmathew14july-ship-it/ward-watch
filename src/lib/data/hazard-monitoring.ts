export type TestRiskLevel = 'safe' | 'watch' | 'alert' | 'critical' | 'unavailable';

export type FloodDamReading = {
  stationName: string;
  sampleAge: string;
  rainfallIntensityMmPerHour: number | null;
  rainfall24hMm: number | null;
  riverLevelM: number | null;
  currentStorageMcm: number | null;
  totalStorageCapacityMcm: number | null;
  currentWaterLevelM: number | null;
  fullReservoirLevelM: number | null;
  inflowCumecs: number | null;
  outflowCumecs: number | null;
  shuttersOpen: number | null;
  totalShutters: number | null;
  shutterLiftCm: number | null;
  rainfallHistoryMm: number[];
  riverLevelHistoryM: number[];
  damStorageHistoryPct: number[];
};

export type LandslideReading = {
  soilMoisturePct: number | null;
  cumulativeRainfall3dMm: number | null;
  cumulativeRainfall5dMm: number | null;
  groundTiltMm: number | null;
  continuousHeavyRain: boolean | null;
};

export type FixtureShelter = {
  id: string;
  kind: 'camp' | 'candidate';
  name: string;
  distanceKm: number;
  occupied: number | null;
  capacity: number | null;
  facilities: string[];
  mapPosition: { x: number; y: number };
};

export interface HazardMonitoringDataSource {
  getFloodDamReading(): FloodDamReading;
  getLandslideReading(): LandslideReading;
  getShelters(): FixtureShelter[];
}

export const floodDamFixture: FloodDamReading = {
  stationName: 'Sample Reservoir · TEST ONLY',
  sampleAge: '2 min ago · simulated',
  rainfallIntensityMmPerHour: 22,
  rainfall24hMm: 96,
  riverLevelM: 4.8,
  currentStorageMcm: 79.2,
  totalStorageCapacityMcm: 90,
  currentWaterLevelM: 97.4,
  fullReservoirLevelM: 100,
  inflowCumecs: 210,
  outflowCumecs: 138,
  shuttersOpen: 2,
  totalShutters: 6,
  shutterLiftCm: 30,
  rainfallHistoryMm: [1, 0, 0, 1, 2, 1, 3, 5, 4, 2, 1, 3, 7, 9, 6, 4, 8, 11, 6, 4, 3, 5, 8, 7],
  riverLevelHistoryM: [
    3.7, 3.7, 3.8, 3.8, 3.9, 3.9, 4.0, 4.0, 4.1, 4.1, 4.2, 4.2, 4.3, 4.3, 4.4, 4.4, 4.5, 4.5, 4.6,
    4.6, 4.7, 4.7, 4.8, 4.8,
  ],
  damStorageHistoryPct: [
    72, 72.2, 72.3, 72.5, 72.8, 73, 73.1, 73.4, 74, 74.4, 75, 75.6, 76.2, 77, 77.5, 78, 79, 80, 81,
    82, 83, 85, 87, 88,
  ],
};

export const landslideFixture: LandslideReading = {
  soilMoisturePct: 68,
  cumulativeRainfall3dMm: 142,
  cumulativeRainfall5dMm: 188,
  groundTiltMm: null,
  continuousHeavyRain: false,
};

export const shelterFixtures: FixtureShelter[] = [
  {
    id: 'camp-school',
    kind: 'camp',
    name: 'Fictional Hillview Community School',
    distanceKm: 2.4,
    occupied: 85,
    capacity: 150,
    facilities: ['Drinking water', 'Food', 'First aid', 'Power backup'],
    mapPosition: { x: 74, y: 30 },
  },
  {
    id: 'camp-hall',
    kind: 'camp',
    name: 'Fictional Riverside Community Hall',
    distanceKm: 3.8,
    occupied: 42,
    capacity: 100,
    facilities: ['Drinking water', 'First aid'],
    mapPosition: { x: 70, y: 63 },
  },
  {
    id: 'candidate-ground',
    kind: 'candidate',
    name: 'Fictional Upper Ridge Open Ground',
    distanceKm: 1.7,
    occupied: null,
    capacity: null,
    facilities: ['Elevated open ground · requires field and geotechnical review'],
    mapPosition: { x: 35, y: 29 },
  },
  {
    id: 'candidate-building',
    kind: 'candidate',
    name: 'Fictional Hilltop Public Building',
    distanceKm: 2.1,
    occupied: null,
    capacity: null,
    facilities: ['Public building · accessibility and safety require review'],
    mapPosition: { x: 43, y: 70 },
  },
];

export const fixtureHazardMonitoringDataSource: HazardMonitoringDataSource = {
  getFloodDamReading: () => floodDamFixture,
  getLandslideReading: () => landslideFixture,
  getShelters: () => shelterFixtures,
};

export function classifyFloodRisk(reading: FloodDamReading): TestRiskLevel {
  const {
    rainfallIntensityMmPerHour,
    currentStorageMcm,
    totalStorageCapacityMcm,
    inflowCumecs,
    outflowCumecs,
  } = reading;
  if (
    rainfallIntensityMmPerHour === null ||
    currentStorageMcm === null ||
    totalStorageCapacityMcm === null ||
    inflowCumecs === null ||
    outflowCumecs === null ||
    totalStorageCapacityMcm <= 0 ||
    currentStorageMcm > totalStorageCapacityMcm ||
    rainfallIntensityMmPerHour < 0 ||
    currentStorageMcm < 0 ||
    inflowCumecs < 0 ||
    outflowCumecs < 0
  ) {
    return 'unavailable';
  }

  const storagePct = (currentStorageMcm / totalStorageCapacityMcm) * 100;
  let level: TestRiskLevel = 'safe';
  if (rainfallIntensityMmPerHour > 65 || (storagePct > 95 && inflowCumecs > outflowCumecs)) {
    level = 'critical';
  } else if (rainfallIntensityMmPerHour >= 35 || storagePct >= 85) {
    level = 'alert';
  } else if (rainfallIntensityMmPerHour >= 15 || storagePct >= 70) {
    level = 'watch';
  }
  return level;
}

export function classifyLandslideRisk(reading: LandslideReading): TestRiskLevel {
  const { soilMoisturePct, cumulativeRainfall3dMm, continuousHeavyRain } = reading;
  if (
    soilMoisturePct === null ||
    cumulativeRainfall3dMm === null ||
    continuousHeavyRain === null ||
    soilMoisturePct < 0 ||
    soilMoisturePct > 100 ||
    cumulativeRainfall3dMm < 0
  ) {
    return 'unavailable';
  }
  if (soilMoisturePct > 80 && continuousHeavyRain) return 'critical';
  if (soilMoisturePct >= 60 || cumulativeRainfall3dMm >= 100) return 'alert';
  if (soilMoisturePct >= 40 || cumulativeRainfall3dMm >= 50) return 'watch';
  return 'safe';
}

export function getSimulatedHoursToFull(reading: FloodDamReading) {
  const { currentStorageMcm, totalStorageCapacityMcm, inflowCumecs, outflowCumecs } = reading;
  if (
    currentStorageMcm === null ||
    totalStorageCapacityMcm === null ||
    inflowCumecs === null ||
    outflowCumecs === null ||
    totalStorageCapacityMcm <= currentStorageMcm ||
    inflowCumecs <= outflowCumecs
  ) {
    return null;
  }
  const netInflowCubicMetersPerHour = (inflowCumecs - outflowCumecs) * 3600;
  return ((totalStorageCapacityMcm - currentStorageMcm) * 1_000_000) / netInflowCubicMetersPerHour;
}
