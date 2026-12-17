import type { BannerSettings, CompanySettings, Product, SeoSettings } from '../types';

export const COMPANY_LOGO_PATH = '/assets/aistudio/2023-07-30_26cf0211.jpg';

export const AVAILABLE_STUDIO_IMAGES = [
  {
    label: '90 MM Briquettes Plant Hero (16:9)',
    url: '/src/assets/images/hero_90mm_biomass_plant_1797487313363.jpg',
  },
  {
    label: '90 MM Extrusion Press Line (16:9)',
    url: '/src/assets/images/process_90mm_briquette_press_1797487314558.jpg',
  },
  {
    label: '90 MM Biomass Briquettes Stack (4:3)',
    url: '/src/assets/images/product_90mm_briquettes_hq_1797487315048.jpg',
  },
  {
    label: '8 MM Biomass Briquettes',
    url: '/src/assets/images/product_8mm_briquettes_1797485077295.jpg',
  },
  {
    label: '16 MM Biomass Briquettes (4:3)',
    url: '/src/assets/images/product_16mm_briquettes_1797488131310.jpg',
  },
  {
    label: 'Quality Inspection & Dispatch',
    url: '/src/assets/images/quality_inspection_dispatch_1797485098137.jpg',
  },
  {
    label: 'Exterior Biomass Plant (16:9)',
    url: '/src/assets/images/hero_biomass_factory_1797485074862.jpg',
  },
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: '90-mm-biomass-briquettes',
    name: '90 MM Briquettes',
    slug: '90-mm-biomass-briquettes',
    category: 'Cylindrical Briquettes',
    shortDescription:
      'High-density 90 MM cylindrical biomass fuel engineered for industrial boilers, furnaces, and continuous thermal operations.',
    fullDescription:
      'Our 90 MM Biomass Briquettes are mechanically compressed from dry agricultural and forestry biomass residues without synthetic binders. Designed for large-scale industrial boilers and thermal fluid heaters, they offer uniform feeding, clean handling, and reliable combustion characteristics for continuous manufacturing shifts.',
    imageUrl: '/src/assets/images/product_90mm_briquettes_hq_1797487315048.jpg',
    imageAlt: '90 MM Biomass Briquettes manufactured by Maruti Bio Energy in Gujarat',
    whatsappMessage:
      'Hello Maruti Bio Energy, I am interested in your 90 MM Biomass Briquettes. Please share product details, pricing and availability.',
    applications: [
      'Industrial Steam Boilers',
      'Thermic Fluid Heaters',
      'Textile Dyeing & Processing Units',
      'Chemical & Pharmaceutical Plants',
      'Paper & Pulp Mills',
      'Food Processing Boilers',
    ],
    specifications: [
      { label: 'Diameter / Format', value: '90 MM Cylindrical Briquettes' },
      { label: 'Raw Material', value: 'Agricultural & Agro-Forestry Biomass (Editable in Admin)' },
      { label: 'Gross Calorific Value (GCV)', value: 'Provided per batch test report (Editable in Admin)' },
      { label: 'Moisture Content', value: 'Batch-verified prior to dispatch (Editable in Admin)' },
      { label: 'Ash Content', value: 'Lab-tested per lot (Editable in Admin)' },
      { label: 'Packaging & Dispatch', value: 'Loose bulk / Jumbo FIBC bags (Editable in Admin)' },
    ],
    sortOrder: 1,
    isActive: true,
  },
  {
    id: '8-mm-biomass-briquettes',
    name: '8 MM Briquettes',
    slug: '8-mm-biomass-briquettes',
    category: 'Pellet & Mini Briquettes',
    shortDescription:
      'Compact 8 MM biomass fuel suitable for automated feeding systems, hot air generators, and precision industrial heating.',
    fullDescription:
      'Our 8 MM Biomass Briquettes provide consistent granular sizing tailored for automated stoker boilers, gasifiers, and controlled-feed burners. Manufactured under controlled pressure from screened biomass feedstock, they enable smooth hopper flow and dependable thermal delivery across commercial and industrial plants.',
    imageUrl: '/src/assets/images/product_8mm_briquettes_1797485077295.jpg',
    imageAlt: '8 MM Biomass Briquettes and pellets produced by Maruti Bio Energy',
    whatsappMessage:
      'Hello Maruti Bio Energy, I am interested in your 8 MM Biomass Briquettes. Please share product details, pricing and availability.',
    applications: [
      'Automated Stoker Boilers',
      'Hot Air Generators',
      'Biomass Gasifiers',
      'Food & Agro Drying Units',
      'Ceramic Kiln Pre-Heating',
      'Commercial Thermal Systems',
    ],
    specifications: [
      { label: 'Diameter / Format', value: '8 MM Uniform Cylindrical Form' },
      { label: 'Raw Material', value: 'Screened Agro-Biomass Residue (Editable in Admin)' },
      { label: 'Gross Calorific Value (GCV)', value: 'Provided per batch test report (Editable in Admin)' },
      { label: 'Moisture Content', value: 'Batch-verified prior to dispatch (Editable in Admin)' },
      { label: 'Ash Content', value: 'Lab-tested per lot (Editable in Admin)' },
      { label: 'Packaging & Dispatch', value: 'HDPE bags / Bulk tipper supply (Editable in Admin)' },
    ],
    sortOrder: 2,
    isActive: true,
  },
  {
    id: '16-mm-biomass-briquettes',
    name: '16 MM Briquettes',
    slug: '16-mm-biomass-briquettes',
    category: 'Cylindrical Briquettes',
    shortDescription:
      'Uniform 16 MM cylindrical biomass briquettes engineered for stoker boilers, thermic fluid heaters, and continuous industrial combustion.',
    fullDescription:
      'Maruti Bio Energy 16 MM Biomass Briquettes are high-density cylindrical biofuel pellets compressed from dry agricultural and sawdust biomass without synthetic binders. Their balanced 16 MM diameter supports smooth conveyor handling, steady air-flow combustion, and dependable thermal output in industrial boilers, gasifiers, and process heaters.',
    imageUrl: '/src/assets/images/product_16mm_briquettes_1797488131310.jpg',
    imageAlt: '16 MM Biomass Briquettes industrial biofuel produced by Maruti Bio Energy',
    whatsappMessage:
      'Hello Maruti Bio Energy, I am interested in your 16 MM Biomass Briquettes. Please share product details, pricing and availability.',
    applications: [
      'Industrial Steam Boilers',
      'Automated & Semi-Automatic Stoker Boilers',
      'Thermic Fluid Heaters',
      'Biomass Gasifiers',
      'Textile & Food Processing Units',
      'Ceramic & Chemical Heating Plants',
    ],
    specifications: [
      { label: 'Diameter / Format', value: '16 MM Cylindrical Briquettes' },
      { label: 'Raw Material', value: 'Dry Agricultural & Sawdust Biomass (Editable in Admin)' },
      { label: 'Gross Calorific Value (GCV)', value: 'Provided per batch test report (Editable in Admin)' },
      { label: 'Moisture Content', value: 'Batch-verified prior to dispatch (Editable in Admin)' },
      { label: 'Ash Content', value: 'Lab-tested per lot (Editable in Admin)' },
      { label: 'Packaging & Dispatch', value: 'HDPE bags / Jumbo bags / Bulk tipper (Editable in Admin)' },
    ],
    sortOrder: 3,
    isActive: true,
  },
];

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  companyName: 'Maruti Bio Energy',
  contactPerson: 'Litesh Patel',
  tagline: 'Sustainable Biomass Briquettes for a Greener Tomorrow.',
  locationShort: 'Halvad, Gujarat, India',
  address: 'Tikar Road, GJ SH 321, Halvad, Gujarat 363330',
  phone: '+91 99132 53108',
  whatsappNumber: '919913253108',
  email: 'marutibioenergy@gmail.com',
  googleMapsUrl: 'https://maps.google.com/?q=Tikar+Road,+GJ+SH+321,+Halvad,+Gujarat+363330',
  googleMapsEmbedUrl: 'https://www.google.com/maps?q=Tikar+Road,+GJ+SH+321,+Halvad,+Gujarat+363330&output=embed',
  overviewText:
    'Maruti Bio Energy is focused on providing biomass-based fuel solutions for industries. Our goal is to support sustainable energy practices by manufacturing quality biomass briquettes for industrial applications.',
  missionText:
    'To supply consistent, clean-burning biomass briquettes to industrial boiler and furnace operators across Gujarat and India, converting agricultural residue into dependable thermal energy.',
  visionText:
    'To serve as a dependable partner in industrial decarbonization by expanding responsible biomass fuel manufacturing and reliable regional supply logistics.',
  infrastructureText:
    'Our Gujarat manufacturing plant integrates raw material receiving yards, hammer-mill shredding, controlled rotary drying, high-pressure briquetting presses, and covered finished-goods storage for uninterrupted dispatch.',
  qualityText:
    'Every production lot undergoes physical compaction checks, moisture inspection, and batch-level verification prior to packing and dispatch so industrial fuel consumers receive consistent feed quality.',
};

