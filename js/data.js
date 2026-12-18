/* ==========================================================================
   EKVIN CONSTRUCTION — PROJECTS, HEAVY MACHINERY & REGIONAL TELEMETRY DATA
   ========================================================================== */

window.EKVIN_DATA = {
  exchangeRateUSD: 300, // 1 USD ≈ 300 LKR (live display converter)

  projects: [
    {
      id: 'proj-1',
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
      image: 'assets/images/project-1.jpg',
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
      id: 'proj-2',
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
      image: 'assets/images/project-2.jpg',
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
      id: 'proj-3',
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
      image: 'assets/images/project-3.jpg',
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
      id: 'proj-4',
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
      image: 'assets/images/project-4.jpg',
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
      id: 'proj-5',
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
      image: 'assets/images/project-5.jpg',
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
      id: 'proj-6',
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
      image: 'assets/images/project-6.jpg',
      summary:
        'Five-star coastal sanctuary featuring marine-grade corrosion-protected concrete structures, sunken fire-pit lounges, and a 45-meter beachfront infinity pool.',
      timeline: [
        { phase: 'Coastal Piling & Wave Protection', pct: 100 },
        { phase: 'Pavilion & Suite Construction', pct: 100 },
        { phase: 'Infinity Pool & Stone Cladding', pct: 100 },
        { phase: 'Hospitality Commissioning', pct: 100 }
      ]
    }
  ],

  machinery: [
    {
      id: 'mach-excavator',
      name: 'CAT 320 GC Hydraulic Excavator',
      brand: 'Caterpillar · 2024',
      category: 'Earthmoving',
      modes: ['rent', 'buy'],
      availability: 'Available Today',
      condition: 'Low-Hour Certified (1,120 hrs)',
      image: 'assets/images/machine-excavator.jpg',
      rentDailyLKR: 78000,
      rentMonthlyLKR: 1850000,
      buyPriceLKR: 48500000,
      specs: [
        { label: 'Engine Power', value: '146 HP', pct: 76 },
        { label: 'Op. Weight', value: '20.5 Ton', pct: 82 },
        { label: 'Dig Depth', value: '6.72 m', pct: 88 }
      ],
      details: {
        weight: '20,500 kg',
        power: '146 HP (109 kW)',
        capacity: '1.19 m³ Bucket',
        fuel: 'Smart Eco Diesel',
        operatorIncluded: 'Optional (+LKR 8,500/day)'
      }
    },
    {
      id: 'mach-crane',
      name: 'Liebherr LTM 1090 Mobile Crane',
      brand: 'Liebherr · 2023',
      category: 'Heavy Lifting',
      modes: ['rent', 'buy'],
      availability: 'Available Today',
      condition: 'Factory Inspected · Certified Boom',
      image: 'assets/images/machine-crane.jpg',
      rentDailyLKR: 195000,
      rentMonthlyLKR: 4600000,
      buyPriceLKR: 165000000,
      specs: [
        { label: 'Max Lift', value: '90 Ton', pct: 95 },
        { label: 'Boom Reach', value: '60.0 m', pct: 92 },
        { label: 'Engine Power', value: '449 HP', pct: 96 }
      ],
      details: {
        weight: '48,000 kg',
        power: '449 HP (330 kW)',
        capacity: '90 Metric Tons',
        fuel: '6-Cyl Turbo Diesel',
        operatorIncluded: 'Certified Crane Operator Included'
      }
    },
    {
      id: 'mach-dozer',
      name: 'Komatsu D65EX-18 Crawler Dozer',
      brand: 'Komatsu · 2024',
      category: 'Earthmoving',
      modes: ['rent', 'buy'],
      availability: 'Ready for Dispatch',
      condition: 'Brand New & Fleet Units',
      image: 'assets/images/machine-dozer.jpg',
      rentDailyLKR: 92000,
      rentMonthlyLKR: 2200000,
      buyPriceLKR: 64000000,
      specs: [
        { label: 'Engine Power', value: '217 HP', pct: 85 },
        { label: 'Op. Weight', value: '21.8 Ton', pct: 86 },
        { label: 'Blade Cap.', value: '5.61 m³', pct: 90 }
      ],
      details: {
        weight: '21,840 kg',
        power: '217 HP (162 kW)',
        capacity: '5.61 m³ SIGMADOZER',
        fuel: 'SAA6D114E-6 Diesel',
        operatorIncluded: 'Optional (+LKR 9,000/day)'
      }
    },
    {
      id: 'mach-loader',
      name: 'Volvo L120H Wheel Loader',
      brand: 'Volvo CE · 2024',
      category: 'Material Handling',
      modes: ['rent', 'buy'],
      availability: 'Available Today',
      condition: 'Showroom Grade · Warranty',
      image: 'assets/images/machine-loader.jpg',
      rentDailyLKR: 68000,
      rentMonthlyLKR: 1620000,
      buyPriceLKR: 52000000,
      specs: [
        { label: 'Engine Power', value: '272 HP', pct: 88 },
        { label: 'Op. Weight', value: '20.0 Ton', pct: 80 },
        { label: 'Bucket Cap.', value: '3.6 m³', pct: 84 }
      ],
      details: {
        weight: '20,100 kg',
        power: '272 HP (200 kW)',
        capacity: '3.6 m³ General Purpose',
        fuel: 'Volvo D8J Stage V',
        operatorIncluded: 'Optional (+LKR 8,000/day)'
      }
    },
    {
      id: 'mach-backhoe',
      name: 'JCB 3CX Eco Backhoe Loader',
      brand: 'JCB · 2025',
      category: 'Utility & Urban',
      modes: ['rent', 'buy'],
      availability: '6 Units In Stock',
      condition: 'Brand New 2025 Spec',
      image: 'assets/images/machine-backhoe.jpg',
      rentDailyLKR: 36000,
      rentMonthlyLKR: 820000,
      buyPriceLKR: 24500000,
      specs: [
        { label: 'Engine Power', value: '92 HP', pct: 62 },
        { label: 'Op. Weight', value: '8.1 Ton', pct: 55 },
        { label: 'Dig Depth', value: '5.46 m', pct: 74 }
      ],
      details: {
        weight: '8,135 kg',
        power: '92 HP (68.6 kW)',
        capacity: '1.0 m³ Shovel / 4WD',
        fuel: 'EcoMAX High-Efficiency',
        operatorIncluded: 'Optional (+LKR 6,500/day)'
      }
    },
    {
      id: 'mach-roller',
      name: 'BOMAG BW 211 D-5 Soil Compactor',
      brand: 'BOMAG · 2024',
      category: 'Road & Compaction',
      modes: ['rent', 'buy'],
      availability: 'Available Today',
      condition: 'Road-Ready Certified',
      image: 'assets/images/machine-roller.jpg',
      rentDailyLKR: 48000,
      rentMonthlyLKR: 1120000,
      buyPriceLKR: 31000000,
      specs: [
        { label: 'Engine Power', value: '130 HP', pct: 72 },
        { label: 'Op. Weight', value: '11.2 Ton', pct: 68 },
        { label: 'Drum Width', value: '2.13 m', pct: 86 }
      ],
      details: {
        weight: '11,200 kg',
        power: '130 HP (95 kW)',
        capacity: '236 kN Centrifugal Force',
        fuel: 'Deutz TCD 3.6 Diesel',
        operatorIncluded: 'Optional (+LKR 7,000/day)'
      }
    }
  ],

  regions: [
    {
      id: 'colombo',
      name: 'Colombo HQ & Main Fleet Depot',
      coords: '6.9271° N, 79.8612° E',
      activeProjects: 14,
      fleetUnits: 42,
      highlight: 'Apex Financial Tower, Verdant Sky Residences & 24/7 Heavy Equipment Yard.',
      cx: 94,
      cy: 266
    },
    {
      id: 'katunayake',
      name: 'Katunayake Industrial Zone',
      coords: '7.1699° N, 79.8884° E',
      activeProjects: 6,
      fleetUnits: 18,
      highlight: 'Ceylon Port Logistics Hub, PEB steel fabrication yard & heavy transport staging.',
      cx: 92,
      cy: 224
    },
    {
      id: 'kandy',
      name: 'Central Highlands Corridor',
      coords: '7.2906° N, 80.6337° E',
      activeProjects: 5,
      fleetUnits: 24,
      highlight: 'Expressway multi-tier interchange viaducts & hill-country geotechnical works.',
      cx: 158,
      cy: 215
    },
    {
      id: 'galle',
      name: 'Southern Coast & Hospitality Hub',
      coords: '6.0535° N, 80.2210° E',
      activeProjects: 9,
      fleetUnits: 16,
      highlight: 'Aurelia Bentota Villa, Mirissa Horizon Oceanfront Resort & marine piling works.',
      cx: 122,
      cy: 342
    },
    {
      id: 'hambantota',
      name: 'Hambantota Port & Civil Base',
      coords: '6.1429° N, 81.1212° E',
      activeProjects: 4,
      fleetUnits: 19,
      highlight: 'Bulk earthmoving, highway compaction fleets & industrial park infrastructure.',
      cx: 194,
      cy: 330
    }
  ]
};
