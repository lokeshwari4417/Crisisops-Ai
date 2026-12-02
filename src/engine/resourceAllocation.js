/**
 * Deterministic Emergency Resource Allocation Engine
 *
 * Prioritizes affected zones by:
 * 1. User-defined Priority (Critical=4, High=3, Moderate=2, Low=1)
 * 2. Simulated Severity (0-100)
 * 3. Zone Population
 *
 * Guarantees:
 * - Never allocates more than available stock.
 * - Never produces negative quantities.
 * - Deterministic and repeatable results.
 */

const PRIORITY_WEIGHT = {
  Critical: 4,
  High: 3,
  Moderate: 2,
  Low: 1,
};

export function computeZoneDemand(zone) {
  const pop = Math.max(0, Number(zone.population) || 0);
  const sev = Math.max(0, Math.min(100, Number(zone.severity) || 50)) / 100;
  return {
    rescueVehicles: Math.max(1, Math.ceil((pop / 2500) * (0.5 + sev))),
    ambulances: Math.max(1, Math.ceil((pop / 4000) * (0.5 + sev))),
    emergencyKits: Math.max(5, Math.ceil((pop / 12) * (0.4 + sev))),
    drinkingWaterPacks: Math.max(10, Math.ceil((pop / 4) * (0.5 + sev))),
    foodPacks: Math.max(10, Math.ceil((pop / 5) * (0.5 + sev))),
    medicalKits: Math.max(2, Math.ceil((pop / 40) * (0.4 + sev))),
    shelterCapacity: Math.max(10, Math.ceil((pop * 0.25) * (0.3 + sev))),
  };
}

export function allocateResourcesAuto(inventory, zones) {
  const remaining = {};
  inventory.forEach((item) => {
    remaining[item.key] = Math.max(0, Number(item.quantity) || 0);
  });

  // Sort zones deterministically by priority, then severity, then population
  const sortedZones = [...zones].sort((a, b) => {
    const pDiff = (PRIORITY_WEIGHT[b.priority] || 1) - (PRIORITY_WEIGHT[a.priority] || 1);
    if (pDiff !== 0) return pDiff;
    const sDiff = (Number(b.severity) || 0) - (Number(a.severity) || 0);
    if (sDiff !== 0) return sDiff;
    return (Number(b.population) || 0) - (Number(a.population) || 0);
  });

  const allocations = {};
  const totalDemand = {};
  const totalAllocated = {};

  inventory.forEach((item) => {
    totalDemand[item.key] = 0;
    totalAllocated[item.key] = 0;
  });

  sortedZones.forEach((zone) => {
    const demand = computeZoneDemand(zone);
    allocations[zone.id] = {};

    inventory.forEach((item) => {
      const req = Math.max(0, demand[item.key] || 0);
      const avail = Math.max(0, remaining[item.key] || 0);
      const given = Math.min(req, avail);

      allocations[zone.id][item.key] = {
        requested: req,
        allocated: given,
        shortage: Math.max(0, req - given),
      };

      remaining[item.key] = Math.max(0, avail - given);
      totalDemand[item.key] += req;
      totalAllocated[item.key] += given;
    });
  });

  const summary = inventory.map((item) => {
    const initial = Math.max(0, Number(item.quantity) || 0);
    const dem = totalDemand[item.key] || 0;
    const alloc = totalAllocated[item.key] || 0;
    const rem = remaining[item.key] || 0;
    const shortage = Math.max(0, dem - alloc);
    const fulfillmentPct = dem > 0 ? Math.round((alloc / dem) * 100) : 100;

    return {
      ...item,
      initial,
      demand: dem,
      allocated: alloc,
      remaining: rem,
      shortage,
      fulfillmentPct,
    };
  });

  return {
    allocations,
    remaining,
    summary,
  };
}
