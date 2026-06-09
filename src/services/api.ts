// ─── Mock API ─────────────────────────────────────────────────────────────────
// All data is stored in module-level arrays. Mutations update these arrays so
// CRUD operations work fully within the browser session (no backend required).
// ──────────────────────────────────────────────────────────────────────────────

import type {
  Appointment, AppointmentStatus,
  JobCard, JobStatus,
  Part,
  Invoice, PaymentStatus,
  Customer,
  Mechanic,
} from '../types';

// ─── Re-exported interface types (used by pages) ──────────────────────────────

export interface DashboardData {
  kpis: { todayAppointments: number; activeJobs: number; lowStockCount: number; revenueMtd: number };
  revenueData:  { month: string; revenue: number; jobs: number }[];
  serviceData:  { name: string; value: number; color: string }[];
  mechanics:    Mechanic[];
  lowStock:     { id: string; name: string; stock: number; minStock: number }[];
  todayAppts:   Appointment[];
}

export interface ServiceItem {
  id: string; name_en: string; name_si: string;
  base_price: number; duration_min_min: number; duration_max_min: number; category_id: number;
}

export interface GarageSettings {
  garage_name: string; garage_name_si: string; tagline: string;
  address: string; phone: string; email: string; website: string;
  tax_rate: string; currency: string; invoice_prefix: string;
  daily_revenue_target: string; hours_start: string; hours_end: string;
  working_days: string; total_bays: string; low_stock_threshold: string;
  whatsapp_enabled: string; sms_enabled: string;
}

export interface ReportSummary {
  totalCustomers: number; totalJobs: number; totalRevenue: number;
  totalPaidInvoices: number; avgInvoiceValue: number;
  revenueThisMonth: number; revenueLastMonth: number; momChange: number | null;
  todayAppointments: number; completedToday: number;
}
export interface RevenueRow  { month: string; monthKey: string; revenue: number; invoiceCount: number; jobCount: number; }
export interface ServiceReport { name: string; nameSi: string; count: number; revenue: number; }
export interface MechanicReport { id: string; name: string; specializations: string[]; totalJobs: number; completedJobs: number; activeJobs: number; revenueGenerated: number; }
export interface PartReport { name: string; category: string; unitPrice: number; costPrice: number; totalUsed: number; revenue: number; }
export interface ActivityItem { id: number; type: string; label: string; color: string; ts: string; }

// ─── Date helpers ─────────────────────────────────────────────────────────────

function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}
function hoursAgo(h: number): string {
  return new Date(Date.now() - h * 3600000).toISOString();
}

// ─── Fake delay ───────────────────────────────────────────────────────────────
const wait = (ms = 80) => new Promise<void>(r => setTimeout(r, ms));
let _uid = 200;
const uid = () => `demo-${++_uid}`;

// ─── In-Memory Data Store ─────────────────────────────────────────────────────

const _mechanics: Mechanic[] = [
  { id: 'm1', name: 'Demo Mechanic A', specialty: 'Three-Wheeler Engine',  activeJobs: 3, avatar: 'DA' },
  { id: 'm2', name: 'Demo Mechanic B', specialty: 'Electrical & Wiring',   activeJobs: 2, avatar: 'DB' },
  { id: 'm3', name: 'Demo Mechanic C', specialty: 'Body & Paint Work',      activeJobs: 1, avatar: 'DC' },
  { id: 'm4', name: 'Demo Mechanic D', specialty: 'Tyre & Brake Specialist',activeJobs: 2, avatar: 'DD' },
];

let _customers: Customer[] = [
  { id:'c1',  name:'John Demo',      phone:'+94 70 000 0001', email:'john.demo@example.com',    address:'Demo Area 1, Colombo',     totalJobs:8,  totalSpent:185000, lastVisit: daysFromNow(-2)  },
  { id:'c2',  name:'Jane Sample',    phone:'+94 70 000 0002', email:'jane.sample@example.com',  address:'Demo Area 2, Galle',       totalJobs:5,  totalSpent:92500,  lastVisit: daysFromNow(-5)  },
  { id:'c3',  name:'Bob Test',       phone:'+94 70 000 0003', email:'bob.test@example.com',     address:'Demo Area 3, Negombo',     totalJobs:12, totalSpent:238000, lastVisit: daysFromNow(0)   },
  { id:'c4',  name:'Alice Mock',     phone:'+94 70 000 0004', email:'alice.mock@example.com',   address:'Demo Area 4, Kurunegala',  totalJobs:3,  totalSpent:71000,  lastVisit: daysFromNow(-1)  },
  { id:'c5',  name:'Charlie Demo',   phone:'+94 70 000 0005', email:'charlie.demo@example.com', address:'Demo Area 5, Piliyandala', totalJobs:6,  totalSpent:58000,  lastVisit: daysFromNow(-4)  },
  { id:'c6',  name:'Diana Test',     phone:'+94 70 000 0006', email:'diana.test@example.com',   address:'Demo Area 6, Ratnapura',   totalJobs:2,  totalSpent:49500,  lastVisit: daysFromNow(1)   },
  { id:'c7',  name:'Eric Sample',    phone:'+94 70 000 0007', email:'eric.sample@example.com',  address:'Demo Area 7, Kandy',       totalJobs:4,  totalSpent:35000,  lastVisit: daysFromNow(-3)  },
  { id:'c8',  name:'Fiona Mock',     phone:'+94 70 000 0008', email:'fiona.mock@example.com',   address:'Demo Area 8, Matara',      totalJobs:7,  totalSpent:122000, lastVisit: daysFromNow(0)   },
  { id:'c9',  name:'George Demo',    phone:'+94 70 000 0009',                                    address:'Demo Area 9, Badulla',     totalJobs:1,  totalSpent:9500,   lastVisit: daysFromNow(2)   },
  { id:'c10', name:'Hana Test',      phone:'+94 70 000 0010', email:'hana.test@example.com',    address:'Demo Area 10, Anuradhapura',totalJobs:9, totalSpent:195000, lastVisit: daysFromNow(2)   },
  { id:'c11', name:'Ivan Demo',      phone:'+94 70 000 0011',                                    address:'Demo Area 11, Hambantota', totalJobs:3,  totalSpent:28000,  lastVisit: daysFromNow(-7)  },
  { id:'c12', name:'Karen Mock',     phone:'+94 70 000 0012', email:'karen.mock@example.com',   address:'Demo Area 12, Jaffna',     totalJobs:5,  totalSpent:47000,  lastVisit: daysFromNow(-1)  },
];

