import { SmartSaleProduct, MenuItem, Store, StoreRegistration } from '@/types/smartsale';

const BASE_URL = process.env.NEXT_PUBLIC_SMARTSALE_BASE_URL || 'https://sserp-webservices-staging-default-rtdb.firebaseio.com';
const ORGANIZATION_UUID = process.env.NEXT_PUBLIC_ORGANIZATION_UUID || '6c963bf1-86b8-45bf-b416-db5efaa465fe';

/**
 * Fetch all available store registrations
 */
export async function fetchStoreRegistrations(): Promise<StoreRegistration | null> {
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

/**
 * Transform store registrations to Store array
 */
export function transformStoreRegistrations(registrations: StoreRegistration): Store[] {
  return Object.entries(registrations)
    .map(([storeID, storeData]) => {
      // Generate binList from binCount if not provided
      const binCount = parseInt(storeData.inventory?.binCount || '0');
      const binList = storeData.inventory?.binList || 
        Array.from({ length: binCount }, (_, i) => `bin${i}`);
      
      return {
        id: storeID,
        name: storeID.replace(/sserp_/i, '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        contactInfo: storeData.contact_info,
        inventory: {
          ...storeData.inventory,
          binList,
        },
      };
    })
    .filter(store => {
      return true; // Show all stores
    });
}

/**
 * Fetch inventory from a specific bin
 */
export async function fetchInventoryBin(storeID: string, binID: string): Promise<Record<string, SmartSaleProduct> | null> {
  try {
    const url = `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/${storeID}/inventory/${binID}.json`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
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
  } catch (error) {
    console.error(`Failed to fetch inventory bin ${binID}:`, error);
    return null;
  }
}

/**
 * Fetch all inventory for a store (all bins)
 */
export async function fetchAllInventory(storeID: string, binList: string[]): Promise<(SmartSaleProduct & { _productId: string })[]> {
  try {
    // Fetch all bins in parallel
    const binPromises = binList.map(binID =>
      fetchInventoryBin(storeID, binID)
        .then(binData => {
          if (!binData) return [];
          return Object.entries(binData).map(([productId, product]) => ({
            ...product,
            _productId: productId, // Store the product ID
          })) as (SmartSaleProduct & { _productId: string })[];
        })
        .catch(() => [])
    );

    const binResults = await Promise.all(binPromises);
    const allProducts = binResults.flat();

    return allProducts;
  } catch (error) {
    console.error('Failed to fetch all inventory:', error);
    return [];
  }
}

/**
 * Transform SmartSale product to MenuItem
 */
export function transformProduct(
  product: SmartSaleProduct & { _productId?: string },
  productId: string
): MenuItem {
  // Enhanced category mapping - preserve original categories
  const categoryMap: Record<string, 'main' | 'sides' | 'drinks'> = {
    'FOOD': 'main',
    'Noodle': 'main',
    'Sides': 'sides',
    'Drinks': 'drinks',
    'Beverages': 'drinks',
    'Beverage': 'drinks',
    'Side': 'sides',
    'Side Dish': 'sides',
    'Main': 'main',
    'Main Course': 'main',
    'LUNCH': 'main',
    'EVERYDAY MENU': 'main',
    'INGREDIENTS': 'sides',
    'STOCK': 'sides', // Stock items are usually sides/ingredients
  };

  const apiCategory = product.category || product.dept || '';
  const mappedCategory = categoryMap[apiCategory] || categoryMap[product.dept] || 'main';

  const price = parseFloat(product.price) || 0;
  const quantity = parseInt(product.qty) || 0;
  
  // Handle negative quantities (might indicate unlimited or special handling)
  const isOutOfStock = quantity <= 0;
  
  // Use original description, don't auto-generate "STOCK item" etc.
  // This prevents filtering issues - we'll filter by type/price instead
  const description = product.description || '';

  return {
    id: productId,
    name: product.name || 'Unnamed Product',
    description: description,
    price: price,
    image: product.picture && product.picture.trim() !== '' 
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
  const filtered = menuItems.filter(item => {
    // Filter out items with price 0 (most important - removes free items/ingredients)
    if (item.price === 0) {
      return false;
    }
    
    // Filter out SERVICE items (delivery locations, not food)
    // Check type field first
    if (item.type === 'SERVICE') {
      return false;
    }
    // Also check description for "SERVICE item" (case insensitive)
    if (item.description && item.description.trim().toUpperCase().includes('SERVICE')) {
      return false;
    }
    
    // Filter out RAW MATERIAL items (ingredients, not for sale)
    if (item.type === 'RAW MATERIAL') {
      return false;
    }
    if (item.description && item.description.trim().toUpperCase().includes('RAW MATERIAL')) {
      return false;
    }
    
    // Filter out delivery location items (they have "Delivery" in name)
    const nameUpper = item.name.toUpperCase();
    if (nameUpper.includes('DELIVERY') && item.type === 'SERVICE') {
      return false;
    }
    
    // Filter out "Unnamed Product" items
    if (item.name === 'Unnamed Product' || item.name.trim() === '') {
      return false;
    }
    
    // Keep items that are actual menu items (have price > 0 and are not excluded types)
    // Note: Items with description "STOCK item" but price > 0 are KEPT (they're actual menu items)
    return true;
  });
  
  console.log(`🔍 Filtering: ${menuItems.length} items → ${filtered.length} items (removed ${menuItems.length - filtered.length})`);
  
  return filtered;
}

/**
 * Fetch complete menu for a store
 */
export async function fetchBranchMenu(storeID: string): Promise<MenuItem[]> {
  try {
    // First, get store registrations to get bin list
    const registrations = await fetchStoreRegistrations();
    
    if (!registrations || !registrations[storeID]) {
      throw new Error(`Store ${storeID} not found`);
    }

    const storeData = registrations[storeID];
    
    // Generate binList from binCount if not provided
    const binCount = parseInt(storeData.inventory?.binCount || '0');
    const binList = storeData.inventory?.binList || 
      Array.from({ length: binCount }, (_, i) => `bin${i}`);

    if (binList.length === 0) {
      console.warn(`No bins found for store ${storeID}`);
      return [];
    }

    console.log(`Fetching menu for ${storeID}: ${binList.length} bins`);

    // Fetch all inventory
    const products = await fetchAllInventory(storeID, binList);

    // Transform products to menu items
    const menuItems = products
      .map(product => {
        const productId = product._productId;
        if (!productId) return null;
        return transformProduct(product, productId);
      })
      .filter((item): item is MenuItem => item !== null);

    // Filter and streamline menu items (remove SERVICE, RAW MATERIAL, STOCK items, etc.)
    const filteredMenuItems = filterMenuItems(menuItems);

    console.log(`📊 Filtered menu: ${filteredMenuItems.length} items (from ${menuItems.length} total)`);

    return filteredMenuItems;
  } catch (error) {
    console.error('Failed to fetch branch menu:', error);
    return [];
  }
}
