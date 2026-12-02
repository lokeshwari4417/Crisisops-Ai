export const CHECKLIST_CATEGORIES = [
  {
    id: 'flood',
    label: 'Flood Preparedness',
    tasks: [
      { id: 'fl_1', text: 'Store important documents in waterproof pouches', priority: 'High' },
      { id: 'fl_2', text: 'Identify elevated evacuation routes and nearest shelters', priority: 'High' },
      { id: 'fl_3', text: 'Prepare sandbags or flood barriers for ground-floor entryways', priority: 'Medium' },
      { id: 'fl_4', text: 'Move electrical appliances and valuables to upper levels', priority: 'High' },
      { id: 'fl_5', text: 'Stock at least 3 days of clean drinking water (3L/person/day)', priority: 'High' },
      { id: 'fl_6', text: 'Know how to shut off main electricity, gas, and water valves', priority: 'Medium' },
      { id: 'fl_7', text: 'Keep battery-powered radio and fully charged power banks ready', priority: 'Medium' },
    ],
  },
  {
    id: 'earthquake',
    label: 'Earthquake Preparedness',
    tasks: [
      { id: 'eq_1', text: 'Secure heavy furniture, bookshelves, and water heaters to wall studs', priority: 'High' },
      { id: 'eq_2', text: 'Identify safe "Drop, Cover, and Hold On" spots in every room', priority: 'High' },
      { id: 'eq_3', text: 'Keep sturdy shoes and a flashlight beside every bed', priority: 'Medium' },
      { id: 'eq_4', text: 'Establish a family out-of-area emergency contact person', priority: 'High' },
      { id: 'eq_5', text: 'Inspect home for unreinforced masonry or structural cracks', priority: 'Medium' },
      { id: 'eq_6', text: 'Keep a wrench near the main gas shutoff valve', priority: 'Medium' },
    ],
  },
  {
    id: 'cyclone',
    label: 'Cyclone / High Wind',
    tasks: [
      { id: 'cy_1', text: 'Trim dead tree branches and secure loose outdoor objects', priority: 'High' },
      { id: 'cy_2', text: 'Reinforce window shutters or prepare storm boarding', priority: 'High' },
      { id: 'cy_3', text: 'Charge all communication devices and backup batteries', priority: 'High' },
      { id: 'cy_4', text: 'Fill vehicle fuel tanks before storm landfall advisories', priority: 'Medium' },
      { id: 'cy_5', text: 'Prepare non-perishable food requiring no cooking', priority: 'Medium' },
    ],
  },
  {
    id: 'fire',
    label: 'Fire Safety',
    tasks: [
      { id: 'fi_1', text: 'Test smoke alarms and carbon monoxide detectors monthly', priority: 'High' },
      { id: 'fi_2', text: 'Maintain an accessible ABC-rated fire extinguisher', priority: 'High' },
      { id: 'fi_3', text: 'Plan and practice two escape routes from every room', priority: 'High' },
      { id: 'fi_4', text: 'Keep hallways and exit doors completely clear of clutter', priority: 'Medium' },
      { id: 'fi_5', text: 'Designate an outdoor family meeting point away from the building', priority: 'Medium' },
    ],
  },
  {
    id: 'general',
    label: 'General Emergency',
    tasks: [
      { id: 'ge_1', text: 'Assemble a 72-hour household emergency supply kit', priority: 'High' },
      { id: 'ge_2', text: 'Save local emergency services and municipal helpline numbers', priority: 'High' },
      { id: 'ge_3', text: 'Keep a small amount of cash in small denominations', priority: 'Medium' },
      { id: 'ge_4', text: 'Review first-aid basics and CPR procedures', priority: 'Medium' },
      { id: 'ge_5', text: 'Conduct a household emergency drill every 6 months', priority: 'Low' },
    ],
  },
];
