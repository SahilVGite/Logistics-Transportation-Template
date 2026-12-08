// All site copy and demo data lives here so the template is easy to re-brand.
// Company, people, figures and shipments are fictional sample content.
import { Boxes, FileCheck2, Plane, Ship, TrainFront, Truck, Warehouse } from 'lucide-react'

const base = import.meta.env.BASE_URL
export const img = (name) => `${base}media/img/${name}.webp`
export const vid = (name) => `${base}media/video/${name}.mp4`

export const contact = {
  phone: '+31 (0)10 123 4567',
  email: 'freight@northvane.example',
  address: 'Harbourfront 12, 3011 Rotterdam, NL',
}

export const navLinks = [
  { label: 'Services', to: '/services' },
  { label: 'Network', to: '/#network' },
  { label: 'About', to: '/about' },
  { label: 'Track', to: '/track' },
]

const labels = { '/': 'Home', '/services': 'Services', '/about': 'About', '/track': 'Track', '/contact': 'Contact' }
export const routeLabel = (path) => labels[path] ?? 'Northvane'

export const heroTicker = [
  { id: 'NV-48213', lane: 'Shanghai → Rotterdam', mode: 'Ocean', status: 'In transit', eta: '4d 06h' },
  { id: 'NV-77102', lane: 'Frankfurt → Chicago', mode: 'Air', status: 'Delivered', eta: '—' },
  { id: 'NV-30951', lane: 'Rotterdam → Milan', mode: 'Road', status: 'Out for delivery', eta: '2h 10m' },
  { id: 'NV-61428', lane: 'Chongqing → Duisburg', mode: 'Rail', status: 'Border crossing', eta: '6d 02h' },
  { id: 'NV-12877', lane: 'Singapore → Jebel Ali', mode: 'Ocean', status: 'Loading', eta: '9d 14h' },
  { id: 'NV-90314', lane: 'Mumbai → London', mode: 'Air', status: 'Customs cleared', eta: '11h 40m' },
]

export const stats = [
  { value: 186, label: 'Countries served' },
  { value: 1.2, decimals: 1, suffix: 'M', label: 'Shipments a year' },
  { value: 98.7, decimals: 1, suffix: '%', label: 'On-time delivery' },
  { value: 64, label: 'Owned hubs & DCs' },
]

export const modes = [
  {
    id: 'ocean',
    index: '01',
    title: 'Ocean Freight',
    icon: Ship,
    video: vid('ocean'),
    poster: img('ocean'),
    transit: '14–35 days port-to-port',
    stat: ['4,200+', 'TEU loaded weekly'],
    text: 'FCL and LCL on 1,800 trade lanes, with guaranteed allocation on priority carriers and 15-minute vessel positions.',
    points: ['FCL & LCL consolidation', 'Reefer & out-of-gauge', 'Peak-season allocation'],
  },
  {
    id: 'air',
    index: '02',
    title: 'Air Freight',
    icon: Plane,
    video: vid('air'),
    poster: img('air'),
    transit: '1–5 days door-to-door',
    stat: ['340', 'daily departures'],
    text: 'Express, consolidated and charter capacity with GDP-certified, temperature-controlled handling for time-critical cargo.',
    points: ['Next-flight-out', 'Pharma-certified handling', 'Full & part charter'],
  },
  {
    id: 'road',
    index: '03',
    title: 'Road Freight',
    icon: Truck,
    video: vid('road'),
    poster: img('road'),
    transit: 'Same day – 5 days',
    stat: ['4,800', 'trucks with live telematics'],
    text: 'FTL and LTL across Europe, North America and the Gulf, with bonded cross-border moves and dedicated fleets.',
    points: ['FTL & LTL', 'Bonded cross-border', 'Dedicated fleets'],
  },
  {
    id: 'rail',
    index: '04',
    title: 'Rail Freight',
    icon: TrainFront,
    video: vid('rail'),
    poster: img('rail'),
    transit: '16–22 days China ↔ Europe',
    stat: ['38', 'intermodal corridors'],
    text: 'Asia–Europe block trains: faster than ocean, cheaper than air, and up to 90% less CO₂ than road for the same load.',
    points: ['Block & groupage trains', 'Door-to-door intermodal', 'Reefer rail'],
  },
  {
    id: 'warehouse',
    index: '05',
    title: 'Contract Logistics',
    icon: Warehouse,
    video: vid('warehouse'),
    poster: img('warehouse'),
    transit: 'Same-day dispatch until 22:00',
    stat: ['4.1M m²', 'bonded & cold-chain space'],
    text: 'Fulfilment, kitting and returns in automated, bonded and cold-chain facilities, with our WMS wired into your stack.',
    points: ['Pick, pack & kitting', 'Cold & bonded storage', 'Returns management'],
  },
]

