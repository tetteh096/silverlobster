'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { getCurrency } from '@/data/menu';
import { useCart } from '@/context/CartContext';
import { useBranch } from '@/context/BranchContext';
import { MenuItem } from '@/types';
import BranchSelector from './BranchSelector';

export default function Menu() {
  const { addToCart } = useCart();
  const { selectedBranch } = useBranch();
  const currency = getCurrency();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMenu() {
      if (!selectedBranch) {
        setMenuItems([]);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`/api/menu?storeID=${selectedBranch.id}`);
        const data = await response.json();

        if (data.success && data.menu) {
          console.log('✅ Menu loaded:', data.menu.length, 'items from', selectedBranch.name);
          setMenuItems(data.menu);
        } else {
          console.error('❌ Failed to load menu:', data);
          setError('Failed to load menu');
        }
      } catch (err) {
        console.error('Error loading menu:', err);
        setError('Failed to load menu. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    loadMenu();
  }, [selectedBranch]);

  if (!selectedBranch) {
    return (
      <section className="section menu" aria-label="menu-label" id="menu">
        <div className="container">
          <p className="section-subtitle text-center label-2">Special Selection</p>
          <h2 className="headline-1 section-title text-center">Delicious Menu</h2>
          <div style={{ marginTop: '3rem' }}>
            <BranchSelector inline={true} />
          </div>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="section menu" aria-label="menu-label" id="menu">
        <div className="container">
          <p className="section-subtitle text-center label-2">Special Selection</p>
          <h2 className="headline-1 section-title text-center">Delicious Menu</h2>
          <div className="text-center" style={{ padding: '3rem 0' }}>
            <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-quick-silver">Loading menu...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section menu" aria-label="menu-label" id="menu">
        <div className="container">
          <p className="section-subtitle text-center label-2">Special Selection</p>
          <h2 className="headline-1 section-title text-center">Delicious Menu</h2>
          <div className="text-center" style={{ padding: '3rem 0' }}>
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="btn btn-primary"
            >
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (menuItems.length === 0) {
    return (
      <section className="section menu" aria-label="menu-label" id="menu">
        <div className="container">
          <p className="section-subtitle text-center label-2">Special Selection</p>
          <h2 className="headline-1 section-title text-center">Delicious Menu</h2>
          <div className="text-center" style={{ padding: '3rem 0' }}>
            <p className="text-quick-silver">No items available at this branch</p>
          </div>
        </div>
      </section>
    );
  }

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
                    onError={(e) => {
                      // Fallback to placeholder if image fails to load
                      (e.target as HTMLImageElement).src = '/images/placeholder.png';
                    }}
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
                    onClick={() => {
                      if (!selectedBranch) {
                        alert('Please select a branch first');
                        return;
                      }
                      addToCart(item, selectedBranch.id, selectedBranch.name);
                    }}
                    className="btn-text hover-underline label-2"
                    disabled={item.badge === 'Out of Stock' || !selectedBranch}
                    style={{ 
                      marginTop: '15px', 
                      display: 'inline-block',
                      color: item.badge === 'Out of Stock' ? 'var(--quick-silver)' : 'var(--gold-crayola)',
                      opacity: item.badge === 'Out of Stock' ? 0.5 : 1,
                      cursor: item.badge === 'Out of Stock' ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {item.badge === 'Out of Stock' ? 'Out of Stock' : 'Add to Cart'}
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
