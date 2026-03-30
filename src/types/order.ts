/**
 * Order/Transaction document stored in MongoDB (transactions collection).
 * Used for audit and for "hanging" orders (paid but not posted to Firebase).
 */
export interface OrderCartItem {
  id: number;
  title: string;
  price: number;
  discountedPrice: number;
  quantity: number;
  selectedExtras?: Array<{ name: string; price: number }>;
}

export interface OrderFormData {
  customerName: string;
  phone: string;
  email: string;
  location: string;
  orderType: 'delivery' | 'pickup' | 'dine-in';
  deliveryNotes: string;
  eta?: string;
  // GPS coordinates
  gpsLatitude?: number;
  gpsLongitude?: number;
  gpsAccuracy?: number; // GPS accuracy in meters
  gpsTimestamp?: string; // When GPS was captured
}

export interface TransactionDocument {
  _id?: string;
  paymentReference: string;
  storeID: string;
  status: 'pending_payment' | 'paid' | 'cancelled';
  firebase_posted: boolean;
  firebase_posted_at?: string; // ISO date
  paymentAmount: number;
  originalAmount: number;
  voucherDiscount: number;
  paymentType: string;
  promoCode?: string;
  promoName?: string;
  discountPercent?: number;
  cartItems: OrderCartItem[];
  formData: OrderFormData;
  binList?: string[];
  createdAt: string; // ISO
  updatedAt: string; // ISO
  /** Set when we attempt Firebase post (for manual retry) */
  smartSalePayload?: unknown;
  /** Last error from Firebase post, if any */
  firebase_error?: string;
  /** Set when admin manually confirms a pending payment before posting */
  manualConfirmReason?: string;
  /** Last 5 chars of Paystack reference for quick audit (e.g. from email) */
  manualConfirmReferenceSuffix?: string;
  /**
   * The reference we generated BEFORE opening Paystack (sl_<ts>_<rand>).
   * Stored immediately so the server-side cron can verify it even when the
   * customer closes the tab without completing the flow.
   * Distinct from paymentReference which is set only after payment succeeds.
   */
  paystackReference?: string;
}