// Globe network
export const hubs = [
  { id: 'rtm', city: 'Rotterdam', country: 'Netherlands', code: 'NLRTM', lat: 51.95, lng: 4.14, role: 'Global HQ · Sea, rail & road', volume: '1.9M TEU / yr' },
  { id: 'ham', city: 'Hamburg', country: 'Germany', code: 'DEHAM', lat: 53.54, lng: 9.98, role: 'Rail gateway to CEE', volume: '640k TEU / yr' },
  { id: 'dxb', city: 'Jebel Ali', country: 'UAE', code: 'AEJEA', lat: 25.01, lng: 55.06, role: 'Middle East sea-air hub', volume: '410k TEU / yr' },
  { id: 'bom', city: 'Nhava Sheva', country: 'India', code: 'INNSA', lat: 18.95, lng: 72.95, role: 'South Asia consolidation', volume: '380k TEU / yr' },
  { id: 'sin', city: 'Singapore', country: 'Singapore', code: 'SGSIN', lat: 1.26, lng: 103.84, role: 'APAC transshipment hub', volume: '1.4M TEU / yr' },
  { id: 'sha', city: 'Shanghai', country: 'China', code: 'CNSHA', lat: 31.23, lng: 121.47, role: 'Asia origin control tower', volume: '1.7M TEU / yr' },
  { id: 'pus', city: 'Busan', country: 'South Korea', code: 'KRPUS', lat: 35.1, lng: 129.04, role: 'Trans-Pacific gateway', volume: '520k TEU / yr' },
  { id: 'syd', city: 'Sydney', country: 'Australia', code: 'AUSYD', lat: -33.86, lng: 151.2, role: 'Oceania distribution', volume: '210k TEU / yr' },
  { id: 'lax', city: 'Los Angeles', country: 'United States', code: 'USLAX', lat: 33.74, lng: -118.26, role: 'US West Coast gateway', volume: '880k TEU / yr' },
  { id: 'nyc', city: 'New York', country: 'United States', code: 'USNYC', lat: 40.68, lng: -74.15, role: 'US East Coast gateway', volume: '610k TEU / yr' },
  { id: 'blb', city: 'Balboa', country: 'Panama', code: 'PABLB', lat: 8.95, lng: -79.57, role: 'Canal transshipment', volume: '190k TEU / yr' },
  { id: 'ssz', city: 'Santos', country: 'Brazil', code: 'BRSSZ', lat: -23.96, lng: -46.33, role: 'South America hub', volume: '330k TEU / yr' },
  { id: 'dur', city: 'Durban', country: 'South Africa', code: 'ZADUR', lat: -29.87, lng: 31.03, role: 'Sub-Saharan gateway', volume: '170k TEU / yr' },
]

export const lanes = [
  ['sha', 'rtm'],
  ['sin', 'rtm'],
  ['sha', 'lax'],
  ['pus', 'lax'],
  ['rtm', 'nyc'],
  ['sin', 'dxb'],
  ['dxb', 'rtm'],
  ['bom', 'dxb'],
  ['sin', 'syd'],
  ['nyc', 'ssz'],
  ['blb', 'lax'],
  ['dur', 'sin'],
  ['ham', 'nyc'],
  ['sha', 'sin'],
  ['ssz', 'dur'],
  ['sha', 'ham'],
  ['nyc', 'blb'],
]

