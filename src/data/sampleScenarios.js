import { runFloodSimulation } from '../engine/floodSimulation';
import { runEarthquakeSimulation } from '../engine/earthquakeSimulation';

const floodInputs = [
  {
    id: 'demo_flood_1',
    name: 'Demo: Monsoon River Basin Surge',
    type: 'flood',
    isDemo: true,
    createdAt: '2026-11-28T09:30:00.000Z',
    inputs: {
      rainfallIntensity: 145,
      riverLevel: 7.8,
      drainageCondition: 'poor',
      elevationCategory: 'low',
      populationDensity: 'high',
      rainfallDuration: 18,
      populationCount: 32000,
      availableRescueUnits: 14,
    },
  },
  {
    id: 'demo_flood_2',
    name: 'Demo: Coastal Flash Flood Event',
    type: 'flood',
    isDemo: true,
    createdAt: '2026-11-29T14:15:00.000Z',
    inputs: {
      rainfallIntensity: 190,
      riverLevel: 8.5,
      drainageCondition: 'blocked',
      elevationCategory: 'coastal_basin',
      populationDensity: 'very_high',
      rainfallDuration: 24,
      populationCount: 54000,
      availableRescueUnits: 18,
    },
  },
  {
    id: 'demo_flood_3',
    name: 'Demo: Moderate Urban Storm Runoff',
    type: 'flood',
    isDemo: true,
    createdAt: '2026-11-30T11:00:00.000Z',
    inputs: {
      rainfallIntensity: 55,
      riverLevel: 3.2,
      drainageCondition: 'moderate',
      elevationCategory: 'medium',
      populationDensity: 'medium',
      rainfallDuration: 5,
      populationCount: 12000,
      availableRescueUnits: 10,
    },
  },
];

const eqInputs = [
  {
    id: 'demo_eq_1',
    name: 'Demo: Shallow Fault Urban Tremor (Mw 6.4)',
    type: 'earthquake',
    isDemo: true,
    createdAt: '2026-11-27T16:45:00.000Z',
    inputs: {
      magnitude: 6.4,
      distanceKm: 18,
      soilCondition: 'soft_soil',
      buildingVulnerability: 'aging_masonry',
      populationDensity: 'high',
      populationCount: 45000,
      buildingCount: 7200,
    },
  },
  {
    id: 'demo_eq_2',
    name: 'Demo: Major Liquefaction Zone Quake (Mw 7.3)',
    type: 'earthquake',
    isDemo: true,
    createdAt: '2026-11-29T08:20:00.000Z',
    inputs: {
      magnitude: 7.3,
      distanceKm: 12,
      soilCondition: 'liquefiable',
      buildingVulnerability: 'unreinforced',
      populationDensity: 'very_high',
      populationCount: 80000,
      buildingCount: 12500,
    },
  },
  {
    id: 'demo_eq_3',
    name: 'Demo: Distant Bedrock Seismic Event (Mw 5.2)',
    type: 'earthquake',
    isDemo: true,
    createdAt: '2026-12-01T07:10:00.000Z',
    inputs: {
      magnitude: 5.2,
      distanceKm: 85,
      soilCondition: 'rock',
      buildingVulnerability: 'modern_seismic',
      populationDensity: 'medium',
      populationCount: 18000,
      buildingCount: 3100,
    },
  },
];

export const SAMPLE_SCENARIOS = [
  ...floodInputs.map((s) => ({
    ...s,
    results: runFloodSimulation(s.inputs),
  })),
  ...eqInputs.map((s) => ({
    ...s,
    results: runEarthquakeSimulation(s.inputs),
  })),
];
