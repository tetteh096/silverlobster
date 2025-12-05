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
}

export interface OrderDetails {
  items: CartItem[];
  customerName: string;
  phone: string;
  location: string;
  deliveryNotes?: string;
  total: number;
}