// Home: scroll journey
export const journey = [
  {
    id: 'collect',
    step: '01',
    title: 'Collection',
    place: 'Suzhou, CN',
    time: 'Day 0 · 08:40',
    image: img('j-collect'),
    text: 'A Northvane truck collects 18 pallets from the supplier’s dock. Cargo is scanned, weighed and sealed on the spot.',
    data: [
      ['Seal', 'NV-448120'],
      ['Gross weight', '11,420 kg'],
      ['Cargo temp', '18.2 °C'],
    ],
  },
  {
    id: 'port',
    step: '02',
    title: 'Port of loading',
    place: 'Shanghai, CN',
    time: 'Day 2 · 14:05',
    image: img('j-port'),
    text: 'Export customs is filed automatically. The container is gated in and loaded onto the first available sailing.',
    data: [
      ['Terminal', 'Yangshan IV'],
      ['Berth', 'B07'],
      ['Gate-in', '14:05 local'],
    ],
  },
  {
    id: 'ocean',
    step: '03',
    title: 'Ocean passage',
    place: 'Strait of Malacca',
    time: 'Day 9 · 03:12',
    image: img('j-ocean'),
    text: 'AIS positions update every 15 minutes, and weather routing saves 22 hours and 41 tonnes of fuel on this voyage.',
    data: [
      ['Speed', '16.4 kn'],
      ['ETA gain', '−22 h'],
      ['CO₂ avoided', '129 t'],
    ],
  },
  {
    id: 'arrival',
    step: '04',
    title: 'Arrival & customs',
    place: 'Rotterdam, NL',
    time: 'Day 27 · 06:30',
    image: img('j-arrival'),
    text: 'Pre-cleared before berthing. Duties are settled digitally and the box is released in under two hours.',
    data: [
      ['Clearance', '1 h 48 m'],
      ['Inspection', 'None'],
      ['Status', 'Released'],
    ],
  },
  {
    id: 'hub',
    step: '05',
    title: 'Cross-dock',
    place: 'Venlo DC, NL',
    time: 'Day 28 · 11:15',
    image: img('j-hub'),
    text: 'Pallets are de-consolidated, labelled and sorted into store-ready loads at our automated distribution centre.',
    data: [
      ['Dwell time', '6 h 20 m'],
      ['Pick accuracy', '99.98%'],
      ['Outbound', '14 routes'],
    ],
  },
  {
    id: 'door',
    step: '06',
    title: 'Final mile',
    place: 'Düsseldorf, DE',
    time: 'Day 29 · 09:52',
    image: img('j-door'),
    text: 'Delivered inside a 30-minute window by an electric van, with photo proof of delivery and live recipient updates.',
    data: [
      ['Window', '09:30–10:00'],
      ['Vehicle', 'EV · 0 g CO₂'],
      ['POD', 'Signed'],
    ],
  },
]

export const industries = [
  { name: 'Automotive', image: img('ind-auto'), note: 'Sequenced, just-in-time inbound to 40+ assembly plants' },
  { name: 'Healthcare & Pharma', image: img('ind-pharma'), note: 'GDP-certified cold chain from 2–8 °C down to −70 °C' },
  { name: 'Retail & E-commerce', image: img('ind-retail'), note: 'Store replenishment, D2C fulfilment and returns' },
  { name: 'Energy & Industrial', image: img('ind-energy'), note: 'Project cargo, heavy lift and breakbulk' },
  { name: 'Food & Perishables', image: img('ind-food'), note: 'Reefer ocean, air and road with live temperature data' },
  { name: 'High-tech', image: img('ind-tech'), note: 'High-value secure transport and spare-parts logistics' },
]

