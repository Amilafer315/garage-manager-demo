import type { Customer, Vehicle, Appointment, JobCard, Part, Invoice, Mechanic } from '../types';

export const mechanics: Mechanic[] = [
  { id: 'm1', name: 'Demo Mechanic A',  specialty: 'Three-Wheeler Engine',  activeJobs: 2, avatar: 'DA' },
  { id: 'm2', name: 'Demo Mechanic B',  specialty: 'Electrical & Wiring',   activeJobs: 1, avatar: 'DB' },
  { id: 'm3', name: 'Demo Mechanic C',  specialty: 'Body & Paint Work',      activeJobs: 3, avatar: 'DC' },
  { id: 'm4', name: 'Demo Mechanic D',  specialty: 'Motorcycle Engine',      activeJobs: 2, avatar: 'DD' },
];

export const customers: Customer[] = [
  { id: 'c1', name: 'John Demo',        phone: '070-000-0001', email: 'john.demo@example.com',   address: 'Demo Area 1, Colombo',   totalJobs: 8,  totalSpent: 85000,  lastVisit: '2026-05-20' },
  { id: 'c2', name: 'Jane Demo',        phone: '070-000-0002', email: 'jane.demo@example.com',   address: 'Demo Area 2, Galle',     totalJobs: 5,  totalSpent: 42500,  lastVisit: '2026-05-24' },
  { id: 'c3', name: 'Sample Customer',  phone: '070-000-0003', email: 'sample@example.com',      address: 'Demo Area 3, Negombo',   totalJobs: 12, totalSpent: 130000, lastVisit: '2026-05-26' },
  { id: 'c4', name: 'Test User Alpha',  phone: '070-000-0004', email: 'alpha@example.com',       address: 'Demo Area 4, Kurunegala', totalJobs: 3,  totalSpent: 25000,  lastVisit: '2026-05-18' },
  { id: 'c5', name: 'Test User Beta',   phone: '070-000-0005', email: 'beta@example.com',        address: 'Demo Area 5, Piliyandala', totalJobs: 6, totalSpent: 58000,  lastVisit: '2026-05-27' },
  { id: 'c6', name: 'Demo Customer',    phone: '070-000-0006',                                    address: 'Demo Area 6, Ratnapura',  totalJobs: 2,  totalSpent: 18000,  lastVisit: '2026-05-15' },
];

export const vehicles: Vehicle[] = [
  { id: 'v1', customerId: 'c1', make: 'Bajaj',  model: 'RE 4-Stroke',     year: 2021, plate: 'DEMO-0001', color: 'Yellow', mileage: 45000 },
  { id: 'v2', customerId: 'c2', make: 'Honda',  model: 'CB Hornet 160R',  year: 2022, plate: 'DEMO-0002', color: 'Red',    mileage: 18000 },
  { id: 'v3', customerId: 'c3', make: 'TVS',    model: 'King Deluxe',     year: 2020, plate: 'DEMO-0003', color: 'Black',  mileage: 62000 },
  { id: 'v4', customerId: 'c4', make: 'Yamaha', model: 'FZ-S V3',         year: 2023, plate: 'DEMO-0004', color: 'Blue',   mileage: 12000 },
  { id: 'v5', customerId: 'c5', make: 'Bajaj',  model: 'Pulsar NS160',    year: 2021, plate: 'DEMO-0005', color: 'Black',  mileage: 28000 },
  { id: 'v6', customerId: 'c6', make: 'Hero',   model: 'Splendor Plus',   year: 2022, plate: 'DEMO-0006', color: 'Black',  mileage: 35000 },
];

export const appointments: Appointment[] = [
  { id: 'a1', customerId: 'c1', customerName: 'John Demo',        vehicle: 'Bajaj RE 4-Stroke',    plate: 'DEMO-0001', phone: '070-000-0001', date: '2026-05-27', time: '09:00', service: 'Full Service',            mechanic: 'Demo Mechanic A', status: 'confirmed', notes: 'Synthetic oil requested' },
  { id: 'a2', customerId: 'c2', customerName: 'Jane Demo',        vehicle: 'Honda CB Hornet 160R', plate: 'DEMO-0002', phone: '070-000-0002', date: '2026-05-27', time: '10:30', service: 'Chain & Sprocket Service', mechanic: 'Demo Mechanic D', status: 'confirmed' },
  { id: 'a3', customerId: 'c3', customerName: 'Sample Customer',  vehicle: 'TVS King Deluxe',      plate: 'DEMO-0003', phone: '070-000-0003', date: '2026-05-27', time: '14:00', service: 'Brake Service',           mechanic: 'Demo Mechanic A', status: 'pending'   },
  { id: 'a4', customerId: 'c4', customerName: 'Test User Alpha',  vehicle: 'Yamaha FZ-S V3',       plate: 'DEMO-0004', phone: '070-000-0004', date: '2026-05-28', time: '09:00', service: 'Oil Change',              mechanic: 'Demo Mechanic D', status: 'confirmed' },
  { id: 'a5', customerId: 'c5', customerName: 'Test User Beta',   vehicle: 'Bajaj Pulsar NS160',   plate: 'DEMO-0005', phone: '070-000-0005', date: '2026-05-28', time: '11:00', service: 'Engine Tune-Up',          mechanic: 'Demo Mechanic D', status: 'pending'   },
  { id: 'a6', customerId: 'c6', customerName: 'Demo Customer',    vehicle: 'Hero Splendor Plus',   plate: 'DEMO-0006', phone: '070-000-0006', date: '2026-05-29', time: '10:00', service: 'Tyre Service',            mechanic: 'Demo Mechanic C', status: 'confirmed' },
];