let _appointments: Appointment[] = [
  // ── Today ──────────────────────────────────────────────────────────────────
  { id:'a1',  customerId:'c1',  customerName:'John Demo',     vehicle:'Bajaj RE 4-Stroke',    plate:'DEMO-0001', phone:'+94 70 000 0001', date: daysFromNow(0), time:'09:00', service:'Full Service',             mechanic:'Demo Mechanic A', status:'confirmed' },
  { id:'a2',  customerId:'c2',  customerName:'Jane Sample',   vehicle:'Honda CB Hornet 160R', plate:'DEMO-0002', phone:'+94 70 000 0002', date: daysFromNow(0), time:'10:30', service:'Chain & Sprocket Service',  mechanic:'Demo Mechanic D', status:'confirmed' },
  { id:'a3',  customerId:'c3',  customerName:'Bob Test',      vehicle:'TVS King Deluxe',      plate:'DEMO-0003', phone:'+94 70 000 0003', date: daysFromNow(0), time:'14:00', service:'Brake Service',             mechanic:'Demo Mechanic A', status:'pending'   },
  { id:'a4',  customerId:'c4',  customerName:'Alice Mock',    vehicle:'Yamaha FZ-S V3',       plate:'DEMO-0004', phone:'+94 70 000 0004', date: daysFromNow(0), time:'09:00', service:'Oil Change',                mechanic:'Demo Mechanic D', status:'confirmed' },
  { id:'a5',  customerId:'c5',  customerName:'Charlie Demo',  vehicle:'Bajaj Pulsar NS160',   plate:'DEMO-0005', phone:'+94 70 000 0005', date: daysFromNow(0), time:'11:00', service:'Engine Tune-Up',            mechanic:'Demo Mechanic D', status:'pending',  notes:'Customer says engine misfires at idle' },
  // ── Tomorrow ───────────────────────────────────────────────────────────────
  { id:'a6',  customerId:'c6',  customerName:'Diana Test',    vehicle:'Hero Splendor Plus',   plate:'DEMO-0006', phone:'+94 70 000 0006', date: daysFromNow(1), time:'10:00', service:'Tyre Service',              mechanic:'Demo Mechanic C', status:'confirmed' },
  { id:'a7',  customerId:'c7',  customerName:'Eric Sample',   vehicle:'Suzuki Gixxer 150',    plate:'DEMO-0007', phone:'+94 70 000 0007', date: daysFromNow(1), time:'11:30', service:'Electrical Repair',         mechanic:'Demo Mechanic B', status:'pending'   },
  { id:'a8',  customerId:'c8',  customerName:'Fiona Mock',    vehicle:'Bajaj RE 4-Stroke',    plate:'DEMO-0008', phone:'+94 70 000 0008', date: daysFromNow(1), time:'14:00', service:'Full Service',              mechanic:'Demo Mechanic A', status:'confirmed' },
  // ── Day after ──────────────────────────────────────────────────────────────
  { id:'a9',  customerId:'c9',  customerName:'George Demo',   vehicle:'Honda CB Shine 125',   plate:'DEMO-0009', phone:'+94 70 000 0009', date: daysFromNow(2), time:'09:30', service:'Oil Change',                mechanic:'Demo Mechanic D', status:'confirmed' },
  { id:'a10', customerId:'c10', customerName:'Hana Test',     vehicle:'TVS King Deluxe',      plate:'DEMO-0010', phone:'+94 70 000 0010', date: daysFromNow(2), time:'13:00', service:'Engine Tune-Up',            mechanic:'Demo Mechanic A', status:'pending'   },
  // ── Completed (recent past) ────────────────────────────────────────────────
  { id:'a11', customerId:'c11', customerName:'Ivan Demo',     vehicle:'Yamaha FZ-S V3',       plate:'DEMO-0011', phone:'+94 70 000 0011', date: daysFromNow(-3), time:'09:00', service:'Full Service',    mechanic:'Demo Mechanic A', status:'completed' },
  { id:'a12', customerId:'c12', customerName:'Karen Mock',    vehicle:'Bajaj RE 4-Stroke',    plate:'DEMO-0012', phone:'+94 70 000 0012', date: daysFromNow(-4), time:'10:00', service:'Brake Service',   mechanic:'Demo Mechanic D', status:'completed' },
  { id:'a13', customerId:'c1',  customerName:'John Demo',     vehicle:'Bajaj RE 4-Stroke',    plate:'DEMO-0001', phone:'+94 70 000 0001', date: daysFromNow(-6), time:'11:00', service:'Oil Change',      mechanic:'Demo Mechanic B', status:'completed' },
  { id:'a14', customerId:'c2',  customerName:'Jane Sample',   vehicle:'Honda CB Hornet 160R', plate:'DEMO-0002', phone:'+94 70 000 0002', date: daysFromNow(-9), time:'14:00', service:'Electrical Repair',mechanic:'Demo Mechanic B', status:'cancelled' },
];