export const DEFAULT_BANNER_SETTINGS: BannerSettings = {
  heroHeadline: 'POWERING INDUSTRIES WITH CLEAN BIOMASS ENERGY',
  heroSubtitle: 'Sustainable Biomass Briquettes for a Greener Tomorrow.',
  primaryCtaLabel: 'Explore Our Products',
  secondaryCtaLabel: 'Contact Our Team',
  heroImageUrl: '/src/assets/images/hero_90mm_biomass_plant_1797487313363.jpg',
  processImageUrl: '/src/assets/images/process_90mm_briquette_press_1797487314558.jpg',
  qualityImageUrl: '/src/assets/images/quality_inspection_dispatch_1797485098137.jpg',
  announcementText: 'Industrial Biomass Briquette Supply Across Gujarat & India — Bulk & Scheduled Dispatch Available',
  showAnnouncement: false,
};

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  metaTitle: 'Maruti Bio Energy – Biomass Briquettes Manufacturer in Gujarat',
  metaDescription:
    'Maruti Bio Energy manufactures 90 MM, 16 MM, and 8 MM biomass briquettes in Gujarat, India for textile, chemical, paper, ceramic, and boiler industries.',
  keywords:
    'Biomass Briquettes Manufacturer in Gujarat, 90 MM Biomass Briquettes, 16 MM Biomass Briquettes, 8 MM Biomass Briquettes, Biomass Fuel Supplier India, Industrial Biomass Fuel',
  ogTitle: 'Maruti Bio Energy – Biomass Briquettes Manufacturer in Gujarat',
  ogDescription:
    'Sustainable 90 MM, 16 MM, and 8 MM biomass briquettes for industrial boilers and furnaces across India.',
  ogImageUrl: '/assets/aistudio/2023-07-30_26cf0211.jpg',
  canonicalUrl: '',
};