export const jobCards: JobCard[] = [
  {
    id: 'j1', customerId: 'c3', customerName: 'Sample Customer', vehicle: 'TVS King Deluxe', plate: 'DEMO-0003', phone: '070-000-0003',
    mechanic: 'Demo Mechanic A', service: 'Full Engine Service',
    description: 'Three-wheeler making knocking sound, reduced power and poor fuel efficiency. Needs full engine inspection.',
    status: 'in-progress', startDate: '2026-05-26', estimatedCompletion: '2026-05-27', labour: 4500,
    partsUsed: [
      { partId: 'p1', partName: 'Engine Oil 20W-50 (1L)', quantity: 4, unitPrice: 680 },
      { partId: 'p2', partName: 'Oil Filter', quantity: 1, unitPrice: 450 },
      { partId: 'p7', partName: 'NGK Spark Plug CR8E', quantity: 1, unitPrice: 320 },
    ],
    totalCost: 7490,
  },
  {
    id: 'j2', customerId: 'c1', customerName: 'John Demo', vehicle: 'Bajaj RE 4-Stroke', plate: 'DEMO-0001', phone: '070-000-0001',
    mechanic: 'Demo Mechanic B', service: 'Electrical Repair',
    description: 'Headlights not working, meter panel dim, starter motor intermittent.',
    status: 'waiting-parts', startDate: '2026-05-26', estimatedCompletion: '2026-05-28', labour: 2500,
    partsUsed: [
      { partId: 'p11', partName: 'Headlight Bulb 12V 35W', quantity: 2, unitPrice: 280 },
    ],
    totalCost: 3060,
  },
  {
    id: 'j3', customerId: 'c5', customerName: 'Test User Beta', vehicle: 'Bajaj Pulsar NS160', plate: 'DEMO-0005', phone: '070-000-0005',
    mechanic: 'Demo Mechanic D', service: 'Chain & Brake Service',
    description: 'Chain too loose with heavy wear, rear brake shoes worn out, rear tyre pressure low.',
    status: 'completed', startDate: '2026-05-24', estimatedCompletion: '2026-05-25', labour: 3000,
    partsUsed: [
      { partId: 'p5', partName: 'Chain & Sprocket Kit', quantity: 1, unitPrice: 3800 },
      { partId: 'p6', partName: 'Brake Shoe Set (Rear)', quantity: 1, unitPrice: 1200 },
    ],
    totalCost: 8000,
  },
  {
    id: 'j4', customerId: 'c2', customerName: 'Jane Demo', vehicle: 'Honda CB Hornet 160R', plate: 'DEMO-0002', phone: '070-000-0002',
    mechanic: 'Demo Mechanic C', service: 'Body Repair',
    description: 'Minor dent on front fairing, scratched side panel, needs paint touch-up and polishing.',
    status: 'pending', startDate: '2026-05-27', estimatedCompletion: '2026-05-30', labour: 6500,
    partsUsed: [],
    totalCost: 6500,
  },
];