let _jobCards: JobCard[] = [
  {
    id:'j1', customerId:'c3', customerName:'Bob Test', vehicle:'TVS King Deluxe', plate:'DEMO-0003', phone:'+94 70 000 0003',
    mechanic:'Demo Mechanic A', service:'Full Engine Service', description:'Three-wheeler knocking sound, poor power. Needs full engine inspection and overhaul.',
    status:'in-progress', startDate: daysFromNow(-1), estimatedCompletion: daysFromNow(1), labour:8500,
    partsUsed:[
      { partId:'p1', partName:'Engine Oil 20W-50 (1L)', quantity:4, unitPrice:680 },
      { partId:'p2', partName:'Oil Filter - Bike Universal', quantity:1, unitPrice:450 },
      { partId:'p7', partName:'NGK Spark Plug CR8E', quantity:1, unitPrice:320 },
    ], totalCost:12490,
  },
  {
    id:'j2', customerId:'c1', customerName:'John Demo', vehicle:'Bajaj RE 4-Stroke', plate:'DEMO-0001', phone:'+94 70 000 0001',
    mechanic:'Demo Mechanic B', service:'Electrical Repair', description:'Headlights not working, dim instrument panel, starter intermittent.',
    status:'waiting-parts', startDate: daysFromNow(-1), estimatedCompletion: daysFromNow(2), labour:3500,
    partsUsed:[
      { partId:'p11', partName:'Headlight Bulb 12V 35W', quantity:2, unitPrice:280 },
    ], totalCost:4060,
  },
  {
    id:'j3', customerId:'c5', customerName:'Charlie Demo', vehicle:'Bajaj Pulsar NS160', plate:'DEMO-0005', phone:'+94 70 000 0005',
    mechanic:'Demo Mechanic D', service:'Chain & Brake Service', description:'Chain loose with heavy wear, rear brake shoes worn, tyre pressure low.',
    status:'completed', startDate: daysFromNow(-5), estimatedCompletion: daysFromNow(-4), labour:3000,
    partsUsed:[
      { partId:'p5', partName:'Chain & Sprocket Kit', quantity:1, unitPrice:3800 },
      { partId:'p6', partName:'Brake Shoe Set (Drum)', quantity:1, unitPrice:1200 },
    ], totalCost:8000,
  },
  {
    id:'j4', customerId:'c2', customerName:'Jane Sample', vehicle:'Honda CB Hornet 160R', plate:'DEMO-0002', phone:'+94 70 000 0002',
    mechanic:'Demo Mechanic C', service:'Body Repair', description:'Minor dent on front fairing, scratched side panel. Paint touch-up and polishing needed.',
    status:'pending', startDate: daysFromNow(0), estimatedCompletion: daysFromNow(4), labour:6500,
    partsUsed:[], totalCost:6500,
  },
  {
    id:'j5', customerId:'c4', customerName:'Alice Mock', vehicle:'Yamaha FZ-S V3', plate:'DEMO-0004', phone:'+94 70 000 0004',
    mechanic:'Demo Mechanic D', service:'Tyre & Brake Service', description:'Front and rear tyre replacement, brake fluid flush.',
    status:'in-progress', startDate: daysFromNow(0), estimatedCompletion: daysFromNow(0), labour:2500,
    partsUsed:[
      { partId:'p9', partName:'Brake Disc Pad Set', quantity:1, unitPrice:1650 },
      { partId:'p10', partName:'Front Tyre Tube 2.75-17', quantity:1, unitPrice:850 },
    ], totalCost:5000,
  },
  {
    id:'j6', customerId:'c6', customerName:'Diana Test', vehicle:'Hero Splendor Plus', plate:'DEMO-0006', phone:'+94 70 000 0006',
    mechanic:'Demo Mechanic A', service:'Engine Overhaul', description:'Engine oil burning, compression low, needs full rebuild.',
    status:'in-progress', startDate: daysFromNow(-2), estimatedCompletion: daysFromNow(3), labour:12000,
    partsUsed:[
      { partId:'p8', partName:'Clutch Plate Set', quantity:1, unitPrice:4200 },
      { partId:'p1', partName:'Engine Oil 20W-50 (1L)', quantity:2, unitPrice:680 },
    ], totalCost:17560,
  },
  {
    id:'j7', customerId:'c7', customerName:'Eric Sample', vehicle:'Suzuki Gixxer 150', plate:'DEMO-0007', phone:'+94 70 000 0007',
    mechanic:'Demo Mechanic B', service:'Battery Replacement', description:'Battery dead, charging circuit tested OK.',
    status:'completed', startDate: daysFromNow(-6), estimatedCompletion: daysFromNow(-6), labour:800,
    partsUsed:[
      { partId:'p12', partName:'Battery 12V 5Ah (Bike)', quantity:1, unitPrice:3800 },
    ], totalCost:4600,
  },
  {
    id:'j8', customerId:'c8', customerName:'Fiona Mock', vehicle:'Bajaj RE 4-Stroke', plate:'DEMO-0008', phone:'+94 70 000 0008',
    mechanic:'Demo Mechanic A', service:'Full Service', description:'Routine full service — oil, filters, plugs, chain lube, brake check.',
    status:'completed', startDate: daysFromNow(-14), estimatedCompletion: daysFromNow(-14), labour:3500,
    partsUsed:[
      { partId:'p1', partName:'Engine Oil 20W-50 (1L)', quantity:4, unitPrice:680 },
      { partId:'p2', partName:'Oil Filter - Bike Universal', quantity:1, unitPrice:450 },
      { partId:'p7', partName:'NGK Spark Plug CR8E', quantity:1, unitPrice:320 },
    ], totalCost:7490,
  },
  {
    id:'j9', customerId:'c9', customerName:'George Demo', vehicle:'Honda CB Shine 125', plate:'DEMO-0009', phone:'+94 70 000 0009',
    mechanic:'Demo Mechanic D', service:'Oil Change', description:'Routine oil and filter change.',
    status:'completed', startDate: daysFromNow(-8), estimatedCompletion: daysFromNow(-8), labour:500,
    partsUsed:[
      { partId:'p1', partName:'Engine Oil 20W-50 (1L)', quantity:2, unitPrice:680 },
      { partId:'p4', partName:'Gear Oil SAE 90 (1L)', quantity:1, unitPrice:520 },
    ], totalCost:2380,
  },
  {
    id:'j10', customerId:'c12', customerName:'Karen Mock', vehicle:'Bajaj RE 4-Stroke', plate:'DEMO-0012', phone:'+94 70 000 0012',
    mechanic:'Demo Mechanic A', service:'Brake Service', description:'Front brake pads worn, brake fluid low.',
    status:'waiting-parts', startDate: daysFromNow(-1), estimatedCompletion: daysFromNow(2), labour:2000,
    partsUsed:[
      { partId:'p6', partName:'Brake Shoe Set (Drum)', quantity:1, unitPrice:1200 },
    ], totalCost:3200,
  },
];

let _parts: Part[] = [
  { id:'p1',  name:'Engine Oil 20W-50 (1L)',     sku:'EO-20W50-1L',  category:'Lubricants',    stock:85, minStock:20, unitPrice:680,  costPrice:480,  supplier:'Demo Lubricants',    lastRestocked: daysFromNow(-20) },
  { id:'p2',  name:'Oil Filter - Bike Universal', sku:'OF-BIKE-UNI',  category:'Filters',       stock:32, minStock:12, unitPrice:450,  costPrice:280,  supplier:'Demo Parts Co.',     lastRestocked: daysFromNow(-18) },
  { id:'p3',  name:'Air Filter - Foam Type',      sku:'AF-FOAM-001',  category:'Filters',       stock:7,  minStock:15, unitPrice:580,  costPrice:380,  supplier:'Demo Parts Co.',     lastRestocked: daysFromNow(-30) },
  { id:'p4',  name:'Gear Oil SAE 90 (1L)',        sku:'GO-SAE90-1L',  category:'Lubricants',    stock:22, minStock:10, unitPrice:520,  costPrice:350,  supplier:'Demo Lubricants',    lastRestocked: daysFromNow(-15) },
  { id:'p5',  name:'Chain & Sprocket Kit',        sku:'CS-KIT-125',   category:'Chain & Drive', stock:9,  minStock:8,  unitPrice:3800, costPrice:2800, supplier:'Demo Drive Parts',   lastRestocked: daysFromNow(-8)  },
  { id:'p6',  name:'Brake Shoe Set (Drum)',        sku:'BS-DRUM-01',   category:'Brakes',        stock:14, minStock:10, unitPrice:1200, costPrice:820,  supplier:'Demo Brake Co.',     lastRestocked: daysFromNow(-8)  },
  { id:'p7',  name:'NGK Spark Plug CR8E',          sku:'SP-NGK-CR8E',  category:'Ignition',      stock:28, minStock:10, unitPrice:320,  costPrice:210,  supplier:'Demo Ignition',      lastRestocked: daysFromNow(-28) },
  { id:'p8',  name:'Clutch Plate Set',             sku:'CP-SET-001',   category:'Engine',        stock:4,  minStock:5,  unitPrice:4200, costPrice:2900, supplier:'Demo Engine Parts',  lastRestocked: daysFromNow(-42) },
  { id:'p9',  name:'Brake Disc Pad Set',           sku:'DP-DISC-01',   category:'Brakes',        stock:11, minStock:8,  unitPrice:1650, costPrice:1100, supplier:'Demo Brake Co.',     lastRestocked: daysFromNow(-20) },
  { id:'p10', name:'Front Tyre Tube 2.75-17',      sku:'TT-FRT-275',   category:'Tyres',         stock:3,  minStock:8,  unitPrice:850,  costPrice:580,  supplier:'Demo Tyres Ltd.',    lastRestocked: daysFromNow(-55) },
  { id:'p11', name:'Headlight Bulb 12V 35W',       sku:'HB-12V-35W',   category:'Electrical',    stock:18, minStock:8,  unitPrice:280,  costPrice:180,  supplier:'Demo Electrical',    lastRestocked: daysFromNow(-35) },
  { id:'p12', name:'Battery 12V 5Ah (Bike)',        sku:'BAT-12V-5AH',  category:'Electrical',    stock:6,  minStock:4,  unitPrice:3800, costPrice:2600, supplier:'Demo Electrical',    lastRestocked: daysFromNow(-18) },
  { id:'p13', name:'Brake Fluid DOT3 (250ml)',      sku:'BF-DOT3-250',  category:'Brakes',        stock:12, minStock:6,  unitPrice:380,  costPrice:240,  supplier:'Demo Brake Co.',     lastRestocked: daysFromNow(-12) },
  { id:'p14', name:'Coolant Concentrate 1L',        sku:'CL-CON-001',   category:'Lubricants',    stock:20, minStock:8,  unitPrice:520,  costPrice:340,  supplier:'Demo Lubricants',    lastRestocked: daysFromNow(-10) },
  { id:'p15', name:'Drive Belt (3-Wheeler)',         sku:'DB-3W-001',    category:'Engine',        stock:7,  minStock:5,  unitPrice:2800, costPrice:1900, supplier:'Demo Engine Parts',  lastRestocked: daysFromNow(-22) },
  { id:'p16', name:'Tyre Tube 3.00-17',             sku:'TT-300-17',    category:'Tyres',         stock:4,  minStock:6,  unitPrice:950,  costPrice:650,  supplier:'Demo Tyres Ltd.',    lastRestocked: daysFromNow(-40) },
];

