export type JobStatus = 'pending' | 'in-progress' | 'completed' | 'waiting-parts';
export type AppointmentStatus = 'confirmed' | 'pending' | 'cancelled' | 'completed';
export type PaymentStatus = 'paid' | 'pending' | 'partial';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  totalJobs: number;
  totalSpent: number;
  lastVisit: string;
}

export interface Vehicle {
  id: string;
  customerId: string;
  make: string;
  model: string;
  year: number;
  plate: string;
  color: string;
  mileage: number;
}

export interface Appointment {
  id: string;
  customerId: string;
  customerName: string;
  vehicle: string;
  plate: string;
  phone: string;
  date: string;
  time: string;
  service: string;
  mechanic: string;
  status: AppointmentStatus;
  notes?: string;
}

export interface JobCard {
  id: string;
  customerId: string;
  customerName: string;
  vehicle: string;
  plate: string;
  phone: string;
  mechanic: string;
  service: string;
  description: string;
  status: JobStatus;
  startDate: string;
  estimatedCompletion: string;
  labour: number;
  partsUsed: PartUsage[];
  totalCost: number;
}

export interface PartUsage {
  partId: string;
  partName: string;
  quantity: number;
  unitPrice: number;
}

export interface Part {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  minStock: number;
  unitPrice: number;
  costPrice: number;
  supplier: string;
  lastRestocked: string;
}

export interface Invoice {
  id: string;
  jobCardId: string;
  customerName: string;
  vehicle: string;
  plate: string;
  date: string;
  dueDate: string;
  items: InvoiceItem[];
  labour: number;
  subtotal: number;
  tax: number;
  total: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Mechanic {
  id: string;
  name: string;
  specialty: string;
  activeJobs: number;
  avatar: string;
}
