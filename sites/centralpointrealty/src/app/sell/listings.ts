/**
 * Residential sale listings for /sell/residential-for-sale.
 *
 * Add, edit or remove entries in RESIDENTIAL_SALES below — the grid renders whatever the
 * array contains, in array order (put the listing you want seen first at the top), and each
 * entry gets its own detail page at /sell/residential-for-sale/<id>.
 *
 * PHOTOS: one folder per property under sites/centralpointrealty/public/sales/, named
 * after the listing id (e.g. public/sales/420-21-porter-street-ryde/). Drop the photos in
 * there as 01.jpg, 02.jpg, ... (png/webp work too — use the exact file names in `images`),
 * set `imageDir` to the folder path and list the file names in display order. The first
 * image is the grid cover. Listings without photos fall back to a plain colour block, and
 * their detail page simply hides the gallery.
 *
 * FLOOR PLAN: named differently from the photos on purpose — upload it into the same
 * folder as floorplan.jpg (or .png) and set `floorPlan` to that file name. It renders as
 * its own "Floor plan" section on the detail page, not in the photo gallery.
 *
 * PRICE: sales listings advertise a guide, never a fixed price — see SalePrice for the
 * supported shapes (single guide figure, range band, asking price, or contact-agent).
 */

import { PROPERTY_TYPE_LABELS, type PropertyType } from '../lease/listings'

export { PROPERTY_TYPE_LABELS }
export type { PropertyType }

export type SaleStatus = 'available' | 'coming-soon' | 'under-offer' | 'sold'

/**
 * How the price is advertised — sales listings are guides, not fixed prices:
 *  - { mode: 'guide', amount }          — a single indicative figure, "$1,200,000"
 *  - { mode: 'range', min, max }        — a band, "$1,150,000 – $1,250,000"
 *  - { mode: 'asking', amount }         — an asking price, "Asking $950,000"
 *  - { mode: 'contact' }                — nothing published, "Contact agent"
 * `qualifier` is optional words rendered before the figure on any priced mode
 * ('Offers above', 'Price guide', 'Auction', ...). Amounts are whole AUD.
 */
export type SalePrice =
  | { mode: 'guide'; amount: number; qualifier?: string }
  | { mode: 'asking'; amount: number; qualifier?: string }
  | { mode: 'range'; min: number; max: number; qualifier?: string }
  | { mode: 'contact' }

/**
 * One row of an off-the-plan / multi-config price table, e.g.
 * '2 bedroom + MPR' — $1,360,000 – $1,585,000. Labels stay verbatim as advertised.
 * Rows with no published prices carry a status note instead (e.g. 'All under offer').
 */
export interface SaleOption {
  label: string
  /** From–to prices — omit both when the row has none. */
  min?: number
  max?: number
  /** Status text shown in place of a price. */
  note?: string
}

export interface SaleListing {
  /** Unique id — also the detail-page URL slug and the photo folder name. */
  id: string
  /** Unit / lot number for strata properties, e.g. '420'. Omit for houses. */
  unit?: string
  /** Street number and street name, e.g. '21 Porter Street'. */
  street: string
  /** Suburb, e.g. 'Sydney'. */
  suburb: string
  /** State code, e.g. 'NSW'. */
  state: string
  postcode: string
  propertyType: PropertyType
  /** Omit all three counts for project-wide listings whose configs span a range. */
  bedrooms?: number
  bathrooms?: number
  /** Garage / carport spaces. */
  carSpaces?: number
  /** Internal floor area in square metres, e.g. 111. Omit when not stated. */
  internalAreaSqm?: number
  /** Year the building was completed, e.g. 2015. Omit when not stated. */
  yearBuilt?: number
  /** Advertised price — a guide, not a final price (see SalePrice). */
  price: SalePrice
  /** Per-config from–to price table for off-the-plan / multi-config projects. */
  options?: SaleOption[]
  /** Selling points shown as a checklist on the detail page, e.g. 'Air conditioning'. */
  features: string[]
  /** About-this-property copy. Separate paragraphs with a blank line (\n\n). */
  description: string
  /** Photo folder for this property under public/, e.g. '/sales/420-21-porter-street-ryde'. */
  imageDir?: string
  /** File names inside imageDir in display order; the first is the grid cover. */
  images: string[]
  /** Floor plan file inside imageDir, e.g. 'floorplan.jpg' — shown as its own section on the detail page. */
  floorPlan?: string
  /** 'coming-soon'/'under-offer' show a badge; 'sold' is badged and dimmed. */
  status: SaleStatus
  /** Portal listing (Domain, realestate.com.au, ...) — linked from the detail page. */
  externalUrl?: string
}