let _invoices: Invoice[] = [
  { id:'inv-001', jobCardId:'j1', customerName:'Bob Test',     vehicle:'TVS King Deluxe',       plate:'DEMO-0003', date: daysFromNow(-1), dueDate: daysFromNow(-1),
    items:[
      { description:'Engine Oil 20W-50 (1L)',      quantity:4, unitPrice:680,  total:2720 },
      { description:'Oil Filter',                  quantity:1, unitPrice:450,  total:450  },
      { description:'NGK Spark Plug CR8E',          quantity:1, unitPrice:320,  total:320  },
      { description:'Labour - Full Engine Service', quantity:1, unitPrice:8500, total:8500 },
    ], labour:8500, subtotal:12490, tax:0, total:48500, paymentStatus:'paid', paymentMethod:'Cash' },

  { id:'inv-002', jobCardId:'j6', customerName:'Diana Test',   vehicle:'Hero Splendor Plus',    plate:'DEMO-0006', date: daysFromNow(-2), dueDate: daysFromNow(-2),
    items:[
      { description:'Clutch Plate Set',              quantity:1, unitPrice:4200,  total:4200  },
      { description:'Engine Oil 20W-50 (1L)',        quantity:2, unitPrice:680,   total:1360  },
      { description:'Labour - Engine Overhaul',      quantity:1, unitPrice:12000, total:12000 },
    ], labour:12000, subtotal:17560, tax:0, total:43000, paymentStatus:'paid', paymentMethod:'Card' },

  { id:'inv-003', jobCardId:'j5', customerName:'Alice Mock',   vehicle:'Yamaha FZ-S V3',        plate:'DEMO-0004', date: daysFromNow(-3), dueDate: daysFromNow(-3),
    items:[
      { description:'Brake Disc Pad Set',             quantity:1, unitPrice:1650, total:1650 },
      { description:'Front Tyre Tube 2.75-17',        quantity:1, unitPrice:850,  total:850  },
      { description:'Labour - Tyre & Brake Service',  quantity:1, unitPrice:2500, total:2500 },
    ], labour:2500, subtotal:5000, tax:0, total:18500, paymentStatus:'paid', paymentMethod:'Cash' },

  { id:'inv-004', jobCardId:'j3', customerName:'Charlie Demo', vehicle:'Bajaj Pulsar NS160',    plate:'DEMO-0005', date: daysFromNow(-4), dueDate: daysFromNow(-4),
    items:[
      { description:'Chain & Sprocket Kit',            quantity:1, unitPrice:3800, total:3800 },
      { description:'Brake Shoe Set (Rear)',            quantity:1, unitPrice:1200, total:1200 },
      { description:'Labour - Chain & Brake Service',  quantity:1, unitPrice:3000, total:3000 },
    ], labour:3000, subtotal:8000, tax:0, total:27000, paymentStatus:'partial', paymentMethod:'Bank Transfer' },

  { id:'inv-005', jobCardId:'j9', customerName:'George Demo',  vehicle:'Honda CB Shine 125',    plate:'DEMO-0009', date: daysFromNow(-5), dueDate: daysFromNow(-5),
    items:[
      { description:'Engine Oil 20W-50 (1L)',      quantity:2, unitPrice:680, total:1360 },
      { description:'Gear Oil SAE 90 (1L)',         quantity:1, unitPrice:520, total:520  },
      { description:'Labour - Oil Change',          quantity:1, unitPrice:500, total:500  },
    ], labour:500, subtotal:2380, tax:0, total:22500, paymentStatus:'paid', paymentMethod:'Cash' },

  { id:'inv-006', jobCardId:'j8', customerName:'Fiona Mock',   vehicle:'Bajaj RE 4-Stroke',     plate:'DEMO-0008', date: daysFromNow(-14), dueDate: daysFromNow(-14),
    items:[
      { description:'Engine Oil 20W-50 (1L)',        quantity:4, unitPrice:680,  total:2720 },
      { description:'Oil Filter - Bike Universal',   quantity:1, unitPrice:450,  total:450  },
      { description:'NGK Spark Plug CR8E',            quantity:1, unitPrice:320,  total:320  },
      { description:'Labour - Full Service',          quantity:1, unitPrice:3500, total:3500 },
    ], labour:3500, subtotal:6990, tax:0, total:14500, paymentStatus:'paid', paymentMethod:'Cash' },

  { id:'inv-007', jobCardId:'j7', customerName:'Eric Sample',  vehicle:'Suzuki Gixxer 150',     plate:'DEMO-0007', date: daysFromNow(-6), dueDate: daysFromNow(-6),
    items:[
      { description:'Battery 12V 5Ah (Bike)',     quantity:1, unitPrice:3800, total:3800 },
      { description:'Labour - Battery Replace',   quantity:1, unitPrice:800,  total:800  },
    ], labour:800, subtotal:4600, tax:0, total:8500, paymentStatus:'paid', paymentMethod:'Cash' },

  { id:'inv-008', jobCardId:'j2', customerName:'John Demo',    vehicle:'Bajaj RE 4-Stroke',     plate:'DEMO-0001', date: daysFromNow(-1), dueDate: daysFromNow(1),
    items:[
      { description:'Headlight Bulb 12V 35W',      quantity:2, unitPrice:280,  total:560  },
      { description:'Labour - Electrical Repair',  quantity:1, unitPrice:3500, total:3500 },
    ], labour:3500, subtotal:4060, tax:0, total:24000, paymentStatus:'pending' },

  { id:'inv-009', jobCardId:'j4', customerName:'Jane Sample',  vehicle:'Honda CB Hornet 160R',  plate:'DEMO-0002', date: daysFromNow(0),  dueDate: daysFromNow(3),
    items:[
      { description:'Labour - Body Repair & Paint', quantity:1, unitPrice:6500, total:6500 },
    ], labour:6500, subtotal:6500, tax:0, total:3200, paymentStatus:'pending' },

  { id:'inv-010', jobCardId:'j10',customerName:'Karen Mock',   vehicle:'Bajaj RE 4-Stroke',     plate:'DEMO-0012', date: daysFromNow(-1), dueDate: daysFromNow(2),
    items:[
      { description:'Brake Shoe Set (Drum)',        quantity:1, unitPrice:1200, total:1200 },
      { description:'Labour - Brake Service',       quantity:1, unitPrice:2000, total:2000 },
    ], labour:2000, subtotal:3200, tax:0, total:17500, paymentStatus:'paid', paymentMethod:'Online' },

  { id:'inv-011', jobCardId:'j3', customerName:'Alice Mock',   vehicle:'Yamaha FZ-S V3',        plate:'DEMO-0004', date: daysFromNow(-3), dueDate: daysFromNow(-3),
    items:[
      { description:'Additional Labour - Diagnostic',  quantity:1, unitPrice:2500, total:2500 },
      { description:'Spare Parts - Misc',              quantity:1, unitPrice:3000, total:3000 },
    ], labour:2500, subtotal:5500, tax:0, total:38000, paymentStatus:'partial', paymentMethod:'Cash' },

  { id:'inv-012', jobCardId:'j8', customerName:'Fiona Mock',   vehicle:'Bajaj RE 4-Stroke',     plate:'DEMO-0008', date: daysFromNow(-2), dueDate: daysFromNow(-2),
    items:[
      { description:'Labour - Chain & Service',        quantity:1, unitPrice:4500, total:4500 },
      { description:'Chain & Sprocket Kit',            quantity:1, unitPrice:3800, total:3800 },
    ], labour:4500, subtotal:8300, tax:0, total:12000, paymentStatus:'paid', paymentMethod:'Cash' },

  { id:'inv-013', jobCardId:'j5', customerName:'Alice Mock',   vehicle:'Yamaha FZ-S V3',        plate:'DEMO-0004', date: daysFromNow(-5), dueDate: daysFromNow(-5),
    items:[
      { description:'Spare Parts & Consumables',      quantity:1, unitPrice:15000, total:15000 },
    ], labour:0, subtotal:15000, tax:0, total:15000, paymentStatus:'paid', paymentMethod:'Card' },

  { id:'inv-014', jobCardId:'j9', customerName:'Bob Test',     vehicle:'TVS King Deluxe',       plate:'DEMO-0003', date: daysFromNow(0), dueDate: daysFromNow(0),
    items:[
      { description:'Gear Oil SAE 90 (1L)',            quantity:1, unitPrice:520, total:520 },
      { description:'Brake Fluid DOT3',                quantity:1, unitPrice:380, total:380 },
      { description:'Labour - Minor Service',          quantity:1, unitPrice:800, total:800 },
    ], labour:800, subtotal:1700, tax:0, total:5800, paymentStatus:'paid', paymentMethod:'Cash' },

  { id:'inv-015', jobCardId:'j3', customerName:'Charlie Demo', vehicle:'Bajaj Pulsar NS160',    plate:'DEMO-0005', date: daysFromNow(-21), dueDate: daysFromNow(-21),
    items:[
      { description:'Full Service Labour',             quantity:1, unitPrice:3500, total:3500 },
      { description:'Parts & Consumables',             quantity:1, unitPrice:6000, total:6000 },
    ], labour:3500, subtotal:9500, tax:0, total:9500, paymentStatus:'paid', paymentMethod:'Cash' },
];