// 3D container configurator (ISO dimensions; figures are typical values)
export const containers = [
  {
    id: '20dry',
    label: '20′ Dry',
    name: '20 ft Standard',
    length: 6.058,
    width: 2.438,
    height: 2.591,
    color: '#ff5a1f',
    specs: [
      ['Internal (L×W×H)', '5.90 × 2.35 × 2.39 m'],
      ['Door opening', '2.34 × 2.28 m'],
      ['Capacity', '33.2 m³'],
      ['Max payload', '28,200 kg'],
      ['Tare', '2,300 kg'],
      ['Pallets', '11 EUR · 10 US'],
    ],
    use: 'Dense goods: machinery, metals, building materials.',
  },
  {
    id: '40dry',
    label: '40′ Dry',
    name: '40 ft Standard',
    length: 12.192,
    width: 2.438,
    height: 2.591,
    color: '#24466b',
    specs: [
      ['Internal (L×W×H)', '12.03 × 2.35 × 2.39 m'],
      ['Door opening', '2.34 × 2.28 m'],
      ['Capacity', '67.7 m³'],
      ['Max payload', '26,700 kg'],
      ['Tare', '3,750 kg'],
      ['Pallets', '25 EUR · 21 US'],
    ],
    use: 'Bulky general cargo: furniture, textiles, consumer goods.',
  },
  {
    id: '40hc',
    label: '40′ High Cube',
    name: '40 ft High Cube',
    length: 12.192,
    width: 2.438,
    height: 2.896,
    color: '#2f6b4f',
    specs: [
      ['Internal (L×W×H)', '12.03 × 2.35 × 2.69 m'],
      ['Door opening', '2.34 × 2.58 m'],
      ['Capacity', '76.3 m³'],
      ['Max payload', '26,580 kg'],
      ['Tare', '3,900 kg'],
      ['Pallets', '25 EUR · 21 US'],
    ],
    use: 'Light, voluminous cargo: e-commerce, appliances, tyres.',
  },
  {
    id: '20rf',
    label: '20′ Reefer',
    name: '20 ft Reefer',
    length: 6.058,
    width: 2.438,
    height: 2.591,
    color: '#e9e7e2',
    reefer: true,
    specs: [
      ['Internal (L×W×H)', '5.44 × 2.29 × 2.27 m'],
      ['Door opening', '2.29 × 2.26 m'],
      ['Capacity', '28.3 m³'],
      ['Max payload', '27,400 kg'],
      ['Temperature', '−30 °C to +30 °C'],
      ['Pallets', '10 EUR · 9 US'],
    ],
    use: 'Perishables and pharma that need a set temperature end to end.',
  },
]

export const controlTower = [
  {
    id: 'NV-48213',
    lane: ['CNSHA', 'NLRTM'],
    mode: 'Ocean',
    status: 'On schedule',
    progress: 0.62,
    eta: '21 Dec',
    points: [
      [31.23, 121.47],
      [1.26, 103.84],
      [12.5, 51],
      [30.2, 32.5],
      [36, -5.6],
      [51.95, 4.14],
    ],
  },
  {
    id: 'NV-61428',
    lane: ['CNCKG', 'DEDUI'],
    mode: 'Rail',
    status: 'Border hold',
    progress: 0.48,
    eta: '28 Dec',
    points: [
      [29.56, 106.55],
      [43.8, 87.6],
      [52, 52],
      [52.1, 23.6],
      [51.43, 6.76],
    ],
  },
  {
    id: 'NV-90314',
    lane: ['INBOM', 'GBLHR'],
    mode: 'Air',
    status: 'On schedule',
    progress: 0.81,
    eta: '09 Dec',
    points: [
      [19.09, 72.87],
      [51.47, -0.45],
    ],
  },
  {
    id: 'NV-30951',
    lane: ['NLRTM', 'ITMIL'],
    mode: 'Road',
    status: 'Ahead',
    progress: 0.93,
    eta: 'Today',
    points: [
      [51.95, 4.14],
      [47.56, 7.59],
      [45.46, 9.19],
    ],
  },
  {
    id: 'NV-12877',
    lane: ['SGSIN', 'AEJEA'],
    mode: 'Ocean',
    status: 'On schedule',
    progress: 0.17,
    eta: '17 Dec',
    points: [
      [1.26, 103.84],
      [5.8, 80.5],
      [25.01, 55.06],
    ],
  },
]

