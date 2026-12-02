import { DeliveryConfig, SmartSaleProduct, MenuItem, Store, StoreRegistration } from '@/types/smartsale';
import { getStoreToday, isScheduledForDate } from '@/utils/menuSchedule';

/**
 * SmartSale API Service - Strict API Reference Compliance
 * 
 * API Reference Rules (Followed Exactly):
 * Rule 1: Online orders allowed only if at least one pos_cashierX has status OPENED
 * Rule 2: Delivery services enabled ONLY when DELIVERY service exists with qty > 0
 * Rule 3: Location picker enabled ONLY when DELIVERY service has "cost per km" attribute
 * 
 * No backward compatibility - follows API documentation exactly
 * All JSON object values (OPENED, CLOSED, DELIVERY, etc.) are case insensitive
 */

const BASE_URL = process.env.NEXT_PUBLIC_SMARTSALE_BASE_URL || 'https://sserp-webservices-staging-default-rtdb.firebaseio.com';
const ORGANIZATION_UUID = process.env.NEXT_PUBLIC_ORGANIZATION_UUID || '6c963bf1-86b8-45bf-b416-db5efaa465fe';

const DELIVERY_NAME = 'delivery';
const DELIVERY_TYPE = 'service';
const COST_PER_KM_OPTION_VALUE = 'cost per km';

const normalize = (value?: string): string => (value || '').trim().toLowerCase();

const toNumber = (value?: string | number): number => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const getBinListFromStoreData = (storeData: StoreRegistration[string]): string[] => {
  const binCount = parseInt(storeData.inventory?.binCount || '0');
  let binList = storeData.inventory?.binList ||
    Array.from({ length: binCount }, (_, i) => `bin${i}`);

  binList = binList.map((binID) => {
    if (/^\d+$/.test(binID)) {
      return `bin${binID}`;
    }
    return binID;
  });

  return binList;
};

export const isOrderingOpenForStore = (storeData: StoreRegistration[string]): { orderingOpen: boolean; orderingStatusReason?: string } => {
  const cashierEntries = Object.entries(storeData || {}).filter(([key]) => /^pos_cashier\d+$/i.test(key));
  
  // DEFAULT BEHAVIOR: In the absence of pos_cashierX, allow online ordering by default
  if (cashierEntries.length === 0) {
    return {
      orderingOpen: true,
      orderingStatusReason: 'Online ordering enabled by default (no POS cashier status found)',
    };
  }

  // When cashier entries exist, check if at least one is OPENED (case insensitive)
  const hasOpenCashier = cashierEntries.some(([, value]) => normalize(value?.status) === 'opened');
  if (hasOpenCashier) {
    return { orderingOpen: true };
  }

  return {
    orderingOpen: false,
    orderingStatusReason: 'All POS cashiers are CLOSED',
  };
};

export const getDeliveryConfigFromProducts = (
  products: (SmartSaleProduct & { _productId: string; _bin?: string })[]
): DeliveryConfig => {
  // Find DELIVERY service with qty > 0 (API Reference Rule 2)
  const deliveryProduct = products.find((item) => {
    const nameMatches = normalize(item.name) === normalize(DELIVERY_NAME);
    const typeMatches = normalize(item.type) === normalize(DELIVERY_TYPE);
    const qty = parseInt(item.qty || '0');
    return nameMatches && typeMatches && qty > 0;
  });

  // API REFERENCE RULE 2: "Delivery services should be enabled ONLY when the above is true"
  if (!deliveryProduct) {
    return {
      enabled: false,
      locationPickerEnabled: false,
    };
  }

  // API REFERENCE RULE 3: Location picker enabled only when has "cost per km" attribute

  const locationAttr = deliveryProduct.attributes?.find(
    (attr) => normalize(attr.name) === 'location'
  );
  const costPerKmOption = locationAttr?.options?.find(
    (option) => normalize(option.value) === normalize(COST_PER_KM_OPTION_VALUE)
  );

  return {
    enabled: true,
    locationPickerEnabled: Boolean(costPerKmOption),
    deliveryItemId: deliveryProduct._productId,
    deliveryItemSku: deliveryProduct.sku,
    deliveryItemBin: deliveryProduct._bin,
    basePrice: toNumber(deliveryProduct.price),
    pricePerKm: costPerKmOption ? toNumber(costPerKmOption.priceChange) : undefined,
  };
};