const _services: ServiceItem[] = [
  { id:'svc-01', name_en:'Engine Tune-Up',          name_si:'ඉන්ජිම් Tune-Up',        base_price:2500,  duration_min_min:60,  duration_max_min:120, category_id:1 },
  { id:'svc-02', name_en:'Engine Overhaul',          name_si:'ඉන්ජිම් Overhaul',       base_price:15000, duration_min_min:300, duration_max_min:480, category_id:1 },
  { id:'svc-03', name_en:'Oil & Filter Change',      name_si:'Oil & Filter Change',     base_price:800,   duration_min_min:30,  duration_max_min:45,  category_id:1 },
  { id:'svc-04', name_en:'Timing Chain/Belt',        name_si:'Timing Chain/Belt',       base_price:5000,  duration_min_min:120, duration_max_min:180, category_id:1 },
  { id:'svc-05', name_en:'Valve Adjustment',         name_si:'Valve Adjustment',        base_price:1500,  duration_min_min:60,  duration_max_min:90,  category_id:1 },
  { id:'svc-06', name_en:'Brake Pad Replacement',    name_si:'Brake Pad Change',        base_price:2000,  duration_min_min:60,  duration_max_min:90,  category_id:2 },
  { id:'svc-07', name_en:'Brake Drum Service',       name_si:'Brake Drum Service',      base_price:3000,  duration_min_min:90,  duration_max_min:120, category_id:2 },
  { id:'svc-08', name_en:'Full Brake Overhaul',      name_si:'Brake සම්පූර්ණ',         base_price:6000,  duration_min_min:180, duration_max_min:240, category_id:2 },
  { id:'svc-09', name_en:'Tyre Replacement (1)',     name_si:'Tyre Change (1)',         base_price:1200,  duration_min_min:30,  duration_max_min:45,  category_id:3 },
  { id:'svc-10', name_en:'Tyre Replacement (4)',     name_si:'Tyre Change (4)',         base_price:4500,  duration_min_min:90,  duration_max_min:120, category_id:3 },
  { id:'svc-11', name_en:'Wheel Alignment',          name_si:'Wheel Alignment',         base_price:1500,  duration_min_min:45,  duration_max_min:60,  category_id:3 },
  { id:'svc-12', name_en:'Puncture Repair',          name_si:'Puncture Repair',         base_price:300,   duration_min_min:20,  duration_max_min:30,  category_id:3 },
  { id:'svc-13', name_en:'Battery Check/Replace',    name_si:'Battery Check/Replace',   base_price:2000,  duration_min_min:30,  duration_max_min:60,  category_id:4 },
  { id:'svc-14', name_en:'Wiring Repair',            name_si:'Wiring Repair',           base_price:3500,  duration_min_min:120, duration_max_min:300, category_id:4 },
  { id:'svc-15', name_en:'Lighting Service',         name_si:'Lighting Service',        base_price:1000,  duration_min_min:30,  duration_max_min:90,  category_id:4 },
  { id:'svc-16', name_en:'Full Service (3-wheel)',   name_si:'සම්පූර්ණ සේවාව (3W)',   base_price:4500,  duration_min_min:180, duration_max_min:240, category_id:5 },
  { id:'svc-17', name_en:'Full Service (Motorcycle)',name_si:'සම්පූර්ණ සේවාව (Bike)',  base_price:3000,  duration_min_min:120, duration_max_min:180, category_id:5 },
  { id:'svc-18', name_en:'Dent Removal',             name_si:'Dent Removal',            base_price:5000,  duration_min_min:120, duration_max_min:360, category_id:6 },
  { id:'svc-19', name_en:'Shock Absorber Replace',   name_si:'Shock Absorber Replace',  base_price:3500,  duration_min_min:90,  duration_max_min:120, category_id:7 },
];

