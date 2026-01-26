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
  attributes?: Array<any>;
  barcodes?: string;
  bin?: string;
  category: string;
  dept: string;
  description?: string;
  name: string;
  picture?: string;
  price: string;
  qty: string;
  sku?: string;
  type?: string;
  otherPrices?: {
    cost?: string;
    wholesale?: string;
  };
  schedule?: {
    cycle?: string;
    days?: string;
    startDate?: string;
  };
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
      binList?: string[];
      count: string;
    };
    calendar_events?: any;
    campaigns?: any;
    cloud_config?: any;
  };
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: 'main' | 'sides' | 'drinks' | string; // Allow original category too
  badge?: string;
  sku?: string;
  quantityAvailable?: number;
  type?: string;
  originalCategory?: string; // Store original category from API
  originalDept?: string; // Store original dept from API
  attributes?: Array<any>; // Product variants/options
  otherPrices?: {
    cost?: number;
    wholesale?: number;
  };
}