export const STATUS_BADGES: Record<SaleStatus, string> = {
  available: 'bg-green-100 text-green-800',
  'coming-soon': 'bg-sky-100 text-sky-800',
  'under-offer': 'bg-amber-100 text-amber-800',
  sold: 'bg-slate-200 text-slate-600',
}

export const STATUS_LABELS: Record<SaleStatus, string> = {
  available: 'Available',
  'coming-soon': 'Coming soon',
  'under-offer': 'Under offer',
  sold: 'Sold',
}

/** Street line of the address, e.g. '420/21 Porter Street'. */
export function saleAddressLine1(sale: SaleListing): string {
  return sale.unit ? `${sale.unit}/${sale.street}` : sale.street
}

/** Locality line as displayed on listings, e.g. 'SYDNEY NSW 2000'. */
export function saleAddressLine2(sale: SaleListing): string {
  return `${sale.suburb.toUpperCase()} ${sale.state.toUpperCase()} ${sale.postcode}`
}

/** Full one-line address, e.g. for map links: '420/21 Porter Street, RYDE NSW 2112'. */
export function saleFullAddress(sale: SaleListing): string {
  return `${saleAddressLine1(sale)}, ${saleAddressLine2(sale)}`
}

function formatAud(amount: number): string {
  return `$${amount.toLocaleString('en-AU')}`
}

/** Price range line, e.g. '$730,000 – $735,000'. */
export function salePriceRangeLabel(min: number, max: number): string {
  return `${formatAud(min)} – ${formatAud(max)}`
}

/** Price line as displayed on cards and detail pages, e.g. '$1,150,000 – $1,250,000'. */
export function salePriceLabel(price: SalePrice): string {
  const qualifier = 'qualifier' in price && price.qualifier ? `${price.qualifier} ` : ''
  switch (price.mode) {
    case 'range':
      return `${qualifier}${salePriceRangeLabel(price.min, price.max)}`
    case 'guide':
    case 'asking':
      return `${qualifier}${formatAud(price.amount)}`
    case 'contact':
      return 'Contact agent'
  }
}