let _settings: GarageSettings = {
  garage_name: 'Demo Motors', garage_name_si: 'ඩෙමෝ මෝටර්ස්',
  tagline: 'Three-Wheeler & Motorcycle Service',
  address: '123 Demo Street, Colombo, Sri Lanka', phone: '+94 70 000 0000',
  email: 'demo@example.com', website: 'www.demomotors.example.com',
  tax_rate: '0', currency: 'Rs.', invoice_prefix: 'INV',
  daily_revenue_target: '150000', hours_start: '08:00', hours_end: '18:00',
  working_days: '1,2,3,4,5,6', total_bays: '8', low_stock_threshold: '5',
  whatsapp_enabled: 'false', sms_enabled: 'false',
};

// ─── Dashboard ────────────────────────────────────────────────────────────────

export const dashboard = {
  get: async (): Promise<DashboardData> => {
    await wait();
    const today = daysFromNow(0);
    const todayAppts = _appointments.filter(a => a.date === today);
    const activeJobs  = _jobCards.filter(j => ['pending','in-progress','waiting-parts'].includes(j.status)).length;
    const lowStockItems = _parts.filter(p => p.stock <= p.minStock);

    return {
      kpis: { todayAppointments: todayAppts.length, activeJobs, lowStockCount: lowStockItems.length, revenueMtd: 298000 },
      revenueData: [
        { month:'Jan', revenue:185000, jobs:58 },
        { month:'Feb', revenue:212000, jobs:66 },
        { month:'Mar', revenue:198000, jobs:62 },
        { month:'Apr', revenue:256000, jobs:78 },
        { month:'May', revenue:284000, jobs:88 },
        { month:'Jun', revenue:298000, jobs:91 },
      ],
      serviceData: [
        { name:'Full Service',   value:32, color:'#F59E0B' },
        { name:'Engine Repair',  value:26, color:'#8B5CF6' },
        { name:'Chain & Drive',  value:18, color:'#3B82F6' },
        { name:'Brake Service',  value:14, color:'#10B981' },
        { name:'Electrical',     value:10, color:'#EF4444' },
      ],
      mechanics: _mechanics,
      lowStock: lowStockItems.map(p => ({ id: p.id, name: p.name, stock: p.stock, minStock: p.minStock })),
      todayAppts,
    };
  },
};

// ─── Appointments ─────────────────────────────────────────────────────────────

export const appointments = {
  list: async (params?: { date?: string; status?: string }): Promise<Appointment[]> => {
    await wait();
    let result = [..._appointments];
    if (params?.date)   result = result.filter(a => a.date === params.date);
    if (params?.status) result = result.filter(a => a.status === params.status);
    return result.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  },
  create: async (data: { customerId: string; vehicleId?: string; serviceId?: string; scheduledAt?: string; notes?: string; customerName?: string; phone?: string; vehicle?: string; plate?: string; service?: string; mechanic?: string; date?: string; time?: string }): Promise<Appointment> => {
    await wait();
    const svc = _services.find(s => s.id === data.serviceId);
    const cust = _customers.find(c => c.id === data.customerId);
    const dt = data.scheduledAt ? data.scheduledAt.split('T')[0] : (data.date ?? daysFromNow(1));
    const tm = data.scheduledAt ? data.scheduledAt.split('T')[1]?.slice(0,5) : (data.time ?? '09:00');
    const appt: Appointment = {
      id: uid(), customerId: data.customerId,
      customerName: data.customerName ?? cust?.name ?? 'New Customer',
      vehicle: data.vehicle ?? '',
      plate: data.plate ?? '',
      phone: data.phone ?? cust?.phone ?? '',
      date: dt, time: tm ?? '09:00',
      service: data.service ?? svc?.name_en ?? 'General Service',
      mechanic: data.mechanic ?? _mechanics[0]?.name ?? '',
      status: 'pending',
      notes: data.notes,
    };
    _appointments.unshift(appt);
    return appt;
  },
  update: async (id: string, data: { scheduledAt?: string; mechanicId?: string; notes?: string; serviceId?: string }): Promise<Appointment> => {
    await wait();
    const idx = _appointments.findIndex(a => a.id === id);
    if (idx === -1) throw new Error('Appointment not found');
    if (data.scheduledAt) {
      _appointments[idx].date = data.scheduledAt.split('T')[0];
      _appointments[idx].time = data.scheduledAt.split('T')[1]?.slice(0,5) ?? _appointments[idx].time;
    }
    if (data.notes !== undefined) _appointments[idx].notes = data.notes;
    return { ..._appointments[idx] };
  },
  updateStatus: async (id: string, status: AppointmentStatus): Promise<Appointment> => {
    await wait();
    const idx = _appointments.findIndex(a => a.id === id);
    if (idx === -1) throw new Error('Appointment not found');
    _appointments[idx].status = status;
    return { ..._appointments[idx] };
  },
  delete: async (id: string): Promise<{ ok: boolean }> => {
    await wait();
    _appointments = _appointments.filter(a => a.id !== id);
    return { ok: true };
  },
};

// ─── Job Cards ────────────────────────────────────────────────────────────────

export const jobCards = {
  list: async (): Promise<JobCard[]> => {
    await wait();
    return [..._jobCards].sort((a, b) => b.startDate.localeCompare(a.startDate));
  },
  create: async (data: { customerId: string; vehicleId?: string; mechanicId?: string; appointmentId?: string; description?: string; customerName?: string; phone?: string; vehicle?: string; plate?: string; mechanic?: string; service?: string; labour?: string | number }): Promise<JobCard> => {
    await wait();
    const cust = _customers.find(c => c.id === data.customerId);
    const mech = _mechanics.find(m => m.id === data.mechanicId) ?? _mechanics[0];
    const jc: JobCard = {
      id: uid(), customerId: data.customerId,
      customerName: data.customerName ?? cust?.name ?? 'Customer',
      vehicle: data.vehicle ?? '',
      plate: data.plate ?? '',
      phone: data.phone ?? cust?.phone ?? '',
      mechanic: data.mechanic ?? mech?.name ?? '',
      service: data.service ?? 'General Service',
      description: data.description ?? '',
      status: 'pending',
      startDate: daysFromNow(0),
      estimatedCompletion: daysFromNow(2),
      labour: Number(data.labour) || 0,
      partsUsed: [],
      totalCost: Number(data.labour) || 0,
    };
    _jobCards.unshift(jc);
    return jc;
  },
  update: async (id: string, data: { description?: string; mechanicId?: string; mechanic?: string }): Promise<JobCard> => {
    await wait();
    const idx = _jobCards.findIndex(j => j.id === id);
    if (idx === -1) throw new Error('Job card not found');
    if (data.description !== undefined) _jobCards[idx].description = data.description;
    if (data.mechanic) _jobCards[idx].mechanic = data.mechanic;
    return { ..._jobCards[idx] };
  },
  updateStatus: async (id: string, status: JobStatus): Promise<JobCard> => {
    await wait();
    const idx = _jobCards.findIndex(j => j.id === id);
    if (idx === -1) throw new Error('Job card not found');
    _jobCards[idx].status = status;
    return { ..._jobCards[idx] };
  },
  delete: async (id: string): Promise<{ ok: boolean }> => {
    await wait();
    _jobCards = _jobCards.filter(j => j.id !== id);
    return { ok: true };
  },
  addPart: async (jobId: string, part: { partId?: string; partName: string; quantity: number; unitPrice: number }): Promise<JobCard> => {
    await wait();
    const idx = _jobCards.findIndex(j => j.id === jobId);
    if (idx === -1) throw new Error('Job card not found');
    _jobCards[idx].partsUsed.push({ partId: part.partId ?? uid(), partName: part.partName, quantity: part.quantity, unitPrice: part.unitPrice });
    const partsTotal = _jobCards[idx].partsUsed.reduce((s, p) => s + p.quantity * p.unitPrice, 0);
    _jobCards[idx].totalCost = _jobCards[idx].labour + partsTotal;
    return { ..._jobCards[idx] };
  },
};

