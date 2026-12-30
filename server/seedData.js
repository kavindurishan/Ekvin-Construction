export const SEED_PROJECTS = [
  {
    title: 'Aurelia Tropical Pavilion Villa',
    category: 'Residential',
    status: 'Completed',
    year: '2025',
    location: 'Bentota, Southern Province',
    area: '14,800 sq.ft',
    value: 'LKR 420M',
    duration: '16 Months',
    structuralSystem: 'Cantilevered Fair-Faced RC & Teak Louvers',
    client: 'Private Architectural Estate',
    image: '/assets/images/project-1.jpg',
    summary:
      'A tropical modernist estate featuring 8-meter post-tensioned concrete cantilevers, custom Burmese teak screening, and a 28-meter natural slate infinity reflection pool.',
    timeline: [
      { phase: 'Geotechnical & Deep Piling', pct: 100 },
      { phase: 'Post-Tensioned Superstructure', pct: 100 },
      { phase: 'Architectural Finishes & Teakwork', pct: 100 },
      { phase: 'Smart Automation & Handover', pct: 100 }
    ]
  },
  {
    title: 'Apex Financial & Tech Tower',
    category: 'Commercial',
    status: 'Completed',
    year: '2026',
    location: 'Colombo 02, Western Province',
    area: '285,000 sq.ft',
    value: 'LKR 6.8B',
    duration: '30 Months',
    structuralSystem: 'Composite Steel Core & Unitized Low-E Curtain Wall',
    client: 'Apex Holdings PLC',
    image: '/assets/images/project-2.jpg',
    summary:
      'Grade-A LEED Gold commercial headquarters featuring double-glazed solar-control curtain walls, automated seismic dampers, and a landscaped pedestrian plaza.',
    timeline: [
      { phase: '3-Level Diaphragm Wall Basement', pct: 100 },
      { phase: 'Composite Steel & RC Core (18F)', pct: 100 },
      { phase: 'Unitized Facade & Smart BMS', pct: 100 },
      { phase: 'Commissioning & LEED Certification', pct: 100 }
    ]
  },
  {
    title: 'Central Highlands Expressway Interchange',
    category: 'Infrastructure',
    status: 'Ongoing',
    year: '2026',
    location: 'Kadugannawa – Kandy Corridor',
    area: '4.6 km Multi-Tier Viaduct',
    value: 'LKR 14.2B',
    duration: '36 Months',
    structuralSystem: 'Precast Segmental Box-Girder Viaducts',
    client: 'National Highway Development Authority',
    image: '/assets/images/project-3.jpg',
    summary:
      'A three-level elevated highway interchange engineered across mountainous terrain using balanced-cantilever precast box girders and high-capacity Ekvin crane fleets.',
    timeline: [
      { phase: 'Slope Stabilization & Pier Foundations', pct: 100 },
      { phase: 'Segmental Box-Girder Erection', pct: 86 },
      { phase: 'Deck Waterproofing & Asphalt Paving', pct: 54 },
      { phase: 'Intelligent Highway Lighting & Tolling', pct: 25 }
    ]
  },
  {
    title: 'Ceylon Port Logistics & Cold-Chain Hub',
    category: 'Industrial',
    status: 'Completed',
    year: '2025',
    location: 'Katunayake Free Trade Zone',
    area: '195,000 sq.ft',
    value: 'LKR 2.9B',
    duration: '14 Months',
    structuralSystem: 'Clear-Span PEB Steel & Laser-Screeded Superflat Floor',
    client: 'Meridian Freight Logistics',
    image: '/assets/images/project-4.jpg',
    summary:
      'High-bay automated logistics facility with 18 dock-leveler bays, FM2 superflat fiber-reinforced warehouse floors, and an integrated 3-story glass operations wing.',
    timeline: [
      { phase: 'Soil Compaction & Dynamic Replacement', pct: 100 },
      { phase: 'PEB Portal Frame Erection', pct: 100 },
      { phase: 'Superflat Concrete & Dock Bays', pct: 100 },
      { phase: 'Fire Suppression & Office Fit-Out', pct: 100 }
    ]
  },
  {
    title: 'Verdant Sky Biophilic Residences',
    category: 'Residential',
    status: 'Completed',
    year: '2026',
    location: 'Rajagiriya, Colombo District',
    area: '164,000 sq.ft',
    value: 'LKR 3.6B',
    duration: '24 Months',
    structuralSystem: 'Board-Formed Architectural Concrete & Sky Planters',
    client: 'Verdant Urban Developments',
    image: '/assets/images/project-5.jpg',
    summary:
      'Luxury low-rise biophilic condominium community with integrated irrigated sky-gardens, courtyard water bodies, and passive tropical cross-ventilation.',
    timeline: [
      { phase: 'Foundation & Podium Structure', pct: 100 },
      { phase: 'Board-Formed Concrete Facade', pct: 100 },
      { phase: 'Courtyard Water Features & Landscape', pct: 100 },
      { phase: 'Resident Handover', pct: 100 }
    ]
  },
  {
    title: 'Mirissa Horizon Oceanfront Resort',
    category: 'Hospitality',
    status: 'Completed',
    year: '2025',
    location: 'Mirissa, Southern Coast',
    area: '92,000 sq.ft',
    value: 'LKR 2.4B',
    duration: '20 Months',
    structuralSystem: 'Marine-Grade Reinforced Concrete & Natural Granite',
    client: 'Horizon Hospitality Group',
    image: '/assets/images/project-6.jpg',
    summary:
      'Five-star coastal sanctuary featuring marine-grade corrosion-protected concrete structures, sunken fire-pit lounges, and a 45-meter beachfront infinity pool.',
    timeline: [
      { phase: 'Coastal Piling & Wave Protection', pct: 100 },
      { phase: 'Pavilion & Suite Construction', pct: 100 },
      { phase: 'Infinity Pool & Stone Cladding', pct: 100 },
      { phase: 'Hospitality Commissioning', pct: 100 }
    ]
  }
];

