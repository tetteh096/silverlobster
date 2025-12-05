'use client';

import Image from 'next/image';
import { menuItems, getCurrency } from '@/data/menu';
import { useCart } from '@/context/CartContext';

export default function Menu() {
  const { addToCart } = useCart();
  const currency = getCurrency();

  return (
    <section className="section menu" aria-label="menu-label" id="menu">
      <div className="container">
        <p className="section-subtitle text-center label-2">Special Selection</p>

        <h2 className="headline-1 section-title text-center">Delicious Menu</h2>

        <ul className="grid-list">
          {menuItems.map((item) => (
            <li key={item.id}>
              <div className="menu-card hover:card">
                <figure className="card-banner img-holder" style={{ '--width': 100, '--height': 100 } as any}>
                  <Image 
                    src={item.image} 
                    width={100} 
                    height={100} 
                    loading="lazy" 
                    alt={item.name}
                    className="img-cover"
                  />
                </figure>

                <div>
                  <div className="title-wrapper">
                    <h3 className="title-3">
                      <span className="card-title">{item.name}</span>
                    </h3>

                    {item.badge && (
                      <span className="badge label-1">{item.badge}</span>
                    )}

                    <span className="span title-2">{currency}{item.price.toFixed(2)}</span>
                  </div>

                  <p className="card-text label-1">
                    {item.description}
                  </p>

                  {/* Add to Cart Button */}
                  <button
                    onClick={() => addToCart(item)}
                    className="btn-text hover-underline label-2"
                    style={{ 
                      marginTop: '15px', 
                      display: 'inline-block',
                      color: 'var(--gold-crayola)'
                    }}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <p className="menu-text text-center">
          Open daily from <span className="span">8:00 AM</span> to <span className="span">10:00 PM</span>
        </p>

        <Image 
          src="/images/shape-5.png" 
          width={921} 
          height={1036} 
          loading="lazy" 
          alt="shape"
          className="shape shape-2 move-anim"
        />
        <Image 
          src="/images/shape-6.png" 
          width={343} 
          height={345} 
          loading="lazy" 
          alt="shape"
          className="shape shape-3 move-anim"
        />
      </div>
    </section>
  );
}
