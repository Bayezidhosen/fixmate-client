export type UserRole = 'customer' | 'technician' | 'admin';

export const SERVICE_CATEGORIES = [
  'Smartphone',
  'Laptop & PC',
  'AC',
  'Refrigerator',
  'TV',
  'Washing Machine',
  'Electrical',
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const SERVICE_MODES = ['Home Visit', 'Shop Drop-off'] as const;
export type ServiceMode = (typeof SERVICE_MODES)[number];

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export const BOOKING_STATUSES = [
  'requested',
  'accepted',
  'rejected',
  'in-progress',
  'completed',
  'cancelled',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export type PaymentStatus = 'unpaid' | 'paid';

export interface User {
  _id: string;
  name: string;
  email: string;
  image: string;
  role: UserRole;
  phone: string;
  area: string;
  bio: string;
  createdAt: string;
}

export interface Service {
  _id: string;
  title: string;
  category: ServiceCategory;
  description: string;
  image: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: ServiceMode;
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: ApprovalStatus;
  isAvailable: boolean;
  createdAt: string;
}

export interface StatusHistoryEntry {
  status: BookingStatus;
  timestamp: string;
  actor: string;
  note?: string;
}

export interface Booking {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  serviceImage: string;
  category: ServiceCategory;
  basePrice: number;
  technicianName: string;
  technicianEmail: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  preferredDate: string;
  problemDescription: string;
  status: BookingStatus;
  finalAmount: number | null;
  paymentStatus: PaymentStatus;
  statusHistory: StatusHistoryEntry[];
  rating?: number | null;
  reviewComment?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}

export interface Payment {
  _id: string;
  bookingId: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  technicianName: string;
  technicianEmail: string;
  amount: number;
  currency: string;
  transactionId: string;
  stripeSessionId: string;
  paymentStatus: 'paid';
  paidAt: string;
}

export const HERO_WORKSHOP_IMAGE =
  '/src/assets/images/hero_repair_workshop_1796041932698.jpg';

export const CATEGORY_DEFAULT_IMAGES: Record<ServiceCategory, string> = {
  Smartphone: '/src/assets/images/service_smartphone_repair_1796041932765.jpg',
  'Laptop & PC': '/src/assets/images/service_laptop_repair_1796041933335.jpg',
  AC: '/src/assets/images/service_appliance_ac_1796041933251.jpg',
  Refrigerator: '/src/assets/images/service_fridge_washer_1796041933899.jpg',
  'Washing Machine': '/src/assets/images/service_fridge_washer_1796041933899.jpg',
  TV: '/src/assets/images/service_tv_electrical_1796041933799.jpg',
  Electrical: '/src/assets/images/service_tv_electrical_1796041933799.jpg',
};