export const testimonials = [
  {
    quote:
      'Our Asia–Europe lead time dropped from 41 to 29 days, and for the first time every planner works from the same ETA. That alone paid for the switch.',
    role: 'VP Supply Chain',
    company: 'European automotive supplier',
    initials: 'AS',
  },
  {
    quote:
      'They moved 2.1 million vaccine doses through three climate zones without a single temperature excursion. The data loggers told the same story as their portal.',
    role: 'Director, Global Distribution',
    company: 'Biopharmaceutical manufacturer',
    initials: 'BP',
  },
  {
    quote:
      'Peak season used to mean spreadsheets and panic. Now allocation is locked in by August and our stores are full on Black Friday.',
    role: 'Head of Logistics',
    company: 'Fashion & lifestyle retailer',
    initials: 'FR',
  },
  {
    quote:
      'A 180-tonne transformer, two countries and one river barge. Northvane planned it to the hour and delivered it on the day.',
    role: 'Project Manager',
    company: 'Renewable energy developer',
    initials: 'RE',
  },
]

export const services = [
  {
    id: 'ocean',
    icon: Ship,
    title: 'Ocean Freight',
    image: img('cranes'),
    lead: 'Guaranteed space on 1,800 lanes, with a dedicated desk for every trade.',
    points: ['FCL, LCL and buyer’s consolidation', 'Reefer, flat-rack and out-of-gauge', 'Weekly fixed-day sailings', 'Port-to-door and door-to-door'],
    metric: ['14–35 days', 'typical transit'],
  },
  {
    id: 'air',
    icon: Plane,
    title: 'Air Freight',
    image: img('apron'),
    lead: 'From next-flight-out couriers to full charters, booked in minutes.',
    points: ['Express, standard and deferred', 'GDP-certified pharma handling', 'Dangerous goods (DGR) experts', 'Sea-air via Jebel Ali'],
    metric: ['1–5 days', 'door to door'],
  },
  {
    id: 'road',
    icon: Truck,
    title: 'Road Freight',
    image: img('trucks-fog'),
    lead: 'A pan-continental network of 4,800 trucks, all visible in real time.',
    points: ['FTL and LTL groupage', 'Temperature-controlled trailers', 'Bonded and ADR transport', 'Dedicated fleet contracts'],
    metric: ['24–72 h', 'EU cross-border'],
  },
  {
    id: 'rail',
    icon: TrainFront,
    title: 'Rail Freight',
    image: img('rail'),
    lead: 'The Asia–Europe middle ground: faster than sea, greener than everything.',
    points: ['Block trains and LCL rail', 'Northern and Middle Corridor routes', 'Reefer containers on rail', 'Last mile by truck'],
    metric: ['16–22 days', 'China ↔ Europe'],
  },
  {
    id: 'warehouse',
    icon: Warehouse,
    title: 'Contract Logistics',
    image: img('warehouse'),
    lead: 'Automated, bonded and cold-chain space close to the consumer.',
    points: ['B2B and D2C fulfilment', 'Kitting and value-added services', 'Returns and refurbishment', 'Live WMS and API access'],
    metric: ['4.1M m²', 'across 64 sites'],
  },
  {
    id: 'customs',
    icon: FileCheck2,
    title: 'Customs Brokerage',
    image: img('j-arrival'),
    lead: 'Licensed brokers in 52 countries, with filings automated end to end.',
    points: ['Import and export declarations', 'Duty and tariff optimisation', 'AEO and trusted-trader programmes', 'Trade compliance audits'],
    metric: ['< 2 h', 'average release'],
  },
  {
    id: 'project',
    icon: Boxes,
    title: 'Project Cargo',
    image: img('j-ocean'),
    lead: 'Heavy-lift and oversized moves, engineered from survey to installation.',
    points: ['Route surveys and permits', 'Breakbulk and heavy-lift vessels', 'Barge and SPMT operations', 'On-site supervision'],
    metric: ['600 t', 'largest single lift'],
  },
]

export const process = [
  { step: '01', title: 'Quote', text: 'Share lane, cargo and dates. Instant rates for standard moves; tailored plans within one business hour.' },
  { step: '02', title: 'Book', text: 'Confirm online or via API. We lock capacity, file documents and assign a named operations lead.' },
  { step: '03', title: 'Track', text: 'Follow every milestone in the Control Tower, with proactive alerts before a delay becomes a problem.' },
  { step: '04', title: 'Deliver', text: 'Proof of delivery, carbon report and a single consolidated invoice, all in one place.' },
]