export const RESIDENTIAL_SALES: SaleListing[] = [
  {
    id: '420-21-porter-street-ryde',
    unit: '420',
    street: '21 Porter Street',
    suburb: 'Ryde',
    state: 'NSW',
    postcode: '2112',
    propertyType: 'unit',
    bedrooms: 3,
    bathrooms: 2,
    carSpaces: 2,
    internalAreaSqm: 111,
    yearBuilt: 2015,
    // No advertised price exists (property profile, not a live listing). The Domain
    // value estimate — $900k low / $1.04m mid / $1.18m high, updated 30 Nov 2026 — is
    // an automated estimate, not a price guide, so it is deliberately not shown.
    price: { mode: 'contact' },
    features: ['Air conditioning', 'Built-in robes', 'Intercom'],
    // Factual line only — the profile has no marketing copy. Replace with the real
    // campaign description when written; do not pad it out.
    description:
      'Three-bedroom, two-bathroom apartment with 111 m² of internal space, built in 2015, with air conditioning, built-in robes, intercom and double parking.',
    imageDir: '/sales/420-21-porter-street-ryde',
    // 20 photos + floor plan — drop them in as 01.webp...20.webp + floorplan.webp.
    images: [
      '01.webp',
      '02.webp',
      '03.webp',
      '04.webp',
      '05.webp',
      '06.webp',
      '07.webp',
      '08.webp',
      '09.webp',
      '10.webp',
      '11.webp',
      '12.webp',
      '13.webp',
      '14.webp',
      '15.webp',
      '16.webp',
      '17.webp',
      '18.webp',
      '19.webp',
      '20.webp',
    ],
    floorPlan: 'floorplan.webp',
    status: 'available',
    externalUrl: 'https://www.domain.com.au/property-profile/420-21-porter-street-ryde-nsw-2112',
  },
  {
    id: '524-6-spring-street-rosebery',
    unit: '524',
    street: '6 Spring Street',
    suburb: 'Rosebery',
    state: 'NSW',
    postcode: '2018',
    propertyType: 'unit',
    bedrooms: 2,
    bathrooms: 2,
    carSpaces: 1,
    // "108 square metres on title" — total area, not measured internal area.
    internalAreaSqm: 108,
    // Recorded sale price, shown next to the Sold badge — not an asking/guide price.
    price: { mode: 'guide', amount: 900000 },
    features: [
      'Air conditioning',
      'Ensuite',
      'Built-in wardrobes',
      'Dishwasher',
      'Bath',
      'Internal laundry',
      'Gas kitchen with stone benchtop',
      'Stainless steel appliances',
      'Swimming pool',
      'Spa',
      'Sauna',
      'Gym',
    ],
    description:
      'Spacious two bedroom apartment in Valentino Place. This luxurious and exquisite apartment is only 5 kilometers away from City, Rosebery is now regarded as one of the most thriving suburbs in Sydney. Enjoy inner city living with close proximity to transport, parks and the area’s best cafes.\n\nTwo large bedrooms with built-in wardrobes, a gas kitchen with stone bench top and stainless steel appliances, and two bathrooms with an ensuite featuring a huge bathtub. Reverse cycle air conditioning, internal laundry, and a total of 108 square metres on title, with a swimming pool, spa, sauna and gym in the building.\n\nPotential rent is $1,050 per week. Contact Chris Jin on 0412 931 823.',
    imageDir: '/sales/524-6-spring-street-rosebery',
    // 11 photos + floor plan — drop them in as 01.webp...11.webp + floorplan.webp.
    images: [
      '01.webp',
      '02.webp',
      '03.webp',
      '04.webp',
      '05.webp',
      '06.webp',
      '07.webp',
      '08.webp',
      '09.webp',
      '10.webp',
      '11.webp',
    ],
    floorPlan: 'floorplan.webp',
    status: 'sold',
    externalUrl: 'https://www.domain.com.au/524-6-spring-street-rosebery-nsw-2018-2020194695',
  },
  {
    // Off-the-plan development — one entry for the whole project; bed/bath/car counts
    // are omitted because configs span 1–4 bedrooms plus terrace homes.
    id: '905-south-dowling-street-zetland',
    street: '905 South Dowling Street',
    suburb: 'Zetland',
    state: 'NSW',
    postcode: '2017',
    propertyType: 'unit',
    // Full price span across all apartment options and terrace homes ("From $730,000"
    // to "$3,210,000" in the project's own options table).
    price: { mode: 'range', min: 730000, max: 3210000 },
    // Per-config from–to prices, verbatim from the project's options table.
    options: [
      { label: '1 bedroom', min: 730000, max: 735000 },
      { label: '1 bedroom + MPR (No parking)', min: 800000, max: 960000 },
      { label: '1 bedroom + MPR', min: 930000, max: 1130000 },
      { label: '2 bedroom', min: 1055000, max: 1460000 },
      { label: '2 bedroom + MPR', min: 1360000, max: 1585000 },
      { label: '3 bedroom (1 parking)', min: 1565000, max: 1725000 },
      { label: '3 bedroom', min: 1750000, max: 2110000 },
      { label: '4 bedroom', min: 2660000, max: 3210000 },
      { label: 'Townhouse', min: 2850000, max: 3200000 },
    ],
    features: [
      'Rooftop 20m pool, spa, gym and sauna',
      'BBQ pavilions and landscaped gardens',
      'Double-glazed floor-to-ceiling glass',
      'Caesarstone benchtops',
      'FRANKE appliances with 7-year warranty',
      'Reverse cycle air conditioning',
      'Secure underground parking with separate lock-up storage',
      'EV car charging provisions',
      'Onsite childcare centre',
      'Full-line supermarket and parkside cafes',
      'Onsite building management',
    ],
    description:
      'Off-the-plan release at Zetland Square — a new Meriton neighbourhood uniting luxury apartments and 28 terrace homes beside Gunyama Park, with a striking 25-storey tower showcasing panoramic views over the Sydney CBD, the Eastern Suburbs, nearby golf courses, Botany Bay and the Blue Mountains.\n\nOversized 1, 1+MPR, 2, 2+MPR, 3 and 4-bedroom residences feature double-glazed floor-to-ceiling glass, Caesarstone benchtops, premium FRANKE appliances and reverse cycle air conditioning, with direct lift access to secure underground parking and separate lock-up storage.\n\nDevelopment features include a rooftop wellness retreat with a 20m outdoor pool, spa, gym and sauna, BBQ pavilions, onsite childcare and building management, EV charging provisions, and direct access to Zetland Square Retail with a full-line supermarket and parkside cafes. Apartment options start from $730,000, with completion due in late 2028.',
    imageDir: '/sales/905-south-dowling-street-zetland',
    // Single holding image for now.
    images: ['zetland-square.png'],
    status: 'available',
    externalUrl: 'https://www.meriton.com.au/residential-buy/zetland-square/',
  },
  {
    // Off-the-plan development, like Zetland Square above — no bed/bath/car counts
    // because configs span 1+MPR to 4 bedrooms.
    id: '33-41-blaxland-road-rhodes',
    street: '33-41 Blaxland Road',
    suburb: 'Rhodes',
    state: 'NSW',
    postcode: '2138',
    propertyType: 'unit',
    // Overall price span across the options table (the unpriced '1 bedroom' row is
    // all under offer, so the span runs from the 1+MPR row to the 4-bedroom row).
    price: { mode: 'range', min: 915000, max: 3808000 },
    options: [
      { label: '1 bedroom', note: 'All under offer' },
      { label: '1 bedroom + MPR', min: 915000, max: 943000 },
      { label: '2 bedroom', min: 1005000, max: 1983000 },
      { label: '2 bedroom + MPR', min: 1156000, max: 2296000 },
      { label: '3 bedroom', min: 1436000, max: 2665000 },
      { label: '4 bedroom', min: 3038000, max: 3808000 },
    ],
    features: [
      'Outdoor heated pool, spa, sauna and gym',
      'Rooftop dining and BBQ pavilions',
      'Landscaped gardens and children’s playground',
      'Floor-to-ceiling acoustic-treated laminated glass',
      'BOSCH appliances with 5-year warranty',
      'Reverse cycle air conditioning',
      'Natural ventilation systems',
      'EV car charging',
      'Ground-floor retail, dining and onsite childcare',
      '200m to Rhodes Train Station',
    ],
    description:
      'Off-the-plan release at Baia — two elegant towers rising 10 and 27 storeys at Rhodes, with never-to-be-built-out views across the waterways of Brays Bay towards the Sydney Harbour Bridge and CBD, and sweeping western vistas towards the Blue Mountains.\n\nLuxuriously appointed 1+MPR, 2, 2+MPR, 3 and 4-bedroom residences sit behind a striking curved façade with a terrazzo-inspired textured podium. Interiors feature floor-to-ceiling acoustic-treated laminated glass, bespoke full-height cabinetry, premium BOSCH appliances and reverse cycle air conditioning, with natural ventilation and level access out to balconies.\n\nThe wellness centre includes an outdoor pool, spa, sauna and gym set within landscaped communal gardens with a children’s playground, plus rooftop dining and BBQ pavilions. Ground-floor retail, dining and onsite childcare sit directly below — just 200 metres from Rhodes Train Station, bus stops and Rhodes Central Shopping Centre. Due for completion in 2027.',
    imageDir: '/sales/33-41-blaxland-road-rhodes',
    // Single holding image for now.
    images: ['baia.png'],
    status: 'available',
    externalUrl: 'https://www.meriton.com.au/residential-buy/baia/',
  },
  {
    id: '405-27-park-street-sydney',
    unit: '405',
    street: '27 Park Street',
    suburb: 'Sydney',
    state: 'NSW',
    postcode: '2000',
    propertyType: 'unit',
    bedrooms: 2,
    bathrooms: 1,
    // The listing shows no car space ("—") — one can be purchased separately.
    carSpaces: 0,
    // "Price Guide $880,000 to $950,000" (without car space) — any offers welcome.
    price: { mode: 'range', min: 880000, max: 950000, qualifier: 'Price guide' },
    features: [
      'Built-in wardrobes',
      'Dishwasher',
      'Rooftop garden and swimming pool (level 45)',
      'Secure building with lift access',
      'Dual-aspect views of Hyde Park and St Mary’s Cathedral',
      'Freshly painted and partially renovated',
    ],
    description:
      'Level 40 spacious two-bedroom apartment for sale in the iconic Park Regis building at 27 Park Street. The price guide without car space is $880,000 to $950,000 — the car space can be purchased separately, and any offers are welcome.\n\nThis extraordinary two-bedroom, one-bathroom apartment on the 40th floor offers breathtaking St Mary’s Cathedral views stretching from Darling Harbour to the Heads, with stunning vistas of Hyde Park from the lounge. Bright and dual-aspect with a highly sought-after floor plan, it is completely freshly painted and partially renovated, with a well-appointed separate kitchen with ample cabinetry, a combined living/dining area with an easy-to-maintain layout, a master bedroom with extra-big size and a generously sized second bedroom.\n\nNestled in the heart of Sydney’s CBD, the residence is steps from Hyde Park, the historic Town Hall and the bustling Queen Victoria Building (QVB), with a quick walk to Woolworths. The secure Park Regis building has lift access and a stunning communal rooftop on the 45th level featuring a lush garden and an impressive swimming pool.\n\nPrivate inspection is welcomed — contact agent Chris on 0412 931 823 to book a time.',
    imageDir: '/sales/405-27-park-street-sydney',
    // 8 photos + floor plan — drop them in as 01.webp...08.webp + floorplan.webp.
    images: [
      '01.webp',
      '02.webp',
      '03.webp',
      '04.webp',
      '05.webp',
      '06.webp',
      '07.webp',
      '08.webp',
    ],
    floorPlan: 'floorplan.webp',
    status: 'available',
    externalUrl: 'https://www.domain.com.au/405-27-park-street-sydney-nsw-2000-2020532038',
  },
]