// ─── Parts / Inventory ────────────────────────────────────────────────────────

export const parts = {
  list: async (): Promise<Part[]> => {
    await wait();
    return [..._parts].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  },
  create: async (data: Partial<Part>): Promise<Part> => {
    await wait();
    const p: Part = {
      id: uid(), name: data.name ?? 'New Part', sku: data.sku ?? uid(),
      category: data.category ?? 'General', stock: data.stock ?? 0,
      minStock: data.minStock ?? 5, unitPrice: data.unitPrice ?? 0,
      costPrice: data.costPrice ?? 0, supplier: data.supplier ?? 'Demo Supplier',
      lastRestocked: daysFromNow(0),
    };
    _parts.unshift(p);
    return p;
  },
  update: async (id: string, data: Partial<Part>): Promise<Part> => {
    await wait();
    const idx = _parts.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Part not found');
    _parts[idx] = { ..._parts[idx], ...data };
    return { ..._parts[idx] };
  },
  delete: async (id: string): Promise<{ ok: boolean }> => {
    await wait();
    _parts = _parts.filter(p => p.id !== id);
    return { ok: true };
  },
  restock: async (id: string, quantity: number): Promise<Part> => {
    await wait();
    const idx = _parts.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Part not found');
    _parts[idx].stock += quantity;
    _parts[idx].lastRestocked = daysFromNow(0);
    return { ..._parts[idx] };
  },
};

// ─── Customers ────────────────────────────────────────────────────────────────

export const customers = {
  list: async (): Promise<Customer[]> => {
    await wait();
    return [..._customers].sort((a, b) => b.totalJobs - a.totalJobs);
  },
  get: async (id: string): Promise<Customer> => {
    await wait();
    const c = _customers.find(c => c.id === id);
    if (!c) throw new Error('Customer not found');
    return { ...c };
  },
  create: async (data: { name: string; phone: string; email?: string; address?: string; languagePref?: string }): Promise<Customer> => {
    await wait();
    const existing = _customers.find(c => c.phone === data.phone.trim());
    if (existing) return { ...existing };
    const c: Customer = {
      id: uid(), name: data.name.trim(), phone: data.phone.trim(),
      email: data.email?.trim(), address: data.address?.trim(),
      totalJobs: 0, totalSpent: 0, lastVisit: daysFromNow(0),
    };
    _customers.unshift(c);
    return c;
  },
  update: async (id: string, data: { name?: string; phone?: string; email?: string; address?: string }): Promise<Customer> => {
    await wait();
    const idx = _customers.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Customer not found');
    if (data.name)    _customers[idx].name    = data.name.trim();
    if (data.phone)   _customers[idx].phone   = data.phone.trim();
    if (data.email !== undefined) _customers[idx].email   = data.email.trim() || undefined;
    if (data.address !== undefined) _customers[idx].address = data.address.trim() || undefined;
    return { ..._customers[idx] };
  },
  delete: async (id: string): Promise<{ ok: boolean }> => {
    await wait();
    _customers = _customers.filter(c => c.id !== id);
    return { ok: true };
  },
  addVehicle: async (_customerId: string, data: { plate: string; make?: string; model?: string; year?: number; type?: string; color?: string }): Promise<{ id: string; plate: string; make: string; model: string }> => {
    await wait();
    return { id: uid(), plate: data.plate ?? '', make: data.make ?? '', model: data.model ?? '' };
  },
};

// ─── Invoices ─────────────────────────────────────────────────────────────────

export const invoices = {
  list: async (): Promise<Invoice[]> => {
    await wait();
    return [..._invoices].sort((a, b) => b.date.localeCompare(a.date));
  },
  forJob: async (jobCardId: string): Promise<Invoice[]> => {
    await wait();
    return _invoices.filter(i => i.jobCardId === jobCardId);
  },
  create: async (data: { jobCardId?: string; customerId?: string; vehicleId?: string; items: any[]; subtotal: number; taxAmount?: number; notes?: string; customerName?: string; vehicle?: string; plate?: string; labour?: number }): Promise<Invoice> => {
    await wait();
    const inv: Invoice = {
      id: `inv-${String(_invoices.length + 1).padStart(3,'0')}`,
      jobCardId: data.jobCardId ?? '',
      customerName: data.customerName ?? 'Customer',
      vehicle: data.vehicle ?? '',
      plate: data.plate ?? '',
      date: daysFromNow(0), dueDate: daysFromNow(7),
      items: data.items.map(i => ({ ...i, total: i.quantity * i.unitPrice })),
      labour: data.labour ?? 0,
      subtotal: data.subtotal,
      tax: data.taxAmount ?? 0,
      total: data.subtotal + (data.taxAmount ?? 0),
      paymentStatus: 'pending',
    };
    _invoices.unshift(inv);
    return inv;
  },
  markPaid: async (id: string, paymentMethod?: string): Promise<Invoice> => {
    await wait();
    const idx = _invoices.findIndex(i => i.id === id);
    if (idx === -1) throw new Error('Invoice not found');
    _invoices[idx].paymentStatus = 'paid';
    if (paymentMethod) _invoices[idx].paymentMethod = paymentMethod;
    return { ..._invoices[idx] };
  },
  updatePayment: async (id: string, status: PaymentStatus, paymentMethod?: string): Promise<Invoice> => {
    await wait();
    const idx = _invoices.findIndex(i => i.id === id);
    if (idx === -1) throw new Error('Invoice not found');
    _invoices[idx].paymentStatus = status;
    if (paymentMethod) _invoices[idx].paymentMethod = paymentMethod;
    return { ..._invoices[idx] };
  },
};

// ─── Mechanics ────────────────────────────────────────────────────────────────

export const mechanicsApi = {
  list: async (): Promise<Mechanic[]> => {
    await wait();
    return [..._mechanics];
  },
};

// ─── Services ─────────────────────────────────────────────────────────────────

export const servicesApi = {
  list: async (): Promise<ServiceItem[]> => {
    await wait();
    return [..._services];
  },
};

// ─── Settings ─────────────────────────────────────────────────────────────────

export const settingsApi = {
  get:    async (): Promise<GarageSettings> => { await wait(); return { ..._settings }; },
  update: async (data: Partial<GarageSettings>): Promise<{ ok: boolean }> => {
    await wait();
    _settings = { ..._settings, ...data };
    return { ok: true };
  },
};

// ─── Reports ─────────────────────────────────────────────────────────────────