export const faqs = [
  {
    q: 'How quickly can I get a quote?',
    a: 'Standard FCL, LCL, air and road quotes are instant online. Complex, project or multi-leg moves get a tailored proposal from a specialist within one business hour.',
  },
  {
    q: 'Do you handle customs clearance?',
    a: 'Yes. Our licensed brokers file import and export declarations in 52 countries and pre-clear most shipments before they arrive.',
  },
  {
    q: 'Can I connect Northvane to my ERP or WMS?',
    a: 'Our REST API and EDI connectors cover bookings, milestones, documents and invoices, with ready-made integrations for the most common ERP and WMS platforms.',
  },
  {
    q: 'How do you measure and reduce emissions?',
    a: 'Every shipment gets a GLEC-aligned CO₂e report. You can choose low-carbon options such as biofuel ocean, rail and electric last-mile, or offset the remainder at checkout.',
  },
  {
    q: 'What happens if a shipment is delayed?',
    a: 'Predictive ETAs flag risks days in advance. Your operations lead proposes alternatives, such as re-routing, mode switch or expediting, before the delay hits your customers.',
  },
]

export const timeline = [
  { year: '1998', title: 'Three trucks, one warehouse', text: 'Founded on the Maas in Rotterdam, moving flowers and auto parts across the Benelux.' },
  { year: '2004', title: 'First ocean service', text: 'A weekly LCL consolidation to Shanghai turns a trucking company into a forwarder.' },
  { year: '2009', title: 'Into the air', text: 'An air freight division launches with pharma-certified handling from day one.' },
  { year: '2013', title: 'Rail to China', text: 'Our first block train runs Chongqing to Duisburg in 16 days.' },
  { year: '2017', title: 'Control Tower', text: 'Every shipment, every mode, one screen. The platform now tracks 1.2M moves a year.' },
  { year: '2021', title: 'Electric last mile', text: 'Zero-emission vans in 40 cities, and a science-based target to reach net zero by 2040.' },
  { year: '2026', title: '186 countries', text: '12,000 people, 64 owned hubs and the same promise: own the outcome.' },
]

export const values = [
  { title: 'Own the outcome', text: 'One named lead per account, accountable from booking to proof of delivery.' },
  { title: 'Radical visibility', text: 'If we can see it, you can see it, including the bad news, early.' },
  { title: 'Move lighter', text: 'We plan for the lowest-carbon option first and tell you what it costs.' },
  { title: 'People first', text: 'Safe drivers, trained crews and fair partners make on-time freight possible.' },
]

export const offices = [
  { city: 'Rotterdam', role: 'Global HQ', zone: 'Europe/Amsterdam', address: 'Harbourfront 12, 3011 Rotterdam', image: img('j-arrival') },
  { city: 'Singapore', role: 'APAC HQ', zone: 'Asia/Singapore', address: '8 Marina Quay, #21-04, 018989', image: img('j-port') },
  { city: 'Dubai', role: 'Middle East & Africa', zone: 'Asia/Dubai', address: 'Free Zone South, Building 4', image: img('desert') },
  { city: 'Chicago', role: 'Americas HQ', zone: 'America/Chicago', address: '400 W Lakefront Ave, Suite 1800', image: img('bridge') },
]

export const hubClocks = offices.map(({ city, zone }) => ({ city, zone }))

