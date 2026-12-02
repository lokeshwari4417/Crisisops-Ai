import { clamp } from '../utils/validation';
import { getRiskCategory } from './riskAssessment';

/**
 * Earthquake Impact Simulation Engine (Illustrative Mathematical Scoring Model)
 *
 * Factors:
 * - Magnitude (Mw 3.0 - 9.0)
 * - Distance from Epicentre (km, 1 - 250)
 * - Soil Condition (rock, stiff_soil, soft_soil, liquefiable)
 * - Building Vulnerability (modern_seismic, standard_code, aging_masonry, unreinforced)
 * - Population Density & Count
 *
 * Note: This is an educational planning model. It does NOT predict actual
 * structural damage or ground motion (PGA/PGV).
 */

const SOIL_AMPLIFICATION = {
  rock: 0.75,
  stiff_soil: 1.0,
  soft_soil: 1.25,
  liquefiable: 1.45,
};

const BUILDING_VULNERABILITY = {
  modern_seismic: 0.25,
  standard_code: 0.50,
  aging_masonry: 0.80,
  unreinforced: 1.0,
};

const DENSITY_FACTOR = {
  low: 0.25,
  medium: 0.55,
  high: 0.80,
  very_high: 1.0,
};

export function runEarthquakeSimulation(inputs) {
  const magnitude = clamp(inputs.magnitude ?? 6.2, 3.0, 9.0);
  const distanceKm = clamp(inputs.distanceKm ?? 25, 1, 250);
  const soilCondition = inputs.soilCondition || 'soft_soil';
  const buildingVulnerability = inputs.buildingVulnerability || 'aging_masonry';
  const populationDensity = inputs.populationDensity || 'high';
  const populationCount = clamp(inputs.populationCount ?? 25000, 100, 2000000);
  const buildingCount = clamp(inputs.buildingCount ?? 4500, 10, 500000);

  // Magnitude factor (exponential-like scaling from 3.0 to 9.0)
  const normMag = clamp((magnitude - 3.0) / 6.0, 0, 1);
  // Distance attenuation (closer = higher impact)
  const distanceAttenuation = clamp(1 / (1 + distanceKm / 35), 0.1, 1);
  const soilAmp = SOIL_AMPLIFICATION[soilCondition] ?? 1.0;
  const bldgVuln = BUILDING_VULNERABILITY[buildingVulnerability] ?? 0.5;
  const densityFactor = DENSITY_FACTOR[populationDensity] ?? 0.55;

  // Weighted components
  const seismicIntensityComponent = normMag * distanceAttenuation * soilAmp * 45;
  const structuralComponent = bldgVuln * 35;
  const exposureComponent = densityFactor * 20;

  const impactScore = Math.round(
    clamp(seismicIntensityComponent + structuralComponent + exposureComponent, 0, 100)
  );
  const category = getRiskCategory(impactScore);

  // Illustrative vulnerability distribution across building stock
  const highVulnPct = Math.round(clamp(bldgVuln * (impactScore / 100) * 65, 2, 70));
  const modVulnPct = Math.round(clamp((100 - highVulnPct) * 0.45, 5, 55));
  const lowVulnPct = Math.max(0, 100 - highVulnPct - modVulnPct);

  const estimatedAffectedPopulation = Math.round(
    populationCount * clamp((impactScore / 100) * 0.55, 0.03, 0.65)
  );
  const buildingsRequiringInspection = Math.round(
    buildingCount * ((highVulnPct + modVulnPct * 0.5) / 100)
  );

  const priorityZones = [
    {
      zone: 'Zone A — Epicentral & Soft-Soil Corridor',
      priority: impactScore >= 60 ? 'Critical' : 'High',
      focus: 'Immediate structural safety triage & search-and-rescue staging',
    },
    {
      zone: 'Zone B — Aging Masonry & Dense Residential',
      priority: impactScore >= 45 ? 'High' : 'Moderate',
      focus: 'Utility shutoff checks (gas/power) & temporary shelter activation',
    },
    {
      zone: 'Zone C — Critical Infrastructure & Hospitals',
      priority: 'High',
      focus: 'Backup generator verification & ambulance corridor clearance',
    },
  ];

  const actions = [];
  if (impactScore >= 75) {
    actions.push('Initiate Drop, Cover, and Hold On public safety protocols and aftershock alerts.');
    actions.push('Deploy urban search & rescue teams to high-vulnerability building clusters.');
    actions.push('Establish open-air assembly points away from unreinforced structures.');
  } else if (impactScore >= 50) {
    actions.push('Conduct rapid visual structural assessments on aging masonry and public buildings.');
    actions.push('Inspect bridges, overpasses, and water/gas mains for disruption.');
  } else {
    actions.push('Log seismic event, inspect critical lifelines, and review household preparedness.');
  }

  return {
    impactScore,
    category,
    vulnerabilityDistribution: {
      high: highVulnPct,
      moderate: modVulnPct,
      low: lowVulnPct,
    },
    estimatedAffectedPopulation,
    buildingsRequiringInspection,
    priorityZones,
    actions,
    assumptions: [
      'Simplified distance-attenuation and soil-amplification illustrative model.',
      'Does NOT predict actual Peak Ground Acceleration (PGA) or structural collapse.',
      'Building vulnerability percentages are planning estimates for resource staging.',
    ],
  };
}
