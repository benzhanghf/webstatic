/**
 * Residential lease listings for /lease/residential-for-lease.
 *
 * Add, edit or remove entries in RESIDENTIAL_LEASES below — the grid renders whatever the
 * array contains, in array order (put the listing you want seen first at the top), and each
 * entry gets its own detail page at /lease/residential-for-lease/<id>.
 *
 * PHOTOS: one folder per property under sites/centralpointrealty/public/leases/, named
 * after the listing id (e.g. public/leases/b1005-26-cambridge-street-epping/). Drop the
 * photos in there as 01.jpg, 02.jpg, ... (png/webp work too — use the exact file names in
 * `images`), set `imageDir` to the folder path and list the file names in display order.
 * The first image is the grid cover. Listings without photos fall back to a plain colour
 * block, and their detail page simply hides the gallery.
 *
 * FLOOR PLAN: named differently from the photos on purpose — upload it into the same
 * folder as floorplan.jpg (or .png) and set `floorPlan` to that file name. It renders as
 * its own "Floor plan" section on the detail page, not in the photo gallery.
 */

export type PropertyType = 'house' | 'unit' | 'townhouse' | 'villa' | 'duplex' | 'acreage' | 'other'

export type LeaseStatus = 'available' | 'coming-soon' | 'deposit-taken' | 'leased'

export interface ResidentialLease {
  /** Unique id — also the detail-page URL slug and the photo folder name, e.g. 'b1005-26-cambridge-street-epping'. */
  id: string
  /** Unit / lot number for strata properties, e.g. 'B1005'. Omit for houses. */
  unit?: string
  /** Street number and street name, e.g. '26 Cambridge Street'. */
  street: string
  /** Suburb, e.g. 'Epping'. */
  suburb: string
  /** State code, e.g. 'NSW'. */
  state: string
  postcode: string
  propertyType: PropertyType
  bedrooms: number
  bathrooms: number
  /** Garage / carport spaces. */
  carSpaces: number
  /** Weekly rent in whole AUD dollars, e.g. 750. */
  rentPerWeek: number
  /** Bond in weeks of rent — in NSW the standard is 4. */
  bondWeeks: number
  /** Minimum lease term in months, e.g. 12. */
  minTermMonths: number
  /** Date the property is available from, as 'YYYY-MM-DD'. */
  availableFrom: string
  /** Omit when the listing doesn't state it — the detail page then shows 'Not stated'. */
  furnishing?: 'furnished' | 'part-furnished' | 'unfurnished'
  petsAllowed: boolean
  /** Selling points shown as a checklist on the detail page, e.g. 'Air conditioning'. */
  features: string[]
  /** About-this-property copy. Separate paragraphs with a blank line (\n\n). */
  description: string
  /** Photo folder for this property under public/, e.g. '/leases/b1005-26-cambridge-street-epping'. */
  imageDir?: string
  /** File names inside imageDir in display order; the first is the grid cover. */
  images: string[]
  /** Floor plan file inside imageDir, e.g. 'floorplan.jpg' — shown as its own section on the detail page. */
  floorPlan?: string
  /** 'coming-soon'/'deposit-taken' show a badge; 'leased' is badged and dimmed. */
  status: LeaseStatus
}

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  house: 'House',
  unit: 'Unit / apartment',
  townhouse: 'Townhouse',
  villa: 'Villa',
  duplex: 'Duplex',
  acreage: 'Acreage',
  other: 'Other',
}

export const STATUS_BADGES: Record<LeaseStatus, string> = {
  available: 'bg-green-100 text-green-800',
  'coming-soon': 'bg-sky-100 text-sky-800',
  'deposit-taken': 'bg-amber-100 text-amber-800',
  leased: 'bg-slate-200 text-slate-600',
}

export const STATUS_LABELS: Record<LeaseStatus, string> = {
  available: 'Available',
  'coming-soon': 'Coming soon',
  'deposit-taken': 'Deposit taken',
  leased: 'Leased',
}

/** Street line of the address, e.g. 'B1005/26 Cambridge Street'. */
export function leaseAddressLine1(lease: ResidentialLease): string {
  return lease.unit ? `${lease.unit}/${lease.street}` : lease.street
}

/** Locality line as displayed on listings, e.g. 'EPPING NSW 2121'. */
export function leaseAddressLine2(lease: ResidentialLease): string {
  return `${lease.suburb.toUpperCase()} ${lease.state.toUpperCase()} ${lease.postcode}`
}

/** Full one-line address, e.g. for map links: 'B1005/26 Cambridge Street, EPPING NSW 2121'. */
export function leaseFullAddress(lease: ResidentialLease): string {
  return `${leaseAddressLine1(lease)}, ${leaseAddressLine2(lease)}`
}

/** timeZone pins the output: 'YYYY-MM-DD' parses as UTC midnight, so without it the
 * rendered day could shift depending on the build machine's timezone. */