/**
 * Fetch all available store registrations
 */
// Every menu request needs the registrations; share one download per instance for a few seconds.
const REGISTRATIONS_CACHE_TTL_MS = 10_000;
let registrationsCache: { expires: number; result: Promise<StoreRegistration | null> } | null = null;

export function fetchStoreRegistrations(
  opts: { fresh?: boolean } = {}
): Promise<StoreRegistration | null> {
  if (!opts.fresh && registrationsCache && registrationsCache.expires > Date.now()) {
    return registrationsCache.result;
  }
  const result = loadStoreRegistrations();
  registrationsCache = { expires: Date.now() + REGISTRATIONS_CACHE_TTL_MS, result };
  // Don't keep a failed read around
  result.then((r) => { if (!r && registrationsCache?.result === result) registrationsCache = null; });
  return result;
}

async function loadStoreRegistrations(): Promise<StoreRegistration | null> {
  try {
    const url = `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/registrations.json`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!data || Object.keys(data).length === 0) {
      throw new Error('No stores found');
    }

    return data;
  } catch (error) {
    console.error('Failed to fetch store registrations:', error);
    return null;
  }
}

/** Customer-facing branch label (prefers SmartSale hostName). */
export function getStoreDisplayName(
  storeID: string,
  contactInfo?: StoreRegistration[string]['contact_info']
): string {
  const hostName = contactInfo?.hostName?.trim();
  if (hostName) return hostName;
  const contactName = contactInfo?.name?.trim();
  if (contactName) return contactName;
  return storeID
    .replace(/sserp_/i, '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (l) => l.toUpperCase());
}

/**
 * Transform store registrations to Store array
 */
export function transformStoreRegistrations(registrations: StoreRegistration): Store[] {
  return Object.entries(registrations)
    .map(([storeID, storeData]) => {
      // Generate binList from binCount if not provided
      const binList = getBinListFromStoreData(storeData);
      const { orderingOpen, orderingStatusReason } = isOrderingOpenForStore(storeData);
      
      return {
        id: storeID,
        name: getStoreDisplayName(storeID, storeData.contact_info),
        orderingOpen,
        orderingStatusReason,
        cloudConfig: {
          // Keep visible explicit in API response for easier debugging.
          // Default: true when not provided by upstream cloud_config.
          visible:
            typeof storeData?.cloud_config?.visible === 'boolean'
              ? storeData.cloud_config.visible
              : typeof storeData?.cloud_config?.visible === 'string'
                ? storeData.cloud_config.visible.toLowerCase() !== 'false'
                : true,
          incognito: storeData?.cloud_config?.incognito,
          siteCode: storeData?.cloud_config?.siteCode,
          syncMaster: storeData?.cloud_config?.syncMaster,
        },
        contactInfo: storeData.contact_info,
        inventory: {
          ...storeData.inventory,
          binList,
        },
      };
    })
    .filter(store => {
      const registration = registrations[store.id];
      const rawVisible = registration?.cloud_config?.visible;
      // Default behavior: show branch unless explicitly marked false.
      if (typeof rawVisible === 'boolean') return rawVisible;
      if (typeof rawVisible === 'string') return rawVisible.toLowerCase() !== 'false';
      return true;
    });
}

/**
 * Fetch inventory from a specific bin
 */
export async function fetchInventoryBin(storeID: string, binID: string): Promise<Record<string, SmartSaleProduct> | null> {
  try {
    return await loadInventoryBin(storeID, binID);
  } catch (error) {
    console.error(`❌ Failed to fetch inventory bin ${binID}:`, error);
    return null;
  }
}

/**
 * Like fetchInventoryBin, but throws on HTTP/network errors so callers can tell a failed read
 * apart from a bin that is simply empty (Firebase returns `null` for those).
 */
async function loadInventoryBin(storeID: string, binID: string): Promise<Record<string, SmartSaleProduct> | null> {
  const url = `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/${storeID}/inventory/${binID}.json`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`HTTP error fetching bin ${binID}: status ${response.status}`);
  }

  const data = await response.json();

  if (!data || typeof data !== 'object') {
    return null;
  }

  // Handle different response structures:
  // 1. Data wrapped in binID key: { bin0: { "1": {...}, "2": {...} } }
  // 2. Data directly: { "1": {...}, "2": {...} }
  const binData = data[binID] || data;
  
  if (!binData || typeof binData !== 'object') {
    return null;
  }

  // Clean up product IDs - remove escaped quotes if present
  // Firebase sometimes returns keys with escaped quotes like "\"102\""
  const cleanedData: Record<string, SmartSaleProduct> = {};
  Object.entries(binData).forEach(([productId, product]) => {
    // Remove escaped quotes and outer quotes from product ID
    let cleanId = productId;
    if (cleanId.startsWith('"') && cleanId.endsWith('"')) {
      cleanId = cleanId.slice(1, -1);
    }
    cleanId = cleanId.replace(/\\"/g, '"');
    cleanedData[cleanId] = product as SmartSaleProduct;
  });

  return cleanedData;
}

