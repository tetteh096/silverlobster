export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: 'main' | 'sides' | 'drinks';
  badge?: string;
}

export interface CartItem extends MenuItem {
  quantity: number;
  branchID: string;
  branchName?: string;
  sku?: string;
  quantityAvailable?: number;
}

export interface OrderDetails {
  branchID: string;
  branchName?: string;
  items: CartItem[];
  customerName: string;
  phone: string;
  location: string;
  deliveryNotes?: string;
  total: number;
}

// SmartSale API Types
export interface Store {
  id: string;
  name: string;
  contactInfo?: {
    phone?: string;
    email?: string;
    address?: string;
  };
  inventory?: {
    binCount: string;
    binList: string[];
    count: string;
  };
}

export interface SmartSaleProduct {
  attributes: Array<any>;
  barcodes: string;
  bin: string;
  category: string;
  dept: string;
  description: string;
  name: string;
  picture: string;
  price: string;
  qty: string;
  sku: string;
  type: string;
}

export interface StoreRegistration {
  [storeID: string]: {
    contact_info?: {
      phone?: string;
      email?: string;
      address?: string;
    };
    inventory: {
      binCount: string;
      binList: string[];
      count: string;
    };
    calendar_events?: any;
    campaigns?: any;
    cloud_config?: any;
  };
}

