import { clamp } from '../utils/validation';
import { getRiskCategory } from './riskAssessment';

/**
 * Flood Risk Simulation Engine (Illustrative Weighted Scoring Model)
 *
 * Weights (sum = 1.00):
 * - Rainfall Intensity (mm/hr): 0.25
 * - River Water Level (m):      0.22
 * - Drainage Efficiency:        0.18
 * - Ground Elevation:           0.15
 * - Population Exposure:        0.10
 * - Rainfall Duration (hrs):    0.10
 *
 * Note: These weights and thresholds are illustrative educational design choices,
 * not official meteorological or hydrological thresholds.
 */

export const FLOOD_WEIGHTS = {
  rainfallIntensity: 0.25,
  riverLevel: 0.22,
  drainageCondition: 0.18,
  elevationCategory: 0.15,
  populationDensity: 0.10,
  rainfallDuration: 0.10,
};

const DRAINAGE_SCORES = {
  good: 0.15,
  moderate: 0.45,
  poor: 0.78,
  blocked: 1.0,
};

const ELEVATION_SCORES = {
  high: 0.15,
  medium: 0.50,
  low: 0.85,
  coastal_basin: 1.0,
};

const DENSITY_SCORES = {
  low: 0.20,
  medium: 0.55,
  high: 0.85,
  very_high: 1.0,
};

export function runFloodSimulation(inputs) {
  const rainfallIntensity = clamp(inputs.rainfallIntensity ?? 80, 0, 300);
  const riverLevel = clamp(inputs.riverLevel ?? 4.5, 0, 15);
  const rainfallDuration = clamp(inputs.rainfallDuration ?? 6, 1, 72);
  const populationCount = clamp(inputs.populationCount ?? 15000, 100, 1000000);
  const availableRescueUnits = clamp(inputs.availableRescueUnits ?? 12, 0, 500);

  const drainageKey = inputs.drainageCondition || 'moderate';
  const elevationKey = inputs.elevationCategory || 'low';
  const densityKey = inputs.populationDensity || 'high';

  // Normalize each factor to [0, 1]
  const normRainfall = clamp(rainfallIntensity / 200, 0, 1);
  const normRiver = clamp(riverLevel / 10, 0, 1);
  const normDrainage = DRAINAGE_SCORES[drainageKey] ?? 0.5;
  const normElevation = ELEVATION_SCORES[elevationKey] ?? 0.5;
  const normDensity = DENSITY_SCORES[densityKey] ?? 0.5;
  const normDuration = clamp(rainfallDuration / 48, 0, 1);

  const contributions = {
    rainfallIntensity: Math.round(normRainfall * FLOOD_WEIGHTS.rainfallIntensity * 100 * 10) / 10,
    riverLevel: Math.round(normRiver * FLOOD_WEIGHTS.riverLevel * 100 * 10) / 10,
    drainageCondition: Math.round(normDrainage * FLOOD_WEIGHTS.drainageCondition * 100 * 10) / 10,
    elevationCategory: Math.round(normElevation * FLOOD_WEIGHTS.elevationCategory * 100 * 10) / 10,
    populationDensity: Math.round(normDensity * FLOOD_WEIGHTS.populationDensity * 100 * 10) / 10,
    rainfallDuration: Math.round(normDuration * FLOOD_WEIGHTS.rainfallDuration * 100 * 10) / 10,
  };

  const rawScore = Object.values(contributions).reduce((acc, v) => acc + v, 0);
  const riskScore = Math.round(clamp(rawScore, 0, 100));
  const category = getRiskCategory(riskScore);

  // Hypothetical exposure & resource demand estimates
  const exposureRatio = clamp((riskScore / 100) * 0.65, 0.05, 0.75);
  const estimatedExposedPopulation = Math.round(populationCount * exposureRatio);
  const estimatedDisplaced = Math.round(estimatedExposedPopulation * 0.45);

  const requiredRescueUnits = Math.max(2, Math.ceil(estimatedExposedPopulation / 1200));
  const rescueGap = Math.max(0, requiredRescueUnits - availableRescueUnits);

  const resourceDemand = {
    rescueVehicles: requiredRescueUnits,
    ambulances: Math.max(1, Math.ceil(estimatedExposedPopulation / 2500)),
    emergencyKits: Math.ceil(estimatedDisplaced / 4),
    drinkingWaterPacks: Math.ceil(estimatedExposedPopulation * 2),
    shelterCapacity: estimatedDisplaced,
    rescueGap,
  };

  const actions = [];
  if (riskScore >= 75) {
    actions.push('Issue immediate hypothetical evacuation advisory for low-lying and basin zones.');
    actions.push('Pre-position rescue boats, ambulances, and mobile medical units.');
    actions.push('Activate emergency shelters and backup power for critical facilities.');
  } else if (riskScore >= 50) {
    actions.push('Place emergency response teams on high alert and inspect drainage bottlenecks.');
    actions.push('Prepare shelter capacity and distribute emergency preparedness notices.');
    actions.push('Monitor river gauge levels every 30 minutes.');
  } else if (riskScore >= 25) {
    actions.push('Clear storm drains and culverts in moderate-risk neighborhoods.');
    actions.push('Verify communication channels and household emergency kits.');
  } else {
    actions.push('Maintain routine hydrological monitoring and standard drainage maintenance.');
  }

  return {
    riskScore,
    category,
    contributions,
    estimatedExposedPopulation,
    estimatedDisplaced,
    resourceDemand,
    actions,
    assumptions: [
      'Weighted linear scoring model normalized to 0–100 scale.',
      'Thresholds (0–24 Low, 25–49 Moderate, 50–74 High, 75–100 Critical) are illustrative.',
      'Exposure and resource estimates are proportional planning approximations.',
    ],
  };
}
