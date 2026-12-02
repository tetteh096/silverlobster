// SmartSale API Types

/** Option within a product attribute (e.g. Protein: Chicken, Meat). priceChange is added to base price. */
export interface AttributeOption {
  value: string;        // Display name (e.g. "Chicken", "Plate")
  priceChange: number;  // Amount to add to base price (e.g. 5 for +GHC 5)
  stockQty?: number;
  stockSKU?: string;
}

/** Product attribute group (e.g. Protein, Plate/Pack) with an array of options */
export interface ProductAttribute {
  name: string;
  options: AttributeOption[];
}

export interface DeliveryConfig {
  enabled: boolean;
  locationPickerEnabled: boolean;
  deliveryItemId?: string;
  deliveryItemSku?: string;
  /** Inventory bin the DELIVERY service lives in; SmartSale needs it on the basket line. */
  deliveryItemBin?: string;
  basePrice?: number;
  pricePerKm?: number;
}

export interface Store {
  id: string;
  name: string;
  orderingOpen?: boolean;
  orderingStatusReason?: string;
  deliveryConfig?: DeliveryConfig;
  cloudConfig?: {
    visible?: boolean;
    incognito?: boolean;
    siteCode?: string;
    syncMaster?: boolean;
  };
  contactInfo?: {
    gpsLocation?: string;
    hostName?: string;
    location?: string;
    logo?: string;
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
    regAddress?: string;
    www?: string;
  };
  inventory?: {
    binCount: string;
    binList: string[];
    count: string;
  };
}

export interface SmartSaleProduct {
  attributes?: ProductAttribute[];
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
      gpsLocation?: string;
      hostName?: string;
      location?: string;
      logo?: string;
      name?: string;
      phone?: string;
      email?: string;
      address?: string;
      regAddress?: string;
      www?: string;
    };
    inventory: {
      binCount: string;
      binList?: string[];
      count: string;
    };
    calendar_events?: any;
    campaigns?: any;
    cloud_config?: any;
    [cashierKey: `pos_cashier${number}`]: {
      status?: string;
      [key: string]: any;
    } | any;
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
  attributes?: ProductAttribute[];
  otherPrices?: {
    cost?: number;
    wholesale?: number;
  };
}