export const SEED_MACHINERY = [
  {
    name: 'Caterpillar 320D Hydraulic Excavator',
    brand: 'Caterpillar · Fleet Ready',
    category: 'Excavator',
    modes: ['rent', 'buy'],
    availability: 'Available',
    condition: 'Fleet Ready · Certified Unit',
    image: '/assets/images/machinery/cat-320d.jpg',
    rentDailyLKR: 0,
    rentMonthlyLKR: 0,
    buyPriceLKR: 0,
    specs: [],
    details: {
      weight: '21,500 kg (21.5 Ton)',
      power: 'Cat C6.4 ACERT (140 HP)',
      capacity: '',
      fuel: 'Diesel',
      operatorIncluded: 'Operator Included'
    }
  },
  {
    name: 'Komatsu PC200-8 Heavy Excavator',
    brand: 'Komatsu · High Demand',
    category: 'Excavator',
    modes: ['rent', 'buy'],
    availability: 'Available',
    condition: 'High Demand · Fleet Ready',
    image: '/assets/images/machinery/komatsu-pc200.jpg',
    rentDailyLKR: 0,
    rentMonthlyLKR: 0,
    buyPriceLKR: 0,
    specs: [],
    details: {
      weight: '20,000 kg (20 Ton)',
      power: 'Komatsu SAA6D107E-1 (148 HP)',
      capacity: '',
      fuel: 'Diesel',
      operatorIncluded: 'Operator Included'
    }
  },
  {
    name: 'Sakai SV512D Vibratory Road Roller',
    brand: 'Sakai · Asphalt & Soil Compaction',
    category: 'Roller',
    modes: ['rent', 'buy'],
    availability: 'Available',
    condition: 'Asphalt & Soil Compaction',
    image: '/assets/images/machinery/sakai-sv512d.jpg',
    rentDailyLKR: 0,
    rentMonthlyLKR: 0,
    buyPriceLKR: 0,
    specs: [],
    details: {
      weight: '10,500 kg (10.5 Ton)',
      power: 'Isuzu 4BG1T Turbo',
      capacity: '',
      fuel: 'Diesel',
      operatorIncluded: 'Operator Included'
    }
  },
  {
    name: 'JCB 3DX Super 4WD Backhoe Loader',
    brand: 'JCB · 2021',
    category: 'Backhoe',
    modes: ['rent', 'buy'],
    availability: 'Available',
    condition: 'For Rent / Sale · 2021 Spec',
    image: '/assets/images/machinery/jcb-3dx.jpg',
    rentDailyLKR: 0,
    rentMonthlyLKR: 0,
    buyPriceLKR: 0,
    specs: [],
    details: {
      weight: '7,460 kg',
      power: 'JCB 448 Diesel (92 HP)',
      capacity: '',
      fuel: 'Diesel',
      operatorIncluded: 'Operator Optional'
    }
  },
  {
    name: 'Isuzu Giga 10-Wheeler Tipper Truck',
    brand: 'Isuzu · Aggregate Haulage',
    category: 'Truck',
    modes: ['rent', 'buy'],
    availability: 'Available',
    condition: 'Aggregate Haulage · 18 CBM',
    image: '/assets/images/machinery/isuzu-tipper.jpg',
    rentDailyLKR: 0,
    rentMonthlyLKR: 0,
    buyPriceLKR: 0,
    specs: [],
    details: {
      weight: '18 Cubic Meters (CBM) Box',
      power: 'Isuzu 6WF1 Turbocharged Diesel',
      capacity: '18 CBM',
      fuel: 'Diesel',
      operatorIncluded: 'Operator Included'
    }
  },
  {
    name: 'Caterpillar 140K Motor Grader',
    brand: 'Caterpillar · Road Leveling',
    category: 'Specialized',
    modes: ['rent'],
    availability: 'Reserved',
    condition: 'Road Leveling · Precision Grader',
    image: '/assets/images/machinery/cat-grader.jpg',
    rentDailyLKR: 0,
    rentMonthlyLKR: 0,
    buyPriceLKR: 0,
    specs: [],
    details: {
      weight: '17,500 kg',
      power: 'Cat C7 ACERT (190 HP)',
      capacity: '',
      fuel: 'Diesel',
      operatorIncluded: 'Operator Included'
    }
  },
  {
    name: 'Bomag BW211 D-4 Heavy Soil Compactor',
    brand: 'BOMAG · 2020',
    category: 'Roller',
    modes: ['buy'],
    availability: 'Available',
    condition: 'FOR SALE · 2020 Model',
    image: '/assets/images/machinery/bomag-compactor.jpg',
    rentDailyLKR: 0,
    rentMonthlyLKR: 0,
    buyPriceLKR: 0,
    specs: [],
    details: {
      weight: '11,200 kg (11.2 Ton)',
      power: 'Deutz Turbo Diesel',
      capacity: '',
      fuel: 'Diesel',
      operatorIncluded: 'Operator Not Included'
    }
  },
  {
    name: 'Sany 37m Truck-Mounted Concrete Pump',
    brand: 'SANY · High-Rise Ready',
    category: 'Specialized',
    modes: ['rent'],
    availability: 'Available',
    condition: 'High-Rise Ready · 37m Reach',
    image: '/assets/images/machinery/concrete-pump.jpg',
    rentDailyLKR: 0,
    rentMonthlyLKR: 0,
    buyPriceLKR: 0,
    specs: [],
    details: {
      weight: '37m Reach / 140 m³/h',
      power: 'Heavy Duty Chassis',
      capacity: '37 Meter Reach',
      fuel: 'Diesel',
      operatorIncluded: 'Operator Included'
    }
  }
];