export function formatAvailableFrom(lease: ResidentialLease): string {
  return new Date(`${lease.availableFrom}T00:00:00Z`).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export const RESIDENTIAL_LEASES: ResidentialLease[] = [
  {
    id: 'b1005-26-cambridge-street-epping',
    unit: 'B1005',
    street: '26 Cambridge Street',
    suburb: 'Epping',
    state: 'NSW',
    postcode: '2121',
    propertyType: 'unit',
    bedrooms: 1,
    bathrooms: 1,
    carSpaces: 1,
    rentPerWeek: 750,
    bondWeeks: 4, // NSW standard — confirm against the listing
    minTermMonths: 12, // TODO: confirm
    availableFrom: '2026-01-20', // TODO: confirm the real date
    petsAllowed: false, // TODO: confirm
    features: ['Built-in wardrobe', 'Study area', 'Secure car space'],
    description:
      'This level B1005 apartment offers a spacious bedroom with built-in wardrobe, a huge study area and a secure car space, at $750 per week.\n\nPrivate inspection is welcomed — contact Chris on 0412 931 823 to arrange a time.',
    imageDir: '/leases/b1005-26-cambridge-street-epping',
    // Photos in display order (01.webp is the grid cover), floor plan named separately.
    images: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp'],
    floorPlan: 'floorplan.webp',
    status: 'available',
  },
  {
    id: 'magenta-drive-magenta',
    street: 'Magenta Drive', // listing shows no street number
    suburb: 'Magenta',
    state: 'NSW',
    postcode: '2261',
    propertyType: 'townhouse',
    bedrooms: 3,
    bathrooms: 2,
    carSpaces: 1,
    rentPerWeek: 950,
    bondWeeks: 4, // $3,800 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    furnishing: 'furnished',
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Fully furnished',
      'Open plan living and dining',
      'Gas cooking',
      'Stainless steel appliances',
      'Ducted air conditioning and heating',
      'Built-in wardrobes',
      'Ensuite',
      'Balcony',
      'First-floor deck with garden views',
      'Internal laundry',
      'Under-stair storage',
      'Allocated parking',
    ],
    description:
      'Fully furnished three-bedroom townhouse in the heart of Magenta, moments from the area’s resort-style facilities — swimming pool, tennis court, gym, steam room, golf course and dining.\n\nThe open plan living and dining area flows to a balcony, with a gas kitchen featuring stainless steel appliances and ample storage. All three bedrooms are generous with built-in robes — the master has an ensuite and a first-floor deck with garden views — plus internal laundry, ducted air conditioning and heating, under-stair storage and an allocated parking space at the front of the property.',
    imageDir: '/leases/magenta-drive-magenta',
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
    ],
    status: 'deposit-taken',
  },
  {
    id: '1901-whitehaven-avenue-magenta',
    street: '1901 Whitehaven Avenue',
    suburb: 'Magenta',
    state: 'NSW',
    postcode: '2261',
    propertyType: 'townhouse',
    bedrooms: 3,
    bathrooms: 2,
    carSpaces: 2,
    rentPerWeek: 850,
    bondWeeks: 4, // $3,400 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    furnishing: 'furnished',
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Fully furnished',
      'Air conditioning',
      'Ensuite',
      'Open plan living and dining',
      'Gas cooking',
      'Stainless steel appliances',
      'Ducted heating',
      'Built-in wardrobes',
      'Balcony',
      'First-floor deck with garden views',
      'Internal laundry',
      'Under-stair storage',
      'Allocated parking',
    ],
    description:
      'Fully furnished and generously proportioned, this three-bedroom townhouse sits in the Magenta estate, a short stroll from the community pool, tennis court, gym, steam room and golf course.\n\nOpen plan living and dining spills onto a balcony beside a gas kitchen with stainless steel appliances and plenty of storage. The three large bedrooms all carry built-in robes — the master adds an ensuite and a first-floor deck with garden views — while ducted air conditioning and heating, an internal laundry, under-stair storage and a reserved parking space at the front complete the package.',
    imageDir: '/leases/1901-whitehaven-avenue-magenta',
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
    ],
    floorPlan: 'floorplan.webp',
    status: 'deposit-taken',
  },
  {
    // "2102&2103" is the street line as the listing displays it (no separate unit code,
    // so it stays in `street` rather than rendering as "2102&2103/Hungtingdale").
    id: '2102-2103-hungtingdale-magenta',
    street: '2102&2103 Hungtingdale',
    suburb: 'Magenta',
    state: 'NSW',
    postcode: '2261',
    propertyType: 'unit',
    bedrooms: 1,
    bathrooms: 1,
    carSpaces: 1,
    rentPerWeek: 420,
    bondWeeks: 4, // $1,680 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Utilities included (electricity and gas)',
      'Air conditioning',
      'Ducted heating',
      'Open plan living and dining',
      'Balcony',
      'Built-in robes',
      'Allocated parking',
    ],
    description:
      'Generous studio for lease in the heart of Magenta with electricity and gas included in the rent, moments from the area’s pools, tennis court, gym, steam room, golf course and dining.\n\nThe open plan living and dining area flows to a balcony, with ducted air conditioning and heating, built-in robes, a contemporary bathroom and an allocated parking space at the front of the property.\n\nPrivate inspection is welcomed — contact Chris on 0412 931 823 to arrange a time.',
    imageDir: '/leases/2102-2103-hungtingdale-magenta',
    // Drop photos into public/leases/2102-2103-hungtingdale-magenta/ and list them here
    // (floorplan.webp + `floorPlan: 'floorplan.webp'` if it has one).
    images: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp', '06.webp'],
    status: 'available',
  },
  {
    id: '55a-whitehaven-avenue-magenta',
    street: '55A Whitehaven Avenue',
    suburb: 'Magenta',
    state: 'NSW',
    postcode: '2261',
    propertyType: 'house',
    bedrooms: 5,
    bathrooms: 4,
    carSpaces: 2,
    rentPerWeek: 1200,
    bondWeeks: 4, // $4,800 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Air conditioning',
      'Ensuite',
      'Built-in wardrobes',
      'Dishwasher',
      'Ocean views',
      'Open plan living and dining',
      'Gas cooking',
      'Stainless steel appliances',
      'Ducted heating',
      'Internal laundry',
      'Balcony',
    ],
    description:
      'A five-bedroom, four-bathroom home with ocean views from the top floor, set in the heart of Magenta moments from the community pool, tennis court, gym, steam room, golf course and dining.\n\nThe open plan living and dining area flows to a balcony, anchored by a gas kitchen with stainless steel appliances, benchtops and ample storage. Five large bedrooms all have built-in robes — two master rooms include ensuites — with ducted air conditioning and heating, an internal laundry and a dishwasher rounding out the home.\n\nPrivate inspection is welcomed — contact Chris on 0412 931 823 to arrange a time.',
    imageDir: '/leases/55a-whitehaven-avenue-magenta',
    // Drop photos into public/leases/55a-whitehaven-avenue-magenta/ and list them here
    // (floorplan.webp + `floorPlan: 'floorplan.webp'` if it has one).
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
    ],
    status: 'deposit-taken',
  },
  {
    id: 'whitehaven-drive-magenta',
    street: 'Whitehaven Drive', // listing shows no street number
    suburb: 'Magenta',
    state: 'NSW',
    postcode: '2261',
    propertyType: 'townhouse',
    bedrooms: 2,
    bathrooms: 2,
    carSpaces: 0, // listing shows no parking count (— on Domain) — confirm
    rentPerWeek: 750,
    bondWeeks: 4, // $3,000 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    furnishing: 'furnished',
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Furnished',
      'Air conditioning',
      'Ensuite',
      'Intercom',
      'Open plan living and dining',
      'Gas cooking',
      'Stainless steel appliances',
      'Ducted heating',
      'Built-in wardrobes',
      'Balcony',
      'First-floor deck with garden views',
      'Internal laundry',
    ],
    description:
      'A furnished two-bedroom, two-bathroom townhouse in the heart of Magenta, moments from the area’s pools, tennis court, gym, steam room, golf course and dining.\n\nOpen plan living and dining flows to a balcony beside the gas kitchen with stainless steel appliances and benchtops. Both bedrooms are large with built-in robes — the master adds an ensuite and a first-floor deck with garden views — with ducted air conditioning and heating and an internal laundry completing the home.\n\nPrivate inspection is welcomed — contact Chris on 0412 931 823 to arrange a time.',
    imageDir: '/leases/whitehaven-drive-magenta',
    // Drop photos into public/leases/whitehaven-drive-magenta/ and list them here
    // (floorplan.webp + `floorPlan: 'floorplan.webp'` if it has one).
    images: ['01.webp', '02.webp'],
    status: 'deposit-taken',
  },
  {
    id: '19-epping-road-epping',
    street: '19 Epping Road',
    suburb: 'Epping',
    state: 'NSW',
    postcode: '2121',
    propertyType: 'unit',
    bedrooms: 1,
    bathrooms: 1,
    carSpaces: 1,
    rentPerWeek: 700,
    bondWeeks: 4, // $2,800 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Air conditioning',
      'Ensuite',
      'Intercom',
      'Built-in wardrobes',
      'Dishwasher',
      'North facing',
      'Miele appliances',
      'Caesarstone benchtops',
      'Ducted air conditioning',
      'Internal laundry with dryer',
      'Secure car space',
    ],
    description:
      'A luxury one-bedroom apartment in the heart of Epping, five minutes’ walk from Epping train and Metro station and close to Macquarie University, within the catchment areas of Epping Public, Cheltenham Girls High and Epping Boys High.\n\nThe spacious bedroom has a built-in wardrobe, alongside a modern kitchen with Miele appliances and Caesarstone benchtops, ducted air conditioning throughout, an internal laundry with dryer, intercom entry, dishwasher and a secure car space.\n\nPrivate inspection is welcomed — contact Chris on 0412 931 823 to arrange a time.',
    imageDir: '/leases/19-epping-road-epping',
    // Drop photos into public/leases/19-epping-road-epping/ and list them here
    // (floorplan.webp + `floorPlan: 'floorplan.webp'` if it has one).
    images: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp', '06.webp'],
    floorPlan: 'floorplan.webp',
    status: 'deposit-taken',
  },
  {
    id: '8-41-jenkins-road-carlingford',
    unit: '8',
    street: '41 Jenkins Road',
    suburb: 'Carlingford',
    state: 'NSW',
    postcode: '2118',
    propertyType: 'townhouse',
    bedrooms: 3,
    bathrooms: 2,
    carSpaces: 2,
    rentPerWeek: 960,
    bondWeeks: 4, // $3,840 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-14', // listing states the date
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Newly renovated',
      'Air conditioning',
      'Ensuite',
      'Built-in wardrobes',
      'Garden / courtyard',
      'Open plan living and dining',
      'Stainless steel appliances',
      'Electric cooking',
      'Floor-to-ceiling tiled bathrooms',
      'Internal laundry',
      'Double garage',
    ],
    description:
      'A newly renovated three-bedroom townhouse in the heart of Carlingford, a fast-growing suburb with public transport close by, designed around a floor plan that maximises space and light.\n\nThe open plan living and dining area sits alongside a gourmet kitchen with stainless steel appliances, electric cooking and ample cupboard storage. Three spacious bedrooms all include built-ins — the master with ensuite — plus modern floor-to-ceiling tiled bathrooms, internal laundry, air conditioning and a double garage.\n\nPrivate inspection is welcomed — contact Chris on 0412 931 823 to arrange a time.',
    imageDir: '/leases/8-41-jenkins-road-carlingford',
    // Drop photos into public/leases/8-41-jenkins-road-carlingford/ and list them here
    // (floorplan.webp + `floorPlan: 'floorplan.webp'` if it has one).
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
    status: 'available',
  },
  {
    id: '8-128-macquarie-street-parramatta',
    unit: '8',
    street: '128 Macquarie Street',
    suburb: 'Parramatta',
    state: 'NSW',
    postcode: '2150',
    propertyType: 'unit',
    bedrooms: 2,
    bathrooms: 1,
    carSpaces: 1,
    rentPerWeek: 600,
    bondWeeks: 4, // $2,400 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Intercom',
      'Built-in wardrobes',
      'Internal laundry',
      'Balcony',
      'Bathroom with bathtub',
      'Stone benchtop kitchen',
      'Secure parking',
      '400m to train station',
      '50m to light rail',
    ],
    description:
      'A two-bedroom apartment on a peaceful street in Parramatta, 400 metres from the train station and 50 metres from the light rail, with cafes, restaurants, local schools and city transport at the doorstep.\n\nThe contemporary kitchen offers stone benchtops and quality appliances, the modern bathroom includes a bathtub with frameless screen, and both bedrooms have built-in wardrobes — with secure building access, intercom, secure parking and an internal laundry completing the home.\n\nPrivate inspection is welcomed — contact Chris on 0412 931 823 to arrange a time.',
    imageDir: '/leases/8-128-macquarie-street-parramatta',
    // Drop photos into public/leases/8-128-macquarie-street-parramatta/ and list them here
    // (floorplan.webp + `floorPlan: 'floorplan.webp'` if it has one).
    images: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp', '06.webp', '07.webp'],
    status: 'available',
  },
  {
    // "Surtherland" is spelled as the listing has it (sic) — confirm with the agent
    // whether it should be "Sutherland" before publishing.
    id: '7j-8-12-surtherland-road-chatswood',
    unit: '7J',
    street: '8-12 Surtherland Road',
    suburb: 'Chatswood',
    state: 'NSW',
    postcode: '2067',
    propertyType: 'unit',
    bedrooms: 3,
    bathrooms: 2,
    carSpaces: 1,
    rentPerWeek: 1200,
    bondWeeks: 4, // $4,800 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-17', // listing states the date
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Newly renovated',
      'Air conditioning',
      'Ensuite',
      'Built-in wardrobes',
      'Bathtub',
      'Stone benchtop kitchen',
      'Intercom',
      'Secure parking',
      'Lock-up storage cage',
    ],
    description:
      'A newly renovated three-bedroom apartment with bright, airy interiors and quality finishes throughout, on a peaceful street minutes from Chatswood’s cafes, restaurants, schools and city transport.\n\nThe contemporary kitchen pairs stone benchtops with quality appliances, the modern bathroom includes a bathtub with frameless screen, and the light-filled oversized bedrooms carry built-in robes — with secure building access, intercom, secure parking, a lock-up storage cage and an internal laundry completing the home.\n\nPrivate inspection is welcomed — contact Chris on 0412 931 823 to arrange a time.',
    imageDir: '/leases/7j-8-12-surtherland-road-chatswood',
    // Drop photos into public/leases/7j-8-12-surtherland-road-chatswood/ and list them here
    // (floorplan.webp + `floorPlan: 'floorplan.webp'` if it has one).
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
    ],
    status: 'available',
  },
  {
    id: '102-856-pacific-highway-chatswood',
    unit: '102',
    street: '856 Pacific Highway',
    suburb: 'Chatswood',
    state: 'NSW',
    postcode: '2067',
    propertyType: 'unit',
    bedrooms: 3,
    bathrooms: 1,
    carSpaces: 1,
    rentPerWeek: 1030,
    bondWeeks: 4, // $4,120 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    furnishing: 'unfurnished',
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Unfurnished',
      'Air conditioning',
      'Built-in wardrobes',
      'Dishwasher',
      'Balcony',
      'Bathtub',
      'Stone benchtop kitchen',
      'Video intercom',
      'Secure parking',
      'Lock-up storage cage',
      'Internal laundry',
    ],
    description:
      'An unfurnished three-bedroom apartment in the Greentrees community on a peaceful street, minutes from Chatswood’s cafes, restaurants, local schools and city transport.\n\nBright, airy interiors with generous proportions: the contemporary kitchen offers stone benchtops and quality appliances, the modern bathroom a bathtub with frameless screen, and the light-filled oversized bedrooms carry built-in robes. Air conditioning, a dishwasher, a balcony and an internal laundry round out the living space, with secure building access, video intercom, secure parking and a lock-up storage cage.\n\nPrivate inspection is welcomed — contact Chris on 0412 931 823 to arrange a time.',
    imageDir: '/leases/102-856-pacific-highway-chatswood',
    // Drop photos into public/leases/102-856-pacific-highway-chatswood/ and list them here
    // (floorplan.webp + `floorPlan: 'floorplan.webp'` if it has one).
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
    ],
    floorPlan: 'floorplan.webp',
    status: 'deposit-taken',
  },
  {
    id: '1201-116-bathurst-street-sydney',
    unit: '1201',
    street: '116 Bathurst Street',
    suburb: 'Sydney',
    state: 'NSW',
    postcode: '2000',
    propertyType: 'unit',
    bedrooms: 2,
    bathrooms: 2,
    carSpaces: 0, // listing shows no parking count (— on Domain) — confirm
    rentPerWeek: 1450,
    bondWeeks: 4, // $5,800 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    furnishing: 'furnished',
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Fully furnished',
      'Air conditioning',
      'Ensuite',
      'Built-in wardrobes',
      'Dishwasher',
      'Swimming pool',
      '24-hour concierge',
      'Miele appliances',
      'Caesarstone benchtops',
      'Ducted air conditioning',
      'Internal laundry with dryer',
    ],
    description:
      'A fully furnished, high-quality two-bedroom apartment in the Castle Residences on Bathurst Street, a short walk from Town Hall Station, Hyde Park, the Museum, QVB and Westfield.\n\nThe luxury modern kitchen carries Miele appliances and Caesarstone benchtops, with ducted air conditioning throughout, an internal laundry with dryer and a spacious bedroom with built-in wardrobe and ensuite. Building extras few apartments match: a swimming pool and a 24-hour concierge.\n\nPrivate inspection is welcomed — contact Chris on 0412 931 823 to arrange a time.',
    imageDir: '/leases/1201-116-bathurst-street-sydney',
    // Drop photos into public/leases/1201-116-bathurst-street-sydney/ and list them here
    // (floorplan.webp + `floorPlan: 'floorplan.webp'` if it has one).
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
    status: 'deposit-taken',
  },
  {
    id: 'r413-220-pacific-highway-crows-nest',
    unit: 'R413',
    street: '220 Pacific Highway',
    suburb: 'Crows Nest',
    state: 'NSW',
    postcode: '2065',
    propertyType: 'unit',
    bedrooms: 2,
    bathrooms: 1,
    carSpaces: 0, // listing shows no parking count (— on Domain) — confirm
    rentPerWeek: 730,
    bondWeeks: 4, // $2,920 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Water views',
      'Air conditioning',
      'Study',
      'Built-in wardrobes',
      'Dishwasher',
      'Marble benchtops',
      'Balcony',
      'Ducted air conditioning',
      'Internal laundry',
      'Security entrance',
      'Lift',
      'Common rooftop',
    ],
    description:
      'A designer apartment tucked peacefully at the rear of the exclusive Panorama Residences security building — a four-minute stroll to Crows Nest’s dining hub, 150 metres to the Mater Hospital, ten minutes’ walk to North Sydney, an easy stroll to Wollstonecraft station and a direct bus to the Sydney CBD.\n\nThe open plan kitchen carries marble benchtops, with ducted air conditioning, an internal laundry and a large private entertaining balcony framing the water views. The large, brightly lit bedroom sits alongside a generous study, with built-in wardrobes, security entrance, lift access and a common rooftop terrace.\n\nPrivate inspection is welcomed — contact Chris on 0412 931 823 to arrange a time.',
    imageDir: '/leases/r413-220-pacific-highway-crows-nest',
    // Drop photos into public/leases/r413-220-pacific-highway-crows-nest/ and list them here
    // (floorplan.webp + `floorPlan: 'floorplan.webp'` if it has one).
    images: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp', '06.webp'],
    floorPlan: 'floorplan.webp',
    status: 'deposit-taken',
  },
  {
    id: '519-32-civic-way-rouse-hill',
    unit: '519',
    street: '32 Civic Way',
    suburb: 'Rouse Hill',
    state: 'NSW',
    postcode: '2155',
    propertyType: 'unit',
    bedrooms: 2,
    bathrooms: 2,
    carSpaces: 1,
    rentPerWeek: 760,
    bondWeeks: 4, // $3,040 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Nearly new',
      'Caesarstone benchtops',
      'iLive stainless steel appliances',
      'Mirrored built-in robes',
      'Internal laundry with dryer',
      'Secure car space',
      'Lift with intercom access',
      '50m to Rouse Hill Town Centre',
      '100m to Metro station',
    ],
    description:
      'A nearly new, luxurious and spacious two-bedroom apartment in the heart of Rouse Hill — 50 metres from the Town Centre and 100 metres from the Metro station.\n\nThe contemporary kitchen is designed with Caesarstone benchtops and splashback and iLive stainless steel appliances. Both tranquil bedrooms have mirrored built-in robes, with an internal laundry and dryer, and a secure car space in a building offering 24-hour security and lift access with intercom.\n\nContact Chris on 0412 931 823 to arrange an inspection.',
    imageDir: '/leases/519-32-civic-way-rouse-hill',
    // Drop photos into public/leases/519-32-civic-way-rouse-hill/ and list them here
    // (floorplan.webp + `floorPlan: 'floorplan.webp'` if it has one).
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
    ],
    status: 'available',
  },
  {
    id: '1909-22-cambridge-street-epping',
    unit: '1909',
    street: '22 Cambridge Street',
    suburb: 'Epping',
    state: 'NSW',
    postcode: '2121',
    propertyType: 'unit',
    bedrooms: 1,
    bathrooms: 1,
    carSpaces: 1,
    rentPerWeek: 750,
    bondWeeks: 4, // $3,000 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Air conditioning',
      'Intercom',
      'Built-in wardrobes',
      'Internal laundry with dryer',
      'Study',
      'Miele appliances',
      'Caesarstone benchtops',
      'Ducted air conditioning',
      'Secure car space',
    ],
    description:
      'A one-bedroom apartment with a huge study in the heart of Epping, five minutes’ walk from Epping train and Metro station, within the catchment areas of Epping Public, Cheltenham Girls High and Epping Boys High, close to Macquarie University and an eight-minute drive from Eastwood and Macquarie Shopping Centre.\n\nThe luxury modern kitchen carries Miele appliances and Caesarstone benchtops, with ducted air conditioning throughout, an internal laundry with dryer, a spacious bedroom with built-in wardrobe and a secure car space.\n\nPrivate inspection is welcomed — contact Chris on 0412 931 823 to arrange a time.',
    imageDir: '/leases/1909-22-cambridge-street-epping',
    // 7 photos + floor plan — drop them in as 01.webp...07.webp + floorplan.webp.
    images: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp', '06.webp', '07.webp'],
    floorPlan: 'floorplan.webp',
    status: 'deposit-taken',
  },
  {
    id: '1105-1-scotsman-street-forest-lodge',
    unit: '1105',
    street: '1 Scotsman Street',
    suburb: 'Forest Lodge',
    state: 'NSW',
    postcode: '2037',
    propertyType: 'unit',
    bedrooms: 2,
    bathrooms: 2,
    carSpaces: 1,
    rentPerWeek: 1100, // base rate unfurnished; the listing also offers $1,200 furnished
    bondWeeks: 4, // $4,400 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    furnishing: 'unfurnished', // base price; furnished option noted in the description
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Air conditioning',
      'Ensuite',
      'Intercom',
      'Built-in wardrobes',
      'Bathtub',
      'Dishwasher',
      'Caesarstone gas kitchen',
      'Integrated Miele appliances',
      'Internal laundry with dryer',
      'Secure parking with storeroom',
      'Visitors parking',
    ],
    description:
      'A luxurious, spacious two-bedroom, two-bathroom apartment in Forest Lodge — around three kilometres from the CBD, moments to Glebe and Broadway shopping, and approximately 600 metres from the Tramsheds shops and restaurants, Jubilee Park and the light rail.\n\nAir-conditioned throughout, with a Caesarstone gas kitchen featuring integrated Miele appliances, spacious bedrooms with built-in robes, and secure parking that includes a three-square-metre storeroom plus ample visitors parking. Offered at $1,100 per week unfurnished, or $1,200 per week fully furnished.\n\nContact Chris on 0412 931 823 to arrange an inspection.',
    imageDir: '/leases/1105-1-scotsman-street-forest-lodge',
    // 4 photos + floor plan — drop them in as 01.webp...04.webp + floorplan.webp.
    images: ['01.webp', '02.webp', '03.webp', '04.webp'],
    floorPlan: 'floorplan.webp',
    status: 'deposit-taken',
  },
  {
    id: '6-30-archer-street-chatswood',
    unit: '6',
    street: '30 Archer Street',
    suburb: 'Chatswood',
    state: 'NSW',
    postcode: '2067',
    propertyType: 'unit',
    bedrooms: 2, // from the listing title
    bathrooms: 1, // inferred from the description — confirm
    carSpaces: 1, // inferred from the description — confirm
    rentPerWeek: 700, // derived: bond $2,800 = 4 weeks (rent line missing from the paste) — confirm
    bondWeeks: 4,
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Built-in wardrobes',
      'Bathroom with bath',
      'Balcony',
      'Secure parking',
      'Storage cage',
      'Intercom',
      'Lift',
      'Internal laundry',
      'Stone chef’s kitchen',
      'Separate dining area',
      '900m to Chatswood station',
      '300m to Chatswood Chase',
    ],
    description:
      'A bright, spacious two-bedroom apartment in a lovely quiet location in the heart of Chatswood — 900 metres from the station, 300 metres to Chatswood Chase shopping centre and around a five-minute walk to Westfield and the cafes, within the Chatswood Public, Chatswood High and Willoughby Girls High school catchment areas.\n\nLight-filled living with a separate dining area flows to a spacious alfresco balcony, with a stylish stone chef’s kitchen and modern appliances, internal laundry, well-kept bathroom with bath, and built-in robes in the bedrooms. The maintained security block offers intercom, lift, a car space and a storage cage.',
    imageDir: '/leases/6-30-archer-street-chatswood',
    // 7 photos + floor plan — drop them in as 01.webp...07.webp + floorplan.webp.
    images: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp', '06.webp', '07.webp'],
    floorPlan: 'floorplan.webp',
    status: 'deposit-taken',
  },
  {
    id: 'g38-1-galloway-street-mascot',
    unit: 'G38',
    street: '1 Galloway Street',
    suburb: 'Mascot',
    state: 'NSW',
    postcode: '2020',
    propertyType: 'unit',
    bedrooms: 3,
    bathrooms: 3,
    carSpaces: 2,
    rentPerWeek: 1500, // derived: bond $6,000 = 4 weeks (rent line missing from the paste) — confirm
    bondWeeks: 4,
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Nearly new',
      'North facing',
      'Air conditioning',
      'Ensuite',
      'Built-in wardrobes',
      'Gym',
      'Swimming pool',
      'Intercom',
      'Alarm system',
      'Dishwasher',
      'Internal laundry with dryer',
      'Underground secure parking',
      '3 minutes to Mascot Station',
    ],
    description:
      'A nearly new, modern three-bedroom, three-bathroom apartment in the heart of Mascot — three minutes’ walk to the station, seven kilometres south of the CBD with easy access to the East’s best shopping, entertainment, beaches and parks, tucked among the suburb’s buzzing cafe and shopping strip.\n\nThe easy cross-flow layout offers split system air conditioning, built-in wardrobes in all bedrooms, an internal laundry with dryer and a dishwasher. Building amenities include a gym and swimming pool, with secure underground parking, 24-hour security and lift access with intercom.\n\nContact Chris on 0412 931 823 to arrange an inspection.',
    imageDir: '/leases/g38-1-galloway-street-mascot',
    // 11 photos — drop them in as 01.webp...11.webp.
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
    status: 'deposit-taken',
  },
  {
    id: '204-2-14-victor-street-chatswood',
    unit: '204',
    street: '2-14 Victor Street',
    suburb: 'Chatswood',
    state: 'NSW',
    postcode: '2067',
    propertyType: 'unit',
    bedrooms: 2,
    bathrooms: 1,
    carSpaces: 1,
    rentPerWeek: 850,
    bondWeeks: 4, // $3,400 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    furnishing: 'unfurnished',
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Unfurnished',
      'Separate dining room',
      'Air conditioning',
      'Built-in wardrobes',
      'Bathtub',
      'Balcony',
      'Internal laundry',
      'Intercom',
      'Lift',
      'Secure parking',
      'Storage cage',
      '400m to Chatswood station',
      '100m to Westfield',
    ],
    description:
      'A bright and spacious unfurnished two-bedroom apartment in a lovely quiet Chatswood location — 400 metres from the station and 100 metres from Westfield shopping centre, within the Chatswood Public, Chatswood High and Willoughby Girls High school catchment areas.\n\nLight-filled living with a separate dining area opens onto a spacious alfresco balcony, alongside a stylish stone chef’s kitchen with modern appliances, an internal laundry, a well-kept bathroom with bath, and built-in robes in the bedrooms. The maintained security block provides intercom, lift, car space and a storage cage.',
    imageDir: '/leases/204-2-14-victor-street-chatswood',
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
    status: 'deposit-taken',
  },
  {
    id: '4-19-hutchinson-street-st-peters',
    unit: '4',
    street: '19 Hutchinson Street',
    suburb: 'St Peters',
    state: 'NSW',
    postcode: '2044',
    propertyType: 'unit',
    bedrooms: 2,
    bathrooms: 1,
    carSpaces: 1,
    rentPerWeek: 920,
    bondWeeks: 4, // $3,680 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'North facing',
      'Air conditioning',
      'Intercom',
      'Built-in wardrobes',
      'Study',
      'Bathtub',
      'Dishwasher',
      'Miele appliances',
      'Stone benchtops',
      'Two balconies',
      'Timber floors',
      'Internal laundry',
      'Secure building with lift',
      '300m to St Peters Station',
    ],
    description:
      'Two large bedrooms plus a study in the middle of multicultural inner-city St Peters — 300 metres from the station, an easy walk to the cafes and eateries along King Street, and twelve minutes’ drive to the Sydney CBD.\n\nMiele stainless steel appliances and stone benchtops anchor the kitchen, with timber floors through the living and dining areas, two large balconies, air conditioning, an internal laundry, intercom and a single car space in a security building with lift.\n\nPrivate inspection is welcomed — contact agent Chris Jin on 0412 931 823 to book a time.',
    imageDir: '/leases/4-19-hutchinson-street-st-peters',
    // 8 photos — drop them in as 01.webp...08.webp.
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
    status: 'deposit-taken',
  },
  {
    id: '602-112-talavera-road-macquarie-park',
    unit: '602',
    street: '112 Talavera Road',
    suburb: 'Macquarie Park',
    state: 'NSW',
    postcode: '2113',
    propertyType: 'unit',
    bedrooms: 2,
    bathrooms: 2,
    carSpaces: 1,
    rentPerWeek: 1000,
    bondWeeks: 4, // $4,000 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Ducted reverse cycle air-conditioning',
      'Gym',
      '25m indoor heated pool',
      'Ensuite',
      'Built-in wardrobes',
      'Internal laundry',
      'Caesarstone island benches',
      'BOSCH appliances',
      'Secure car space',
      'Storage cage',
      'LED downlights',
      'Security intercom',
      '5 minutes to Macquarie Shopping Centre',
    ],
    description:
      'An ultra-modern two-bedroom, two-bathroom apartment a five-minute walk from Macquarie Shopping Centre, the train station and the university — with the shopping centre seamlessly linked to the building and Macquarie Business Park nearby.\n\nThe kitchen is complete with Caesarstone island benches and BOSCH appliances, the spacious bedrooms have built-in robes — the master with ensuite — and the home includes ducted reverse cycle air-conditioning, LED downlights throughout, an internal laundry, security intercom, a secure car space and a storage cage. Building amenities include a 25-metre indoor heated pool and a fully equipped gym.\n\nPrivate inspection is welcomed — contact agent Chris on 0412 931 823 to book a time.',
    imageDir: '/leases/602-112-talavera-road-macquarie-park',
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
    status: 'deposit-taken',
  },
  {
    id: '206-19-epping-road-epping',
    unit: '206',
    street: '19 Epping Road',
    suburb: 'Epping',
    state: 'NSW',
    postcode: '2121',
    propertyType: 'unit',
    bedrooms: 2,
    bathrooms: 2,
    carSpaces: 1,
    rentPerWeek: 830,
    bondWeeks: 4, // $3,320 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    furnishing: 'unfurnished',
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Unfurnished',
      'Air conditioning',
      'North facing',
      'Built-in wardrobes',
      'Dishwasher',
      'Miele appliances',
      'Caesarstone benchtops',
      'Ducted air conditioning',
      'Internal laundry with dryer',
      'Secure car space',
    ],
    description:
      'An unfurnished luxury two-bedroom apartment in the heart of Epping — five minutes’ walk from the train and Metro stations, within the catchment areas of Epping Public, Cheltenham Girls High and Epping Boys High, close to Macquarie University and an eight-minute drive from Eastwood and Macquarie Shopping Centre.\n\nThe luxury modern kitchen offers Miele appliances and Caesarstone benchtops, with ducted air conditioning throughout, an internal laundry with dryer, spacious bedrooms with built-in wardrobes and a secure car space.\n\nPrivate inspection is welcomed — contact agent Chris on 0412 931 823 to book a time.',
    imageDir: '/leases/206-19-epping-road-epping',
    // 8 photos — drop them in as 01.webp...08.webp.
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
    status: 'deposit-taken',
  },
  {
    id: '39-devlin-street-ryde',
    street: '39 Devlin Street',
    suburb: 'Ryde',
    state: 'NSW',
    postcode: '2112',
    propertyType: 'unit',
    bedrooms: 1,
    bathrooms: 1,
    carSpaces: 1,
    rentPerWeek: 670,
    bondWeeks: 4, // $2,680 on the listing = 4 weeks
    minTermMonths: 12, // TODO: not stated in the listing — confirm
    availableFrom: '2026-12-12', // listing says "Available now"
    furnishing: 'unfurnished',
    petsAllowed: false, // TODO: not stated in the listing — confirm
    features: [
      'Unfurnished',
      'Ducted air conditioning',
      'North facing',
      'Built-in wardrobes',
      'Internal laundry',
      'Gas cooking',
      'Dishwasher',
      'Alarm system',
      'Bathtub',
      'Garden / courtyard',
      'Balcony',
      'Security car space',
      'Lock-up storage',
      'Open plan living and dining',
    ],
    description:
      'A nearly new, unfurnished one-bedroom apartment in the heart of Top Ryde — the Top Ryde City Shopping Centre and transport are just across the street, so everything you need is a minute away.\n\nThe open plan kitchen, living and dining layout offers a modern kitchen with quality appliances and plenty of storage, a spacious bedroom with built-in robe, stylish bathrooms with luxurious fittings, ducted air conditioning and a balcony accessible from both the living room and the bedroom — with an internal laundry, gas cooking, security car space and lock-up storage.\n\nPrivate inspection is welcomed — contact agent Chris on 0412 931 823 to book a time.',
    imageDir: '/leases/39-devlin-street-ryde',
    // 6 photos + floor plan — drop them in as 01.webp...06.webp + floorplan.webp.
    images: ['01.webp', '02.webp', '03.webp', '04.webp', '05.webp', '06.webp'],
    floorPlan: 'floorplan.webp',
    status: 'deposit-taken',
  },
]
