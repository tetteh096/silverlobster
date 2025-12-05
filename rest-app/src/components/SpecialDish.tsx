'use client';

import Image from 'next/image';
import { useCart } from '@/context/CartContext';

export default function SpecialDish() {
  const { addToCart } = useCart();

  const specialDish = {
    id: 'special-1',
    name: 'Waakye Special',
    description: 'Our signature Waakye served with fried fish, gari, shito, spaghetti, boiled eggs, and plantain. A complete Ghanaian experience on one plate.',
    price: 65.00,
    originalPrice: 80.00,
    image: '/images/special-dish-banner.jpg',
    category: 'main' as const,
    badge: 'Special',
  };

  return (
    <section className="special-dish text-center" aria-labelledby="dish-label">
      <div className="special-dish-banner">
        <Image 
          src="/images/special-dish-banner.jpg" 
          width={940} 
          height={900} 
          loading="lazy" 
          alt="special dish"
          className="img-cover"
        />
      </div>

      <div className="special-dish-content bg-black-10">
        <div className="container">
          <Image src="/images/badge-1.png" width={28} height={41} loading="lazy" alt="badge" className="abs-img" />

          <p className="section-subtitle label-2">Special Dish</p>

          <h2 className="headline-1 section-title">Waakye Special</h2>

          <p className="section-text">
            Our signature Waakye served with fried fish, gari, shito, spaghetti, boiled eggs, and plantain. 
            A complete Ghanaian experience on one plate.
          </p>

          <div className="wrapper">
            <del className="del body-3">GH₵{specialDish.originalPrice.toFixed(2)}</del>
            <span className="span body-1">GH₵{specialDish.price.toFixed(2)}</span>
          </div>

          <button 
            onClick={() => addToCart(specialDish)}
            className="btn btn-primary"
          >
            <span className="text text-1">Add to Cart</span>
            <span className="text text-2" aria-hidden="true">Add to Cart</span>
          </button>
        </div>
      </div>

      <Image src="/images/shape-4.png" width={179} height={359} loading="lazy" alt="" className="shape shape-1" />
      <Image src="/images/shape-9.png" width={351} height={462} loading="lazy" alt="" className="shape shape-2" />
    </section>
  );
}

