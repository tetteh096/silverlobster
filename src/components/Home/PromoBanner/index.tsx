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
    <section 
      ref={sectionRef}
      className="overflow-hidden py-20"
      style={{ backgroundColor: 'var(--eerie-black-1)' }}
    >
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* Main Promo Banner - Sunday Special */}
        <div 
          className={`relative z-1 overflow-hidden rounded-lg py-12.5 lg:py-17.5 xl:py-22.5 px-4 sm:px-7.5 lg:px-14 xl:px-19 mb-7.5 min-h-[300px] lg:min-h-[400px] transition-all duration-1000 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
          style={{ 
            background: 'linear-gradient(135deg, hsla(210, 4%, 9%, 1) 0%, hsla(0, 3%, 7%, 1) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          <div className="max-w-[550px] w-full relative z-10">
            <span 
              className="block font-medium text-xl mb-3"
              style={{ 
                color: 'var(--gold-crayola)',
                fontFamily: 'var(--fontFamily-dm_sans)',
                textTransform: 'uppercase',
                letterSpacing: '0.2em'
              }}
            >
              This Sunday
            </span>

            <h2 
              className="font-bold text-xl lg:text-heading-4 xl:text-heading-3 mb-5"
              style={{ 
                color: 'var(--white)',
                fontFamily: 'var(--fontFamily-forum)',
                lineHeight: '1.2em'
              }}
            >
              Sunday Special
            </h2>

            <p 
              className="text-lg mb-6"
              style={{ 
                color: 'var(--quick-silver)',
                fontFamily: 'var(--fontFamily-dm_sans)',
                lineHeight: '1.6em'
              }}
            >
              Discover our refreshing selection of premium beverages and drinks. 
              Perfect for your weekend enjoyment with family and friends.
            </p>

            <Link
              href="/shop-with-sidebar"
              className="btn btn-primary inline-block"
              style={{
                color: 'var(--gold-crayola)',
                fontSize: '1.2rem',
                fontWeight: 'var(--weight-bold)',
                textTransform: 'uppercase',
                letterSpacing: '3px',
                border: '2px solid var(--gold-crayola)',
                padding: '12px 45px',
                position: 'relative',
                overflow: 'hidden',
                zIndex: 1,
                transition: 'var(--transition-2)',
                display: 'inline-block'
              }}
            >
              <span className="text text-1">Explore Menu</span>
              <span className="text text-2" aria-hidden="true" style={{
                position: 'absolute',
                top: '100%',
                left: '50%',
                transform: 'translateX(-50%)',
                minWidth: 'max-content',
                color: 'var(--smoky-black-1)'
              }}>Explore Menu</span>
            </Link>
          </div>

          <div 
            className={`absolute bottom-0 right-0 lg:right-8 xl:right-16 w-[200px] sm:w-[250px] lg:w-[320px] xl:w-[380px] h-[250px] sm:h-[300px] lg:h-[380px] xl:h-[450px] -z-0 transition-all duration-1000 ${
              isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-110'
            }`}
          >
            <Image
              src="/images/categories/drinks.jpg"
              alt="Sunday Special Drinks"
              fill
              className="object-contain"
              sizes="(max-width: 640px) 200px, (max-width: 1024px) 320px, 380px"
              loading="lazy"
            />
          </div>
        </div>

        <div className="grid gap-7.5 grid-cols-1 lg:grid-cols-2">
          {/* Traditional Specials Banner */}
          <div 
            className={`relative z-1 overflow-hidden rounded-lg py-8 xl:py-12 px-4 sm:px-7.5 xl:px-10 min-h-[200px] flex items-center transition-all duration-1000 delay-200 ${
              isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'
            }`}
            style={{ 
              backgroundColor: 'hsla(210, 4%, 9%, 1)',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            <div className="flex-1 text-right pr-4 sm:pr-6">
              <span 
                className="block text-base sm:text-lg mb-1.5 font-medium"
                style={{ color: 'var(--gold-crayola)' }}
              >
                Traditional Specials
              </span>

              <h2 
                className="font-bold text-lg sm:text-xl lg:text-heading-4 mb-2"
                style={{ 
                  color: 'var(--white)',
                  fontFamily: 'var(--fontFamily-forum)'
                }}
              >
                Authentic Flavors
              </h2>

              <p 
                className="font-semibold text-sm sm:text-custom-1 mb-4"
                style={{ color: 'var(--gold-crayola)' }}
              >
                Made Fresh Daily
              </p>

              <Link
                href="/shop-with-sidebar"
                className="btn btn-primary inline-block"
                style={{
                  color: 'var(--gold-crayola)',
                  fontSize: '1rem',
                  fontWeight: 'var(--weight-bold)',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  border: '2px solid var(--gold-crayola)',
                  padding: '10px 30px',
                  position: 'relative',
                  overflow: 'hidden',
                  zIndex: 1,
                  display: 'inline-block'
                }}
              >
                <span className="text text-1">Order Now</span>
                <span className="text text-2" aria-hidden="true" style={{
                  position: 'absolute',
                  top: '100%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  minWidth: 'max-content',
                  color: 'var(--smoky-black-1)'
                }}>Order Now</span>
              </Link>
            </div>

            <div 
              className={`relative w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 flex-shrink-0 transition-all duration-1000 delay-300 ${
                isVisible ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-90 rotate-12'
              }`}
            >
              <div className="absolute inset-0 rounded-full overflow-hidden shadow-lg ring-4" style={{ borderColor: 'var(--gold-crayola)' }}>
                <Image
                  src="/images/products/waakye.jpg"
                  alt="Traditional Specials"
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 96px, (max-width: 1024px) 112px, 128px"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Signature Dishes Banner */}
          <div 
            className={`relative z-1 overflow-hidden rounded-lg py-10 xl:py-16 px-4 sm:px-7.5 xl:px-10 min-h-[200px] transition-all duration-1000 delay-300 ${
              isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'
            }`}
            style={{ 
              backgroundColor: 'hsla(210, 4%, 9%, 1)',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            <div 
              className={`absolute top-1/2 -translate-y-1/2 right-3 sm:right-8.5 -z-1 w-[160px] sm:w-[180px] lg:w-[200px] h-[160px] sm:h-[180px] lg:h-[200px] transition-all duration-1000 delay-400 ${
                isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
              }`}
            >
              <Image
                src="/images/products/banku.webp"
                alt="Signature Dishes"
                fill
                className="object-contain rounded-lg"
                sizes="(max-width: 640px) 160px, (max-width: 1024px) 180px, 200px"
                loading="lazy"
              />
            </div>

            <div>
              <span 
                className="block text-lg mb-1.5"
                style={{ color: 'var(--gold-crayola)' }}
              >
                Signature Dishes
              </span>

              <h2 
                className="font-bold text-xl lg:text-heading-4 mb-2.5"
                style={{ 
                  color: 'var(--white)',
                  fontFamily: 'var(--fontFamily-forum)'
                }}
              >
                Traditional & <span style={{ color: 'var(--gold-crayola)' }}>Delicious</span>
              </h2>

              <p 
                className="max-w-[285px] text-custom-sm"
                style={{ color: 'var(--quick-silver)' }}
              >
                Our signature dishes made with fresh ingredients and authentic Ghanaian flavors.
              </p>

              <Link
                href="/shop-with-sidebar"
                className="btn btn-primary inline-block mt-7.5"
                style={{
                  color: 'var(--gold-crayola)',
                  fontSize: '1rem',
                  fontWeight: 'var(--weight-bold)',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  border: '2px solid var(--gold-crayola)',
                  padding: '10px 30px',
                  position: 'relative',
                  overflow: 'hidden',
                  zIndex: 1,
                  display: 'inline-block'
                }}
              >
                <span className="text text-1">Order Now</span>
                <span className="text text-2" aria-hidden="true" style={{
                  position: 'absolute',
                  top: '100%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  minWidth: 'max-content',
                  color: 'var(--smoky-black-1)'
                }}>Order Now</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Button Hover Animation Styles */}
      <style jsx global>{`
        .btn {
          display: inline-block;
        }
        .btn .text-1 {
          position: relative;
          display: inline-block;
          transition: var(--transition-1);
        }
        .btn .text-2 {
          position: absolute;
          top: 100%;
          left: 50%;
          transform: translateX(-50%);
          min-width: max-content;
          color: var(--smoky-black-1);
          transition: var(--transition-1);
        }
        .btn::before {
          content: "";
          position: absolute;
          bottom: 100%;
          left: 50%;
          transform: translateX(-50%);
          width: 200%;
          height: 200%;
          border-radius: 50%;
          background-color: var(--gold-crayola);
          transition: var(--transition-2);
          z-index: -1;
        }
        .btn:hover::before {
          bottom: -50%;
        }
        .btn:hover .text-1 {
          transform: translateY(-40px);
        }
        .btn:hover .text-2 {
          top: 50%;
          transform: translate(-50%, -50%);
        }
      `}</style>
    </section>
  );
};

export default PromoBanner;
