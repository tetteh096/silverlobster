import type { OrderFormData } from '@/types/order';

/** Saved guest customer profile (no login account). */
export interface CustomerDocument {
  _id?: string;
  customerName: string;
  phone: string;
  email: string;
  phoneNormalized: string;
  emailNormalized: string;
  defaultLocation?: string;
  orderType?: OrderFormData['orderType'];
  deliveryNotes?: string;
  gpsLatitude?: number;
  gpsLongitude?: number;
  orderCount: number;
  lastOrderedAt: string;
  createdAt: string;
  updatedAt: string;
}

/** Public shape returned to checkout (no internal ids required). */
export interface CustomerProfile {
  customerName: string;
  phone: string;
  email: string;
  location?: string;
  orderType?: OrderFormData['orderType'];
  deliveryNotes?: string;
  gpsLatitude?: number;
  gpsLongitude?: number;
  source: 'customers' | 'order_history';
}
