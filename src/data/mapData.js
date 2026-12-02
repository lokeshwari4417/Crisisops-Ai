/**
 * Fictional Town Map Graph: "Riverdale Sector" (Offline SVG Grid)
 * Coordinates are on a 800x500 canvas.
 */

export const MAP_NODES = [
  { id: 'N1', label: 'North Residential', type: 'residential', x: 110, y: 90 },
  { id: 'N2', label: 'Riverbank Zone (Affected)', type: 'affected', x: 310, y: 85 },
  { id: 'N3', label: 'Central Hub', type: 'junction', x: 310, y: 230 },
  { id: 'N4', label: 'East Ridge Shelter', type: 'shelter', x: 670, y: 110 },
  { id: 'N5', label: 'Old Market (Affected)', type: 'affected', x: 130, y: 310 },
  { id: 'N6', label: 'General Hospital', type: 'hospital', x: 490, y: 220 },
  { id: 'N7', label: 'Fire & Rescue HQ', type: 'emergency', x: 490, y: 380 },
  { id: 'N8', label: 'South Valley Shelter', type: 'shelter', x: 680, y: 400 },
  { id: 'N9', label: 'Westridge Homes', type: 'residential', x: 120, y: 430 },
  { id: 'N10', label: 'Highland School Shelter', type: 'shelter', x: 320, y: 420 },
];

export const MAP_EDGES = [
  { id: 'E1', from: 'N1', to: 'N2', distance: 2.1, roadName: 'North River Rd' },
  { id: 'E2', from: 'N1', to: 'N5', distance: 2.4, roadName: 'West Ave' },
  { id: 'E3', from: 'N2', to: 'N3', distance: 1.6, roadName: 'Bridge St' },
  { id: 'E4', from: 'N2', to: 'N4', distance: 3.8, roadName: 'Ridgeway Hwy' },
  { id: 'E5', from: 'N3', to: 'N5', distance: 2.0, roadName: 'Market Blvd' },
  { id: 'E6', from: 'N3', to: 'N6', distance: 1.9, roadName: 'Civic Center Dr' },
  { id: 'E7', from: 'N3', to: 'N10', distance: 2.1, roadName: 'South Main St' },
  { id: 'E8', from: 'N4', to: 'N6', distance: 2.3, roadName: 'Hospital Hill Rd' },
  { id: 'E9', from: 'N5', to: 'N9', distance: 1.4, roadName: 'Valley Ln' },
  { id: 'E10', from: 'N6', to: 'N7', distance: 1.7, roadName: 'Responder Way' },
  { id: 'E11', from: 'N6', to: 'N8', distance: 2.7, roadName: 'Eastbound Pkwy' },
  { id: 'E12', from: 'N7', to: 'N8', distance: 2.0, roadName: 'South Ridge Rd' },
  { id: 'E13', from: 'N7', to: 'N10', distance: 1.8, roadName: 'Highland Connector' },
  { id: 'E14', from: 'N9', to: 'N10', distance: 2.1, roadName: 'Schoolhouse Rd' },
];
