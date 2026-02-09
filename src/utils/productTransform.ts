import { MenuItem } from '@/types/smartsale';
import { Product } from '@/types/product';

/**
 * Transform SmartSale MenuItem to Product format for shop components
 */
export function transformMenuItemToProduct(menuItem: MenuItem, index: number): Product & { 
  category?: string; 
  hasImage?: boolean;
  description?: string;
  sku?: string;
  quantityAvailable?: number;
  originalCategory?: string;
} {
  // Check if image exists and is valid
  const hasValidImage = menuItem.image && 
    menuItem.image.trim() !== '' && 
    menuItem.image !== '/images/placeholder.png' &&
    !menuItem.image.includes('undefined');
  
  // Use a default food image if no image provided, or hide image if invalid
  const imageUrl = hasValidImage 
    ? menuItem.image 
    : null; // Set to null to indicate no image

  return {
    id: parseInt(menuItem.id) || index + 1,
    title: menuItem.name,
    price: menuItem.price,
    discountedPrice: menuItem.price, // No discount for now, can be updated later
    reviews: 0, // Can be updated if reviews are available
    category: menuItem.category, // Store category for filtering
    description: menuItem.description, // Include description
    sku: menuItem.sku, // Include SKU
    quantityAvailable: menuItem.quantityAvailable, // Include quantity
    originalCategory: menuItem.originalCategory, // Store original category
    hasImage: hasValidImage || false,
    imgs: {
      thumbnails: imageUrl ? [imageUrl] : [],
      previews: imageUrl ? [imageUrl] : [],
    },
  };
}

/**
 * Transform array of MenuItems to Products
 */
export function transformMenuItemsToProducts(menuItems: MenuItem[]): Product[] {
  return menuItems.map((item, index) => transformMenuItemToProduct(item, index));
}

/**
 * Sort products - In Stock first, then Out of Stock
 * This improves UX by showing available items first
 */
export function sortProductsByStock(products: Product[]): Product[] {
  return products.sort((a, b) => {
    // Get stock status (in stock = qty > 0, out of stock = qty <= 0)
    const aInStock = (a.quantityAvailable !== undefined && a.quantityAvailable > 0) ? 1 : 0;
    const bInStock = (b.quantityAvailable !== undefined && b.quantityAvailable > 0) ? 1 : 0;
    
    // Sort: in stock items (1) first, then out of stock (0)
    return bInStock - aInStock;
  });
}
