"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const PromoBanner = () => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  return (
    <section ref={sectionRef} className="overflow-hidden py-10 sm:py-16" style={{ backgroundColor: '#0f1923' }}>
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* Main Sunday Special */}
        <div className={`relative overflow-hidden rounded-3xl p-8 sm:p-12 lg:p-16 mb-6 min-h-[280px] lg:min-h-[360px] transition-all duration-1000 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
          style={{ background: 'linear-gradient(135deg, #1a2332 0%, #0d1821 100%)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div className="max-w-[520px] w-full relative z-10">
            <span className="inline-block text-xs sm:text-sm font-bold tracking-widest uppercase px-3 py-1 rounded-full mb-4"
              style={{ color: '#4ade80', backgroundColor: 'rgba(74,222,128,0.1)', fontFamily: "'Montserrat', sans-serif" }}>
              This Sunday
            </span>
            <h2 className="font-bold text-2xl sm:text-3xl lg:text-4xl text-white mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              Sunday Special
            </h2>
            <p className="text-base sm:text-lg mb-8 leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)' }}>
              Discover our refreshing selection of premium beverages and drinks. Perfect for your weekend enjoyment.
            </p>
            <Link href="/shop-with-sidebar" className="inline-block font-bold text-sm tracking-wide uppercase text-gray-900 py-3.5 px-10 rounded-full transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
              style={{ background: 'linear-gradient(135deg, #4ade80, #22c55e)', fontFamily: "'Montserrat', sans-serif" }}>
              Explore Menu
            </Link>
          </div>
          <div className={`absolute bottom-0 right-0 lg:right-8 w-[180px] sm:w-[240px] lg:w-[320px] h-[220px] sm:h-[280px] lg:h-[380px] transition-all duration-1000 ${
            isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-110'
          }`}>
            <Image src="/images/categories/drinks.jpg" alt="Sunday Special" fill className="object-contain" sizes="(max-width: 640px) 180px, (max-width: 1024px) 240px, 320px" loading="lazy" />
          </div>
        </div>

        <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
          {/* Traditional Specials */}
          <div className={`relative overflow-hidden rounded-3xl p-7 sm:p-10 flex items-center gap-6 transition-all duration-1000 delay-200 ${
            isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'
          }`}
            style={{ background: 'linear-gradient(135deg, #1a2332 0%, #0d1821 100%)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="flex-1">
              <span className="text-xs font-bold tracking-widest uppercase mb-2 block" style={{ color: '#F8D7A1', fontFamily: "'Montserrat', sans-serif" }}>
                Traditional Specials
              </span>
              <h3 className="font-bold text-xl sm:text-2xl text-white mb-1.5" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Authentic Flavors
              </h3>
              <p className="text-sm mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>Made Fresh Daily</p>
              <Link href="/shop-with-sidebar" className="inline-block font-bold text-xs tracking-wide uppercase text-gray-900 py-2.5 px-7 rounded-full"
                style={{ background: 'linear-gradient(135deg, #F8D7A1, #e6b980)', fontFamily: "'Montserrat', sans-serif" }}>
                Order Now
              </Link>
            </div>
            <div className={`relative w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 rounded-2xl overflow-hidden ring-2 ring-white/10 transition-all duration-700 delay-300 ${
              isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
            }`}>
              <Image src="/images/products/waakye.jpg" alt="Traditional Specials" fill className="object-cover" sizes="112px" loading="lazy" />
            </div>
          </div>

          {/* Signature Dishes */}
          <div className={`relative overflow-hidden rounded-3xl p-7 sm:p-10 transition-all duration-1000 delay-300 ${
            isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'
          }`}
            style={{ background: 'linear-gradient(135deg, #1a2332 0%, #0d1821 100%)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className={`absolute top-1/2 -translate-y-1/2 right-4 sm:right-8 w-[140px] sm:w-[170px] h-[140px] sm:h-[170px] transition-all duration-700 delay-400 ${
              isVisible ? 'opacity-30 scale-100' : 'opacity-0 scale-90'
            }`}>
              <Image src="/images/products/banku.webp" alt="Signature Dishes" fill className="object-contain rounded-lg" sizes="170px" loading="lazy" />
            </div>
            <div className="relative z-10">
              <span className="text-xs font-bold tracking-widest uppercase mb-2 block" style={{ color: '#F8D7A1', fontFamily: "'Montserrat', sans-serif" }}>
                Signature Dishes
              </span>
              <h3 className="font-bold text-xl sm:text-2xl text-white mb-1.5" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Traditional & <span style={{ color: '#4ade80' }}>Delicious</span>
              </h3>
              <p className="text-sm mb-5 max-w-[260px]" style={{ color: 'rgba(255,255,255,0.5)' }}>
                Our signature dishes made with fresh ingredients and authentic Ghanaian flavors.
              </p>
              <Link href="/shop-with-sidebar" className="inline-block font-bold text-xs tracking-wide uppercase text-gray-900 py-2.5 px-7 rounded-full"
                style={{ background: 'linear-gradient(135deg, #4ade80, #22c55e)', fontFamily: "'Montserrat', sans-serif" }}>
                Order Now
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;
