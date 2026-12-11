export const EQUIPMENT_TYPES = {
  Tractors: [
    'Mini Tractor',
    'Utility Tractor',
    '2WD Tractor',
    '4WD Tractor',
    'Orchard Tractor',
    'Heavy Duty Tractor',
  ],
  Harvesters: [
    'Combine Harvester',
    'Paddy Harvester',
    'Wheat Harvester',
    'Reaper Binder',
    'Sugarcane Harvester',
    'Potato / Groundnut Digger',
  ],
  Rotavators: [
    '5 Feet Rotavator',
    '6 Feet Rotavator',
    '7 Feet Rotavator',
    '8 Feet Heavy Rotavator',
    'Orchard Rotavator',
  ],
  Cultivators: [
    '9-Tyne Spring Cultivator',
    '11-Tyne Cultivator',
    'Rigid Tyne Cultivator',
    'Duckfoot Cultivator',
  ],
  'Seed Drills': [
    'Zero Till Seed Drill',
    'Multi-Crop Planter',
    'Seed Cum Fertilizer Drill',
    'Pneumatic Planter',
    'Happy Seeder',
  ],
  Ploughs: [
    '2-Bottom MB Plough',
    '3-Bottom Reversible MB Plough',
    'Disc Plough',
    'Subsoiler',
    'Disc Harrow',
  ],
  Threshers: [
    'Multi-Crop Thresher',
    'Wheat Thresher',
    'Paddy Thresher',
    'Maize Sheller',
    'Straw Reaper',
  ],
  Sprayers: [
    'Tractor Mounted Boom Sprayer',
    'Orchard Air Blast Sprayer',
    'Power Sprayer',
  ],
  Balers: [
    'Round Straw Baler',
    'Square Baler',
    'Fodder Baler',
  ],
  Trailers: [
    'Single Axle Trolley',
    '4-Wheel Hydraulic Tipping Trailer',
    'Heavy Duty Grain Trolley',
    'Water Tanker Trailer',
  ],
  'Irrigation Equipment': [
    'Diesel Water Pump',
    'Tractor PTO Water Pump',
    'Sprinkler Set',
    'Drip Irrigation Unit',
  ],
  'Other Farm Equipment': [
    'Laser Land Leveller',
    'Post Hole Digger',
    'Chaff Cutter',
    'Loader / Backhoe Attachment',
    'Straw Chopper / Mulcher',
  ],
};

export const EQUIPMENT_CATEGORIES = Object.keys(EQUIPMENT_TYPES);

// Map legacy database category names to the standardized 12 categories
export const LEGACY_CATEGORY_ALIASES = {
  'Tillage & Land Preparation': ['Rotavators', 'Cultivators', 'Ploughs', 'Other Farm Equipment'],
  Harvesting: ['Harvesters'],
  'Threshing & Post-Harvest': ['Threshers', 'Balers'],
  'Loading & Transport': ['Trailers', 'Other Farm Equipment'],
  'Fodder & Dairy': ['Other Farm Equipment', 'Balers'],
  'Irrigation & Water Management': ['Irrigation Equipment'],
  'Compact Tractor': ['Tractors'],
  'Mid-Range Tractor': ['Tractors'],
  'Heavy Duty Tractor': ['Tractors'],
  'Premium Tractor': ['Tractors'],
  'Farm Tractor': ['Tractors'],
  'Advanced Tractor': ['Tractors'],
  'Utility Tractor': ['Tractors'],
};

export const matchesEquipmentCategory = (tractorCategory, selectedCategory) => {
  if (!selectedCategory) return true;
  const normalizedSelected = String(selectedCategory).trim();
  const normalizedTractor = String(tractorCategory || '').trim();
  if (!normalizedTractor) return false;
  if (normalizedTractor.toLowerCase() === normalizedSelected.toLowerCase()) return true;
  const mappedCategories = LEGACY_CATEGORY_ALIASES[normalizedTractor];
  if (Array.isArray(mappedCategories)) {
    return mappedCategories.some((c) => c.toLowerCase() === normalizedSelected.toLowerCase());
  }
  return false;
};

