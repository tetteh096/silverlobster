'use client';

import { useCart } from '@/context/CartContext';

export default function FloatingCart() {
  const { cart, setIsCartOpen, getCartCount } = useCart();
  const cartCount = getCartCount();

  if (cartCount === 0) return null;

  return (
    <button
      onClick={() => setIsCartOpen(true)}
      className="fixed bottom-6 right-6 z-40 bg-gold-crayola text-smoky-black-1 p-4 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 group"
      style={{
        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
      }}
      aria-label="Open cart"
    >
      <div className="relative">
        <ion-icon 
          name="bag" 
          style={{ fontSize: '24px' }}
          className="group-hover:scale-110 transition-transform"
        ></ion-icon>
        
        {/* Cart Count Badge */}
        <span 
          className="absolute -top-2 -right-2 bg-smoky-black-1 text-gold-crayola text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center"
          style={{ fontSize: '11px' }}
        >
          {cartCount}
        </span>
      </div>
    </button>
  );
}