export const MANUFACTURING_STEPS = [
  {
    step: '01',
    title: 'Raw Material Collection',
    description:
      'Sourcing dry agricultural residues, sawdust, and regional agro-waste directly from farming belts and processing hubs across Gujarat.',
  },
  {
    step: '02',
    title: 'Raw Material Processing',
    description:
      'Magnetic separation, screening, and hammer-mill pulverizing reduce raw biomass into uniform particle sizes ready for drying.',
  },
  {
    step: '03',
    title: 'Drying Process',
    description:
      'Controlled thermal drying brings biomass moisture down to the optimal range required for high-pressure binderless compaction.',
  },
  {
    step: '04',
    title: 'Briquette Manufacturing',
    description:
      'High-pressure mechanical extrusion and pelleting presses form dense 90 MM, 16 MM, and 8 MM briquettes using natural lignin bonding.',
  },
  {
    step: '05',
    title: 'Quality Inspection',
    description:
      'Batch inspection of physical density, dimensional uniformity, and moisture levels ensures dependable boiler performance.',
  },
  {
    step: '06',
    title: 'Packing and Dispatch',
    description:
      'Cooling, palletizing, jumbo-bag or loose bulk loading, and weighbridge-verified dispatch to industrial plant sites.',
  },
];

export const INDUSTRIES_LIST = [
  {
    name: 'Textile Industries',
    description: 'Steam generation for dyeing, bleaching, printing, and finishing mills.',
  },
  {
    name: 'Chemical Industries',
    description: 'Process heat and thermic fluid heating for chemical reactors and distillation.',
  },
  {
    name: 'Food Processing Industries',
    description: 'Clean-burning boiler fuel for dairy, oil extraction, beverages, and agro-processing.',
  },
  {
    name: 'Paper Industries',
    description: 'High-volume steam supply for pulp digestion, drying cylinders, and paperboard plants.',
  },
  {
    name: 'Ceramic Industries',
    description: 'Consistent thermal input for spray dryers, kilns, and tile manufacturing units.',
  },
  {
    name: 'Boiler Operators',
    description: 'Reliable solid biofuel feed for IBR boilers, fluidized-bed, and stoker-fired units.',
  },
  {
    name: 'Other Industrial Fuel Consumers',
    description: 'Pharmaceutical plants, rubber units, brick kilns, and commercial heating installations.',
  },
];
