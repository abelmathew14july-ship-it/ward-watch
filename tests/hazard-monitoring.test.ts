import { describe, expect, it } from 'vitest';
import {
  classifyFloodRisk,
  classifyLandslideRisk,
  floodDamFixture,
  getSimulatedHoursToFull,
  landslideFixture,
} from '@/lib/data/hazard-monitoring';

describe('test-only flood and dam classifier', () => {
  it.each([
    [14.9, 69.9, 'safe'],
    [15, 50, 'watch'],
    [34.9, 50, 'watch'],
    [35, 50, 'alert'],
    [65, 50, 'alert'],
    [65.1, 50, 'critical'],
    [0, 70, 'watch'],
    [0, 85, 'alert'],
    [0, 95, 'alert'],
    [0, 95.1, 'critical'],
  ] as const)(
    'classifies rainfall %s mm/hr and storage %s%% as %s',
    (rainfall, storagePct, expected) => {
      const reading = {
        ...floodDamFixture,
        rainfallIntensityMmPerHour: rainfall,
        currentStorageMcm: storagePct,
        totalStorageCapacityMcm: 100,
        inflowCumecs: 12,
        outflowCumecs: 8,
      };
      expect(classifyFloodRisk(reading)).toBe(expected);
    },
  );

  it('does not mark storage above 95% critical when outflow matches or exceeds inflow', () => {
    expect(
      classifyFloodRisk({
        ...floodDamFixture,
        rainfallIntensityMmPerHour: 0,
        currentStorageMcm: 96,
        totalStorageCapacityMcm: 100,
        inflowCumecs: 8,
        outflowCumecs: 8,
      }),
    ).toBe('alert');
  });

  it.each([
    { rainfallIntensityMmPerHour: null },
    { totalStorageCapacityMcm: 0 },
    { currentStorageMcm: 101, totalStorageCapacityMcm: 100 },
  ])('returns unavailable for invalid or missing flood input: %o', (overrides) => {
    expect(classifyFloodRisk({ ...floodDamFixture, ...overrides })).toBe('unavailable');
  });

  it('computes only a simulated time-to-full estimate from positive net inflow', () => {
    expect(getSimulatedHoursToFull(floodDamFixture)).toBeCloseTo((10.8 * 1_000_000) / (72 * 3600));
    expect(
      getSimulatedHoursToFull({
        ...floodDamFixture,
        inflowCumecs: 100,
        outflowCumecs: 100,
      }),
    ).toBeNull();
  });
});

describe('test-only landslide classifier', () => {
  it.each([
    [39.9, 49.9, false, 'safe'],
    [40, 0, false, 'watch'],
    [20, 50, false, 'watch'],
    [60, 20, false, 'alert'],
    [20, 100, false, 'alert'],
    [80, 200, false, 'alert'],
    [80.1, 10, true, 'critical'],
    [80.1, 10, false, 'alert'],
  ] as const)(
    'classifies soil moisture %s%% and 3-day rain %s mm with heavy-rain=%s as %s',
    (soilMoisturePct, cumulativeRainfall3dMm, continuousHeavyRain, expected) => {
      expect(
        classifyLandslideRisk({
          ...landslideFixture,
          soilMoisturePct,
          cumulativeRainfall3dMm,
          continuousHeavyRain,
        }),
      ).toBe(expected);
    },
  );

  it.each([
    { soilMoisturePct: null },
    { cumulativeRainfall3dMm: null },
    { continuousHeavyRain: null },
    { soilMoisturePct: 101 },
  ])('returns unavailable for missing or invalid slope inputs: %o', (overrides) => {
    expect(classifyLandslideRisk({ ...landslideFixture, ...overrides })).toBe('unavailable');
  });
});
