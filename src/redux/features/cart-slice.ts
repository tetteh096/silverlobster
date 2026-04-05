import { createSelector, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

type InitialState = {
  items: CartItem[];
};

export type SelectedExtra = {
  name: string;
  price: number;
  attributeIndex?: number; // Index in the attributes array
  optionIndex?: number; // Index of the selected option within the attribute
};

type CartItem = {
  id: number;
  title: string;
  price: number;
  discountedPrice: number;
  quantity: number;
  imgs?: {
    thumbnails: string[];
    previews: string[];
  };
  selectedExtras?: SelectedExtra[]; // Extras/attributes selected for this item
  orderType?: 'pickup' | 'delivery' | 'dine-in'; // Order type: pickup, delivery, or dine-in
};

const initialState: InitialState = {
  items: [],
};

export const cart = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItemToCart: (state, action: PayloadAction<CartItem>) => {
      const { id, title, price, quantity, discountedPrice, imgs, selectedExtras, orderType } =
        action.payload;
      
      // Check if item with same ID, same extras, and same order type already exists
      const existingItem = state.items.find((item) => {
        if (item.id !== id) return false;
        
        // Compare extras - if both have no extras or same extras, it's a match
        const itemExtras = JSON.stringify(item.selectedExtras || []);
        const newExtras = JSON.stringify(selectedExtras || []);
        const extrasMatch = itemExtras === newExtras;
        
        // Compare order type
        const orderTypeMatch = (item.orderType || 'delivery') === (orderType || 'delivery');
        
        return extrasMatch && orderTypeMatch;
      });

      if (existingItem) {
        // Same item with same extras and order type - just increase quantity
        existingItem.quantity += quantity;
      } else {
        // New item or same item with different extras/order type - add as new entry
        state.items.push({
          id,
          title,
          price,
          quantity,
          discountedPrice,
          imgs,
          selectedExtras: selectedExtras || undefined,
          orderType: orderType || 'delivery',
        });
      }
    },
    removeItemFromCart: (state, action: PayloadAction<CartItem>) => {
      const { id, selectedExtras, orderType } = action.payload;
      
      // Find the index of the first item that matches all criteria
      const itemIndex = state.items.findIndex((item) => {
        if (item.id !== id) return false;
        
        // Compare extras
        const itemExtras = JSON.stringify(item.selectedExtras || []);
        const newExtras = JSON.stringify(selectedExtras || []);
        if (itemExtras !== newExtras) return false;
        
        // Compare order type
        const itemOrderType = item.orderType || 'delivery';
        const newOrderType = orderType || 'delivery';
        return itemOrderType === newOrderType;
      });

      if (itemIndex !== -1) {
        state.items.splice(itemIndex, 1);
      }
    },
    updateCartItemQuantity: (
      state,
      action: PayloadAction<{ id: number; quantity: number }>
    ) => {
      const { id, quantity } = action.payload;
      const existingItem = state.items.find((item) => item.id === id);

      if (existingItem) {
        existingItem.quantity = quantity;
      }
    },

    removeAllItemsFromCart: (state) => {
      state.items = [];
    },
  },
});

export const selectCartItems = (state: RootState) => state.cartReducer.items;

export const selectTotalPrice = createSelector([selectCartItems], (items) => {
  return items.reduce((total, item) => {
    const basePrice = item.discountedPrice * item.quantity;
    const extrasPrice = (item.selectedExtras || []).reduce((extrasTotal, extra) => {
      return extrasTotal + (extra.price * item.quantity);
    }, 0);
    return total + basePrice + extrasPrice;
  }, 0);
});

export const {
  addItemToCart,
  removeItemFromCart,
  updateCartItemQuantity,
  removeAllItemsFromCart,
} = cart.actions;
export default cart.reducer;
