export const DEFAULT_RESOURCES = [
  { key: 'rescueVehicles', name: 'Rescue Vehicles', unit: 'units', quantity: 24 },
  { key: 'ambulances', name: 'Ambulances', unit: 'units', quantity: 16 },
  { key: 'emergencyKits', name: 'Emergency Kits', unit: 'kits', quantity: 1200 },
  { key: 'drinkingWaterPacks', name: 'Drinking Water Packs', unit: 'packs', quantity: 4500 },
  { key: 'foodPacks', name: 'Food Packs', unit: 'packs', quantity: 3800 },
  { key: 'medicalKits', name: 'Medical Kits', unit: 'kits', quantity: 420 },
  { key: 'shelterCapacity', name: 'Shelter Capacity', unit: 'beds', quantity: 2800 },
];

export const DEFAULT_ZONES = [
  {
    id: 'zone_north_basin',
    name: 'North River Basin (Demo)',
    population: 8500,
    priority: 'Critical',
    severity: 86,
  },
  {
    id: 'zone_old_market',
    name: 'Old Market District (Demo)',
    population: 6200,
    priority: 'High',
    severity: 68,
  },
  {
    id: 'zone_east_industrial',
    name: 'East Industrial Park (Demo)',
    population: 3400,
    priority: 'Moderate',
    severity: 48,
  },
  {
    id: 'zone_south_heights',
    name: 'South Heights Suburb (Demo)',
    population: 4100,
    priority: 'Low',
    severity: 26,
  },
];