export const CATEGORY_LABELS_HI = {
  Tractors: 'ट्रैक्टर',
  Harvesters: 'हार्वेस्टर',
  Rotavators: 'रोटावेटर',
  Cultivators: 'कल्टीवेटर',
  'Seed Drills': 'सीड ड्रिल / बुवाई मशीन',
  Ploughs: 'हल / प्लाऊ',
  Threshers: 'थ्रेशर',
  Sprayers: 'स्प्रेयर / छिड़काव यंत्र',
  Balers: 'बेलर',
  Trailers: 'ट्रॉली / ट्रेलर',
  'Irrigation Equipment': 'सिंचाई उपकरण',
  'Other Farm Equipment': 'अन्य कृषि उपकरण',
};

export const FARMING_ACTIVITIES = [
  {
    id: 'land-preparation',
    nameEn: 'Land Preparation',
    nameHi: 'भूमि तैयारी',
    descEn: 'Leveling, stubble mixing, and seedbed preparation',
    descHi: 'खेत समतल करना और बुवाई के लिए मिट्टी तैयार करना',
    categories: ['Tractors', 'Rotavators', 'Cultivators', 'Other Farm Equipment'],
  },
  {
    id: 'ploughing',
    nameEn: 'Ploughing',
    nameHi: 'जुताई',
    descEn: 'Deep tilling, clod breaking, and soil turning',
    descHi: 'गहरी जुताई और मिट्टी पलटने के लिए',
    categories: ['Tractors', 'Ploughs', 'Cultivators', 'Rotavators'],
  },
  {
    id: 'sowing',
    nameEn: 'Sowing',
    nameHi: 'बुवाई',
    descEn: 'Precision seed placement and fertilizer drilling',
    descHi: 'सटीक बीज और खाद बुवाई के लिए',
    categories: ['Seed Drills', 'Tractors'],
  },
  {
    id: 'irrigation',
    nameEn: 'Irrigation',
    nameHi: 'सिंचाई',
    descEn: 'Water pumping, sprinkler, and field irrigation setups',
    descHi: 'खेत में पानी पंप और सिंचाई व्यवस्था के लिए',
    categories: ['Irrigation Equipment'],
  },
  {
    id: 'crop-spraying',
    nameEn: 'Crop Spraying',
    nameHi: 'फसल छिड़काव',
    descEn: 'Boom and orchard spraying for crop protection',
    descHi: 'कीटनाशक व उर्वरक छिड़काव के लिए',
    categories: ['Sprayers', 'Tractors'],
  },
  {
    id: 'harvesting',
    nameEn: 'Harvesting',
    nameHi: 'कटाई',
    descEn: 'Combine harvesters, reapers, and crop diggers',
    descHi: 'फसल की समय पर और तेज़ कटाई के लिए',
    categories: ['Harvesters'],
  },
  {
    id: 'threshing',
    nameEn: 'Threshing',
    nameHi: 'गहाई / थ्रेशिंग',
    descEn: 'Grain separation, shelling, and straw baling',
    descHi: 'अनाज निकालने और भूसा प्रबंधन के लिए',
    categories: ['Threshers', 'Balers'],
  },
  {
    id: 'transportation',
    nameEn: 'Transportation',
    nameHi: 'ढुलाई / परिवहन',
    descEn: 'Grain, fertilizer, and produce haulage trailers',
    descHi: 'अनाज और उपज मंडी तक ले जाने के लिए',
    categories: ['Trailers', 'Tractors'],
  },
];

export const HORSEPOWER_CATEGORIES = new Set([
  'Tractors',
  'Harvesters',
  'Irrigation Equipment',
  'Tillage & Land Preparation',
  'Harvesting',
  'Loading & Transport',
]);

export const RENTAL_PRICE_UNITS = ['Per Day', 'Per Hour', 'Per Acre', 'Per Bigha', 'Per Quintal'];

export const EQUIPMENT_CONDITIONS = ['Excellent', 'Good', 'Fair'];
export const FUEL_TYPES = ['Diesel', 'Electric', 'Manual / PTO Driven', 'Petrol'];