export const parts: Part[] = [
  { id: 'p1',  name: 'Engine Oil 20W-50 (1L)',    sku: 'EO-20W50-1L',  category: 'Lubricants',    stock: 85, minStock: 20, unitPrice: 680,  costPrice: 480,  supplier: 'Demo Lubricants',  lastRestocked: '2026-05-20' },
  { id: 'p2',  name: 'Oil Filter - Bike Universal', sku: 'OF-BIKE-UNI', category: 'Filters',       stock: 32, minStock: 12, unitPrice: 450,  costPrice: 280,  supplier: 'Demo Parts Co.',   lastRestocked: '2026-05-18' },
  { id: 'p3',  name: 'Air Filter - Foam Type',    sku: 'AF-FOAM-001',  category: 'Filters',       stock: 8,  minStock: 15, unitPrice: 580,  costPrice: 380,  supplier: 'Demo Parts Co.',   lastRestocked: '2026-05-10' },
  { id: 'p4',  name: 'Gear Oil SAE 90 (1L)',      sku: 'GO-SAE90-1L',  category: 'Lubricants',    stock: 22, minStock: 10, unitPrice: 520,  costPrice: 350,  supplier: 'Demo Lubricants',  lastRestocked: '2026-05-15' },
  { id: 'p5',  name: 'Chain & Sprocket Kit',      sku: 'CS-KIT-125',   category: 'Chain & Drive', stock: 9,  minStock: 8,  unitPrice: 3800, costPrice: 2800, supplier: 'Demo Drive Parts', lastRestocked: '2026-05-22' },
  { id: 'p6',  name: 'Brake Shoe Set (Drum)',     sku: 'BS-DRUM-01',   category: 'Brakes',        stock: 14, minStock: 10, unitPrice: 1200, costPrice: 820,  supplier: 'Demo Brake Co.',   lastRestocked: '2026-05-22' },
  { id: 'p7',  name: 'NGK Spark Plug CR8E',       sku: 'SP-NGK-CR8E',  category: 'Ignition',      stock: 28, minStock: 10, unitPrice: 320,  costPrice: 210,  supplier: 'Demo Ignition',    lastRestocked: '2026-05-12' },
  { id: 'p8',  name: 'Clutch Plate Set',          sku: 'CP-SET-001',   category: 'Engine',        stock: 4,  minStock: 5,  unitPrice: 4200, costPrice: 2900, supplier: 'Demo Engine Parts',lastRestocked: '2026-04-28' },
  { id: 'p9',  name: 'Brake Disc Pad Set',        sku: 'DP-DISC-01',   category: 'Brakes',        stock: 11, minStock: 8,  unitPrice: 1650, costPrice: 1100, supplier: 'Demo Brake Co.',   lastRestocked: '2026-05-20' },
  { id: 'p10', name: 'Front Tyre Tube 2.75-17',   sku: 'TT-FRT-275',   category: 'Tyres',         stock: 3,  minStock: 8,  unitPrice: 850,  costPrice: 580,  supplier: 'Demo Tyres Ltd.',  lastRestocked: '2026-04-15' },
  { id: 'p11', name: 'Headlight Bulb 12V 35W',    sku: 'HB-12V-35W',   category: 'Electrical',    stock: 18, minStock: 8,  unitPrice: 280,  costPrice: 180,  supplier: 'Demo Electrical',  lastRestocked: '2026-05-05' },
  { id: 'p12', name: 'Battery 12V 5Ah (Bike)',    sku: 'BAT-12V-5AH',  category: 'Electrical',    stock: 6,  minStock: 4,  unitPrice: 3800, costPrice: 2600, supplier: 'Demo Electrical',  lastRestocked: '2026-05-18' },
];

export const invoices: Invoice[] = [
  {
    id: 'inv-001', jobCardId: 'j3', customerName: 'Test User Beta', vehicle: 'Bajaj Pulsar NS160', plate: 'DEMO-0005',
    date: '2026-05-25', dueDate: '2026-05-25',
    items: [
      { description: 'Chain & Sprocket Kit',          quantity: 1, unitPrice: 3800, total: 3800 },
      { description: 'Brake Shoe Set (Rear)',          quantity: 1, unitPrice: 1200, total: 1200 },
      { description: 'Labour - Chain & Brake Service', quantity: 1, unitPrice: 3000, total: 3000 },
    ],
    labour: 3000, subtotal: 8000, tax: 0, total: 8000, paymentStatus: 'paid', paymentMethod: 'Cash',
  },
  {
    id: 'inv-002', jobCardId: 'j1', customerName: 'Sample Customer', vehicle: 'TVS King Deluxe', plate: 'DEMO-0003',
    date: '2026-05-27', dueDate: '2026-05-27',
    items: [
      { description: 'Engine Oil 20W-50 (1L)',       quantity: 4, unitPrice: 680,  total: 2720 },
      { description: 'Oil Filter',                   quantity: 1, unitPrice: 450,  total: 450  },
      { description: 'NGK Spark Plug CR8E',          quantity: 1, unitPrice: 320,  total: 320  },
      { description: 'Labour - Full Engine Service', quantity: 1, unitPrice: 4500, total: 4500 },
    ],
    labour: 4500, subtotal: 7490, tax: 0, total: 7490, paymentStatus: 'pending',
  },
  {
    id: 'inv-003', jobCardId: 'j2', customerName: 'John Demo', vehicle: 'Bajaj RE 4-Stroke', plate: 'DEMO-0001',
    date: '2026-05-26', dueDate: '2026-05-28',
    items: [
      { description: 'Headlight Bulb 12V 35W',    quantity: 2, unitPrice: 280,  total: 560  },
      { description: 'Labour - Electrical Repair', quantity: 1, unitPrice: 2500, total: 2500 },
    ],
    labour: 2500, subtotal: 3060, tax: 0, total: 3060, paymentStatus: 'partial', paymentMethod: 'Bank Transfer',
  },
];

export const revenueData = [
  { month: 'ජන',  revenue: 185000, jobs: 58 },
  { month: 'පෙබ', revenue: 212000, jobs: 66 },
  { month: 'මාර්',revenue: 198000, jobs: 62 },
  { month: 'අප',  revenue: 256000, jobs: 78 },
  { month: 'මැයි',revenue: 298000, jobs: 91 },
];

export const serviceData = [
  { name: 'Full Service',    value: 32, color: '#F59E0B' },
  { name: 'Chain & Drive',   value: 24, color: '#3B82F6' },
  { name: 'Brake Service',   value: 18, color: '#10B981' },
  { name: 'Electrical',      value: 15, color: '#8B5CF6' },
  { name: 'Body Work',       value: 11, color: '#EC4899' },
];