/**
 * Fetch all inventory for a store (all bins)
 */
export async function fetchAllInventory(storeID: string, binList: string[]): Promise<(SmartSaleProduct & { _productId: string })[]> {
  try {
    return (await fetchAllInventoryWithStatus(storeID, binList)).products;
  } catch (error) {
    console.error('Failed to fetch all inventory:', error);
    return [];
  }
}

/** Fetch all bins in parallel; `failedBins` counts bins whose read errored (not empty bins). */
export async function fetchAllInventoryWithStatus(
  storeID: string,
  binList: string[]
): Promise<{ products: (SmartSaleProduct & { _productId: string; _bin: string })[]; failedBins: number }> {
  let failedBins = 0;
  const binResults = await Promise.all(
    binList.map(binID =>
      loadInventoryBin(storeID, binID)
        .then(binData => {
          if (!binData) return [];
          return Object.entries(binData).map(([productId, product]) => ({
            ...product,
            _productId: productId, // Store the product ID
            _bin: binID,
          })) as (SmartSaleProduct & { _productId: string; _bin: string })[];
        })
        .catch(error => {
          failedBins++;
          console.error(`❌ Failed to fetch inventory bin ${binID}:`, error);
          return [];
        })
    )
  );
  return { products: binResults.flat(), failedBins };
}

// Old WordPress site, no longer in use. Some SmartSale products still reference pictures there;
// treat them as missing so the UI shows the placeholder instead of a broken image.
const RETIRED_IMAGE_HOSTS = ['silverlobstergh.com'];

