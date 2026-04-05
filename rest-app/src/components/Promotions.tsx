
'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useBranch } from '@/context/BranchContext';
import { MenuItem } from '@/types';

const DRINK_KEYWORDS = [
  'water', 'malt', 'coke', 'fanta', 'sprite', 'sobolo', 'tampico',
  'alvaro', 'lemonade', 'juice', 'beverage', 'blue skies', 'don simon',
  'rockies', 'zest', 'yogurt', 'cake', 'donut', 'sausage roll', 'samosa',
  'banana bread', 'beef bread', 'rock bun',
];
const isDrink = (name: string) => {
  const n = name.toLowerCase();
  return DRINK_KEYWORDS.some((k) => n.includes(k));
};

export default function Promotions() {
  const { addToCart } = useCart();
  const { selectedBranch } = useBranch();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedBranch) { setItems([]); return; }
    setLoading(true);
    fetch(`/api/menu?storeID=${selectedBranch.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.menu?.length > 0) {
          const food = data.menu.filter(
            (m: any) =>
              m.image && m.image !== '' &&
              m.price > 0 &&
              !m.name.toUpperCase().includes('EXTRA') &&
              !isDrink(m.name)
          );
          setItems(food.slice(0, 8));
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, [selectedBranch]);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === 'right' ? 260 : -260, behavior: 'smooth' });
  };

  if (!selectedBranch || (!loading && items.length === 0)) return null;

  return (
    <section style={{ paddingBlock: '60px 0' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div>
            <p className="section-subtitle label-2" style={{ marginBottom: '4px' }}>Limited Time</p>
            <h2 className="headline-2">Promotions</h2>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => scroll('left')}
              aria-label="Previous"
              style={{
                width: 38, height: 38, borderRadius: '50%',
                border: '1px solid var(--gold-crayola)',
                background: 'transparent',
                color: 'var(--gold-crayola)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontSize: 18,
              }}
            >&#8592;</button>
            <button
              onClick={() => scroll('right')}
              aria-label="Next"
              style={{
                width: 38, height: 38, borderRadius: '50%',
                border: '1px solid var(--gold-crayola)',
                background: 'transparent',
                color: 'var(--gold-crayola)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontSize: 18,
              }}
            >&#8594;</button>
          </div>
        </div>

        {/* Scroll Rail */}
        {loading ? (
          <div style={{ display: 'flex', gap: 16 }}>
            {[1, 2].map((i) => (
              <div key={i} style={{ minWidth: 240, borderRadius: 16, overflow: 'hidden', background: 'rgba(255,255,255,0.05)', flexShrink: 0 }}>
                <div style={{ height: 180, background: 'rgba(255,255,255,0.08)' }} />
                <div style={{ padding: 16 }}>
                  <div style={{ height: 14, background: 'rgba(255,255,255,0.08)', borderRadius: 8, marginBottom: 10, width: '70%' }} />
                  <div style={{ height: 10, background: 'rgba(255,255,255,0.05)', borderRadius: 8, width: '40%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            ref={scrollRef}
            style={{
              display: 'flex',
              gap: 16,
              overflowX: 'auto',
              scrollbarWidth: 'none',
              paddingBottom: 8,
            }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  minWidth: 240,
                  maxWidth: 260,
                  flexShrink: 0,
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: 'var(--smoky-black-2, #1a1a1a)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  position: 'relative',
                }}
              >
                {/* Promo badge */}
                <div style={{
                  position: 'absolute', top: 12, right: 12, zIndex: 2,
                  background: 'var(--gold-crayola, #e4b452)',
                  color: '#000', fontWeight: 700, fontSize: 12,
                  padding: '3px 10px', borderRadius: 20,
                }}>-15%</div>

                {/* Image */}
                <div style={{ position: 'relative', width: '100%', aspectRatio: '4/3', background: '#111' }}>
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="img-cover"
                    style={{ objectFit: 'cover' }}
                    sizes="260px"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>

                {/* Info */}
                <div style={{ padding: '14px 16px' }}>
                  <h3 className="title-3" style={{ marginBottom: 8, lineHeight: 1.3 }}>{item.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className="label-1" style={{ color: 'var(--quick-silver)' }}>
                      ⭐ 4.5 Excellent
                    </span>
                    <span
                      className="span"
                      style={{
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: 20,
                        padding: '3px 12px',
                        fontWeight: 700,
                        fontSize: 13,
                        color: 'var(--gold-crayola)',
                      }}
                    >
                      GHC {item.price.toFixed(0)}
                    </span>
                  </div>
                  <button
                    onClick={() => selectedBranch && addToCart(item, selectedBranch.id, selectedBranch.name)}
                    className="btn-text hover-underline label-2"
                    style={{ marginTop: 12, color: 'var(--gold-crayola)', display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    Add to Cart <span>&#8594;</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
