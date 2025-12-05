'use client';

import { useCart } from '@/context/CartContext';
import { getCurrency } from '@/data/menu';
import Image from 'next/image';
import Link from 'next/link';

export default function CartSidebar() {
  const { cart, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, getCartTotal, getCartCount } = useCart();
  const currency = getCurrency();
  const total = getCartTotal();
  const count = getCartCount();

  return (
    <>
      {/* Backdrop */}
      <div
        className={`cart-backdrop ${isCartOpen ? 'cart-backdrop--open' : ''}`}
        onClick={() => setIsCartOpen(false)}
      />

      {/* Sidebar */}
      <div className={`cart-sidebar ${isCartOpen ? 'cart-sidebar--open' : ''}`}>
        {/* Header */}
        <div className="cart-header">
          <h2 className="headline-1">Your Cart ({count})</h2>
          <button
            onClick={() => setIsCartOpen(false)}
            className="cart-close-btn"
            aria-label="Close cart"
          >
            <ion-icon name="close-outline" style={{ fontSize: '24px' }}></ion-icon>
          </button>
        </div>

        {/* Cart Items */}
        <div className="cart-content">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon">
                <ion-icon name="bag-outline" style={{ fontSize: '40px', color: 'var(--quick-silver)' }}></ion-icon>
              </div>
              <p className="label-1" style={{ color: 'var(--quick-silver)', marginBottom: '16px' }}>Your cart is empty</p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="btn btn-primary"
              >
                <span className="text text-1">Continue Shopping</span>
                <span className="text text-2" aria-hidden="true">Continue Shopping</span>
              </button>
            </div>
          ) : (
            <div className="cart-items">
              {cart.map((item) => (
                <div key={item.id} className="cart-item">
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    {/* Image */}
                    <figure className="card-banner img-holder" style={{ '--width': 80, '--height': 80 } as any}>
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="img-cover"
                      />
                    </figure>

                    {/* Details */}
                    <div className="cart-item-details">
                      <div className="title-wrapper">
                        <h3 className="title-3 card-title">{item.name}</h3>
                        <span className="span title-2">{currency}{item.price.toFixed(2)}</span>
                      </div>

                      {/* Quantity Controls */}
                      <div className="cart-quantity-controls">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="cart-quantity-btn"
                        >
                          -
                        </button>
                        
                        <span className="cart-quantity-display">
                          {item.quantity}
                        </span>
                        
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="cart-quantity-btn"
                        >
                          +
                        </button>
                      </div>

                      <p className="cart-subtotal">
                        Subtotal: {currency}{(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="cart-remove-btn"
                      aria-label="Remove item"
                      title="Remove item"
                    >
                      <ion-icon name="trash-outline" style={{ fontSize: '20px' }}></ion-icon>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="cart-footer">
            {/* Order Summary */}
            <div className="cart-summary">
              <div className="cart-summary-row">
                <span className="body-2" style={{ color: 'var(--white)' }}>Subtotal:</span>
                <span className="body-2" style={{ color: 'var(--white)' }}>{currency}{total.toFixed(2)}</span>
              </div>
              <div className="cart-summary-row">
                <span className="body-2" style={{ color: 'var(--white)' }}>Delivery:</span>
                <span className="body-2" style={{ color: 'var(--gold-crayola)' }}>Free</span>
              </div>
              <div className="cart-summary-total">
                <span className="title-2" style={{ color: 'var(--white)' }}>Total:</span>
                <span className="headline-2" style={{ color: 'var(--gold-crayola)' }}>{currency}{total.toFixed(2)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="cart-actions">
              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="btn btn-secondary cart-action-btn"
              >
                <span className="text text-1">Proceed to Checkout</span>
                <span className="text text-2" aria-hidden="true">Proceed to Checkout</span>
              </Link>

              <button
                onClick={() => setIsCartOpen(false)}
                className="btn-text hover-underline label-2 cart-action-btn"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