export const footerColumns = [
  {
    title: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Network', to: '/#network' },
      { label: 'Sustainability', to: '/#sustainability' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    title: 'Services',
    links: [
      { label: 'Ocean freight', to: '/services#ocean' },
      { label: 'Air freight', to: '/services#air' },
      { label: 'Road freight', to: '/services#road' },
      { label: 'Contract logistics', to: '/services#warehouse' },
    ],
  },
  {
    title: 'Follow',
    links: [
      { label: 'LinkedIn', href: '#' },
      { label: 'Instagram', href: '#' },
      { label: 'YouTube', href: '#' },
      { label: 'Track a shipment', to: '/track' },
    ],
  },
]

// Track page demo shipments
export const demoShipments = {
  'NV-48213': {
    mode: 'Ocean · FCL 40′ HC',
    from: { city: 'Shanghai', code: 'CNSHA' },
    to: { city: 'Rotterdam', code: 'NLRTM' },
    route: [
      [31.23, 121.47],
      [22, 115],
      [1.26, 103.84],
      [5.8, 80.5],
      [12.5, 51],
      [20.5, 38.4],
      [30.2, 32.5],
      [34.5, 20],
      [36, -5.6],
      [44, -9.8],
      [49.6, -3],
      [51.95, 4.14],
    ],
    carrier: 'NV Meridian · Voyage 214W',
    container: 'NVLU 482130 7',
    weight: '18,420 kg',
    status: 'In transit',
    progress: 0.62,
    eta: '21 Dec 2026 · 06:00',
    milestones: [
      { label: 'Picked up', place: 'Suzhou, CN', time: '18 Nov · 08:40', state: 'done' },
      { label: 'Gated in at terminal', place: 'Shanghai, CN', time: '20 Nov · 14:05', state: 'done' },
      { label: 'Vessel departed', place: 'Shanghai, CN', time: '21 Nov · 22:30', state: 'done' },
      { label: 'Transshipment', place: 'Singapore', time: '29 Nov · 06:10', state: 'done' },
      { label: 'In transit', place: 'Red Sea, nearing Suez', time: 'Now', state: 'current' },
      { label: 'Arrival & customs', place: 'Rotterdam, NL', time: 'ETA 21 Dec', state: 'next' },
      { label: 'Delivered', place: 'Düsseldorf, DE', time: 'ETA 23 Dec', state: 'next' },
    ],
  },
  'NV-77102': {
    mode: 'Air · Consolidated',
    from: { city: 'Frankfurt', code: 'FRA' },
    to: { city: 'Chicago', code: 'ORD' },
    route: [
      [50.03, 8.57],
      [58.5, -25],
      [52, -60],
      [41.97, -87.9],
    ],
    carrier: 'NV Air Partner · Flight 8817',
    container: 'AWB 020-4471 9921',
    weight: '1,240 kg',
    status: 'Delivered',
    progress: 1,
    eta: 'Delivered 04 Dec 2026 · 15:12',
    milestones: [
      { label: 'Picked up', place: 'Mainz, DE', time: '02 Dec · 09:15', state: 'done' },
      { label: 'Security screened', place: 'Frankfurt, DE', time: '02 Dec · 16:40', state: 'done' },
      { label: 'Departed', place: 'Frankfurt, DE', time: '03 Dec · 11:05', state: 'done' },
      { label: 'Arrived', place: 'Chicago, US', time: '03 Dec · 13:50', state: 'done' },
      { label: 'Customs cleared', place: 'Chicago, US', time: '03 Dec · 18:20', state: 'done' },
      { label: 'Delivered', place: 'Milwaukee, US', time: '04 Dec · 15:12', state: 'done' },
    ],
  },
  'NV-30951': {
    mode: 'Road · FTL',
    from: { city: 'Rotterdam', code: 'NLRTM' },
    to: { city: 'Milan', code: 'ITMIL' },
    route: [
      [51.95, 4.14],
      [50.9, 6.95],
      [47.56, 7.59],
      [46.6, 8.6],
      [45.46, 9.19],
    ],
    carrier: 'Northvane Road · Truck NV-T 4471',
    container: 'Trailer NV-TR 88021',
    weight: '22,100 kg',
    status: 'Out for delivery',
    progress: 0.93,
    eta: 'Today · 14:30–15:00',
    milestones: [
      { label: 'Loaded', place: 'Rotterdam, NL', time: '07 Dec · 05:30', state: 'done' },
      { label: 'Crossed border', place: 'Basel, CH', time: '07 Dec · 16:10', state: 'done' },
      { label: 'Gotthard tunnel', place: 'Göschenen, CH', time: '08 Dec · 07:20', state: 'done' },
      { label: 'Out for delivery', place: 'Milan, IT', time: 'Now', state: 'current' },
      { label: 'Delivered', place: 'Milan, IT', time: 'ETA 14:30', state: 'next' },
    ],
  },
}