function isUsablePicture(url?: string): url is string {
  if (!url || url.trim() === '') return false;
  try {
    const host = new URL(url).hostname;
    return !RETIRED_IMAGE_HOSTS.some(h => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

/**
 * Transform SmartSale product to MenuItem
 */
export function transformProduct(
  product: SmartSaleProduct & { _productId?: string },
  productId: string
): MenuItem {
  // Enhanced category mapping - preserve original categories (case insensitive)
  const categoryMap: Record<string, 'main' | 'sides' | 'drinks'> = {
    'food': 'main',
    'noodle': 'main',
    'sides': 'sides',
    'drinks': 'drinks',
    'beverages': 'drinks',
    'beverage': 'drinks',
    'side': 'sides',
    'side dish': 'sides',
    'main': 'main',
    'main course': 'main',
    'lunch': 'main',
    'everyday menu': 'main',
    'ingredients': 'sides',
    'stock': 'sides', // Stock items are usually sides/ingredients
  };

  const apiCategory = normalize(product.category || product.dept || '');
  const mappedCategory = categoryMap[apiCategory] || categoryMap[normalize(product.dept)] || 'main';

  const price = parseFloat(product.price) || 0;
  // Parse raw quantity from Firebase
  const rawQuantity = parseInt(product.qty) || 0;
  
  // Handle inventory logic:
  // - Positive qty (> 0): IN STOCK with that quantity limit
  // - Zero qty (= 0): OUT OF STOCK (no data)
  // - Negative qty (< 0): OUT OF STOCK (was oversold)
  const quantity = rawQuantity;
  
  // Item is out of stock if qty <= 0
  const isOutOfStock = quantity <= 0;
  
  // Use original description, don't auto-generate "STOCK item" etc.
  // This prevents filtering issues - we'll filter by type/price instead
  const description = product.description || '';

  return {
    id: productId,
    name: product.name || 'Unnamed Product',
    description: description,
    price: price,
    image: isUsablePicture(product.picture)
      ? product.picture
      : '/images/placeholder.png',
    category: mappedCategory,
    originalCategory: product.category,
    originalDept: product.dept,
    badge: isOutOfStock ? 'Out of Stock' : undefined,
    sku: product.sku,
    quantityAvailable: quantity,
    type: product.type,
    attributes: product.attributes,
    otherPrices: product.otherPrices ? {
      cost: parseFloat(product.otherPrices.cost || '0'),
      wholesale: parseFloat(product.otherPrices.wholesale || '0'),
    } : undefined,
  };
}

/**
 * Filter and streamline menu items for restaurant display
 * Removes delivery locations, raw materials, and items with price 0
 */
export function filterMenuItems(menuItems: MenuItem[]): MenuItem[] {
  const filterStats = {
    total: menuItems.length,
    priceZero: 0,
    serviceType: 0,
    serviceDescription: 0,
    rawMaterialType: 0,
    rawMaterialDescription: 0,
    delivery: 0,
    deliveryCategory: 0,
    unnamed: 0,
    passed: 0
  };

  const filtered = menuItems.filter(item => {
    // Filter out items with category "DELIVERY" (delivery location items) - case insensitive
    if (item.originalCategory && normalize(item.originalCategory) === normalize('DELIVERY')) {
      filterStats.deliveryCategory++;
      return false;
    }
    
    // Filter out SERVICE items (delivery locations, not food) - case insensitive
    // Check type field first - this is the most reliable indicator
    if (normalize(item.type) === normalize('SERVICE')) {
      filterStats.serviceType++;
      return false;
    }
    // Check description for exact "SERVICE item" match (not just any mention of SERVICE) - case insensitive
    if (item.description && normalize(item.description.trim()) === normalize('SERVICE ITEM')) {
      filterStats.serviceDescription++;
      return false;
    }
    
    // Filter out RAW MATERIAL items (ingredients, not for sale) - case insensitive
    if (normalize(item.type) === normalize('RAW MATERIAL')) {
      filterStats.rawMaterialType++;
      return false;
    }
    // Check description for exact "RAW MATERIAL item" match - case insensitive
    if (item.description && normalize(item.description.trim()) === normalize('RAW MATERIAL ITEM')) {
      filterStats.rawMaterialDescription++;
      return false;
    }
    
    // Filter out delivery location items (they have "Delivery" in name AND are SERVICE type) - case insensitive
    const nameNormalized = normalize(item.name);
    if (nameNormalized.includes(normalize('DELIVERY')) && normalize(item.type) === normalize('SERVICE')) {
      filterStats.delivery++;
      return false;
    }
    
    // Filter out "Unnamed Product" items
    if (item.name === 'Unnamed Product' || item.name.trim() === '') {
      filterStats.unnamed++;
      return false;
    }
    
    // Filter out items with price 0 UNLESS they have attributes (base items that need configuration)
    // Items with attributes might have price 0 as base but options have prices
    if (item.price === 0) {
      // Keep if it has attributes (user can select options with prices)
      if (item.attributes && Array.isArray(item.attributes) && item.attributes.length > 0) {
        filterStats.passed++;
        return true;
      }
      // Otherwise filter out
      filterStats.priceZero++;
      return false;
    }
    
    // Keep items that are actual menu items (have price > 0 and are not excluded types)
    // Note: Items with description "STOCK item" but price > 0 are KEPT (they're actual menu items)
    filterStats.passed++;
    return true;
  });
  
  if (filtered.length === 0 && menuItems.length > 0) {
    console.warn('⚠️ All menu items filtered out', filterStats);
  }
  
  return filtered;
}

/**
 * Fetch complete menu for a store
 */
export async function fetchBranchMenu(storeID: string): Promise<MenuItem[]> {
  const result = await fetchBranchMenuWithConfig(storeID);
  return result.menu;
}

type BranchMenuResult = {
  menu: MenuItem[];
  orderingOpen: boolean;
  orderingStatusReason?: string;
  deliveryConfig: DeliveryConfig;
  /** True when Firebase could not be read; callers should not cache this result. */
  failed?: boolean;
};

// Open menu pages poll every 30s; share one Firebase read per store across visitors for a few
// seconds so polling doesn't multiply Firebase traffic. Kept short so stock stays near real-time.
const MENU_CACHE_TTL_MS = 5_000;
const menuCache = new Map<string, { expires: number; result: Promise<BranchMenuResult> }>();

export function fetchBranchMenuWithConfig(
  storeID: string,
  opts: { fresh?: boolean } = {}
): Promise<BranchMenuResult> {
  const cached = menuCache.get(storeID);
  if (!opts.fresh && cached && cached.expires > Date.now()) return cached.result;

  const result = loadBranchMenuWithConfig(storeID, opts.fresh);
  menuCache.set(storeID, { expires: Date.now() + MENU_CACHE_TTL_MS, result });
  // Don't keep serving a failed read; the next request should retry Firebase
  result.then((r) => {
    if (r.failed && menuCache.get(storeID)?.result === result) menuCache.delete(storeID);
  });
  return result;
}

async function loadBranchMenuWithConfig(storeID: string, fresh = false): Promise<BranchMenuResult> {
  try {
    // First, get store registrations to get bin list
    const registrations = await fetchStoreRegistrations({ fresh });
    
    if (!registrations || !registrations[storeID]) {
      throw new Error(`Store ${storeID} not found`);
    }

    const storeData = registrations[storeID];
    const { orderingOpen, orderingStatusReason } = isOrderingOpenForStore(storeData);
    
    const binList = getBinListFromStoreData(storeData);

    if (binList.length === 0) {
      console.warn(`No bins found for store ${storeID}`);
      return {
        menu: [],
        orderingOpen,
        orderingStatusReason,
        deliveryConfig: {
          enabled: false,
          locationPickerEnabled: false,
        },
      };
    }

    // Fetch all inventory
    const { products, failedBins } = await fetchAllInventoryWithStatus(storeID, binList);
    // A partial menu is still worth showing, but mark it so it isn't cached anywhere
    const failed = failedBins > 0 || undefined;
    const deliveryConfig = getDeliveryConfigFromProducts(products);

    if (!orderingOpen) {
        return {
        menu: [],
        orderingOpen,
        orderingStatusReason,
        deliveryConfig,
        failed,
      };
    }

    // Only today's menu: drop products whose schedule doesn't include today
    const today = getStoreToday();
    const scheduledProducts = products.filter(product => isScheduledForDate(product.schedule, today));

    // Transform products to menu items
    const menuItems = scheduledProducts
      .map(product => {
        const productId = product._productId;
        if (!productId) return null;
        return transformProduct(product, productId);
      })
      .filter((item): item is MenuItem => item !== null);

    // Filter and streamline menu items (remove SERVICE, RAW MATERIAL, STOCK items, etc.),
    // then hide sold-out items (qty <= 0) instead of showing them with an "Out of Stock" label
    const filteredMenuItems = filterMenuItems(menuItems)
      .filter(item => (item.quantityAvailable ?? 0) > 0);

    return {
      menu: filteredMenuItems,
      orderingOpen,
      orderingStatusReason,
      deliveryConfig,
      failed,
    };
  } catch (error) {
    console.error('Failed to fetch branch menu:', error);
    return {
      menu: [],
      orderingOpen: false,
      orderingStatusReason: error instanceof Error ? error.message : 'Failed to fetch menu',
      failed: true,
      deliveryConfig: {
        enabled: false,
        locationPickerEnabled: false,
      },
    };
  }
}