export const reportsApi = {
  summary: async (): Promise<ReportSummary> => {
    await wait();
    return {
      totalCustomers: _customers.length,
      totalJobs: 136,
      totalRevenue: 1847500,
      totalPaidInvoices: 98,
      avgInvoiceValue: 18852,
      revenueThisMonth: 298000,
      revenueLastMonth: 284000,
      momChange: 4.9,
      todayAppointments: _appointments.filter(a => a.date === daysFromNow(0)).length,
      completedToday: _jobCards.filter(j => j.status === 'completed').length,
    };
  },
  revenue: async (): Promise<RevenueRow[]> => {
    await wait();
    return [
      { month:'Jul 2025', monthKey:'2025-07', revenue:142000, invoiceCount:38,  jobCount:45  },
      { month:'Aug 2025', monthKey:'2025-08', revenue:168000, invoiceCount:44,  jobCount:52  },
      { month:'Sep 2025', monthKey:'2025-09', revenue:155000, invoiceCount:41,  jobCount:48  },
      { month:'Oct 2025', monthKey:'2025-10', revenue:192000, invoiceCount:51,  jobCount:60  },
      { month:'Nov 2025', monthKey:'2025-11', revenue:178000, invoiceCount:47,  jobCount:55  },
      { month:'Dec 2025', monthKey:'2025-12', revenue:165000, invoiceCount:43,  jobCount:51  },
      { month:'Jan 2026', monthKey:'2026-01', revenue:185000, invoiceCount:49,  jobCount:58  },
      { month:'Feb 2026', monthKey:'2026-02', revenue:212000, invoiceCount:56,  jobCount:66  },
      { month:'Mar 2026', monthKey:'2026-03', revenue:198000, invoiceCount:52,  jobCount:62  },
      { month:'Apr 2026', monthKey:'2026-04', revenue:256000, invoiceCount:68,  jobCount:78  },
      { month:'May 2026', monthKey:'2026-05', revenue:284000, invoiceCount:75,  jobCount:88  },
      { month:'Jun 2026', monthKey:'2026-06', revenue:298000, invoiceCount:79,  jobCount:91  },
    ];
  },
  services: async (): Promise<ServiceReport[]> => {
    await wait();
    return [
      { name:'Full Service',      nameSi:'සම්පූර්ණ සේවාව',    count:42, revenue:189000 },
      { name:'Engine Repair',     nameSi:'ඉන්ජිම් නිවැරදි',   count:28, revenue:364000 },
      { name:'Chain & Drive',     nameSi:'Chain සේවා',         count:35, revenue:133000 },
      { name:'Brake Service',     nameSi:'බ්‍රේක් සේවා',       count:31, revenue:124000 },
      { name:'Electrical',        nameSi:'විදුලි',              count:22, revenue:110000 },
      { name:'Tyre Service',      nameSi:'ටයර් සේවා',          count:18, revenue: 72000 },
      { name:'Body Work',         nameSi:'Body වැඩ',           count:12, revenue:228000 },
      { name:'Suspension',        nameSi:'Suspension',          count: 8, revenue: 96000 },
    ];
  },
  mechanics: async (): Promise<MechanicReport[]> => {
    await wait();
    return [
      { id:'m1', name:'Demo Mechanic A', specializations:['engine','full_service'], totalJobs:48, completedJobs:42, activeJobs:3, revenueGenerated:685000 },
      { id:'m2', name:'Demo Mechanic B', specializations:['electrical','brake'],    totalJobs:38, completedJobs:34, activeJobs:2, revenueGenerated:385000 },
      { id:'m3', name:'Demo Mechanic C', specializations:['body','suspension'],     totalJobs:22, completedJobs:20, activeJobs:1, revenueGenerated:480000 },
      { id:'m4', name:'Demo Mechanic D', specializations:['tyre','ac','engine'],    totalJobs:28, completedJobs:24, activeJobs:2, revenueGenerated:295000 },
    ];
  },
  parts: async (): Promise<PartReport[]> => {
    await wait();
    return [
      { name:'Engine Oil 20W-50 (1L)',    category:'Lubricants',    unitPrice:680,  costPrice:480,  totalUsed:245, revenue:166600 },
      { name:'Chain & Sprocket Kit',      category:'Chain & Drive', unitPrice:3800, costPrice:2800, totalUsed:42,  revenue:159600 },
      { name:'Clutch Plate Set',          category:'Engine',        unitPrice:4200, costPrice:2900, totalUsed:18,  revenue: 75600 },
      { name:'Battery 12V 5Ah (Bike)',    category:'Electrical',    unitPrice:3800, costPrice:2600, totalUsed:22,  revenue: 83600 },
      { name:'Brake Disc Pad Set',        category:'Brakes',        unitPrice:1650, costPrice:1100, totalUsed:55,  revenue: 90750 },
      { name:'Brake Shoe Set (Drum)',     category:'Brakes',        unitPrice:1200, costPrice:820,  totalUsed:68,  revenue: 81600 },
      { name:'NGK Spark Plug CR8E',       category:'Ignition',      unitPrice:320,  costPrice:210,  totalUsed:128, revenue: 40960 },
      { name:'Oil Filter - Bike Universal',category:'Filters',      unitPrice:450,  costPrice:280,  totalUsed:185, revenue: 83250 },
    ];
  },
  activity: async (): Promise<ActivityItem[]> => {
    await wait();
    return [
      { id:1,  type:'job_started',  label:'Job #J1 started — Demo Mechanic A on TVS King Full Engine Service', color:'#8B5CF6', ts: hoursAgo(0.5)  },
      { id:2,  type:'invoice_paid', label:'Invoice INV-001 marked PAID — Rs. 48,500 (Cash)',                   color:'#10B981', ts: hoursAgo(1)    },
      { id:3,  type:'appointment',  label:'New appointment — Hana Test, TVS King Deluxe, tomorrow 1 PM',       color:'#F59E0B', ts: hoursAgo(1.5)  },
      { id:4,  type:'low_stock',    label:'Low stock alert — Air Filter below minimum (7 remaining)',          color:'#EF4444', ts: hoursAgo(2)    },
      { id:5,  type:'completed',    label:'Job #J3 completed — Chain & Brake service by Demo Mechanic D',       color:'#3B82F6', ts: hoursAgo(4)    },
      { id:6,  type:'appointment',  label:'New appointment — George Demo, Honda CB Shine, tomorrow 9:30 AM',   color:'#F59E0B', ts: hoursAgo(5.5)  },
      { id:7,  type:'invoice_paid', label:'Invoice INV-002 marked PAID — Rs. 43,000 (Card)',                   color:'#10B981', ts: hoursAgo(8)    },
      { id:8,  type:'job_started',  label:'Job #J6 started — Demo Mechanic A on Hero Splendor Engine Overhaul',color:'#8B5CF6', ts: hoursAgo(26)   },
      { id:9,  type:'completed',    label:'Job #J7 completed — Battery Replace by Demo Mechanic B',             color:'#3B82F6', ts: hoursAgo(30)   },
      { id:10, type:'low_stock',    label:'Low stock alert — Clutch Plate Set below minimum (4 remaining)',    color:'#EF4444', ts: hoursAgo(48)   },
    ];
  },
};
