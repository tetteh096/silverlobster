"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation, EffectFade } from "swiper/modules";
import Link from "next/link";

// Import Swiper styles
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/effect-fade";

import Image from "next/image";

// Hero slide data - textPosition: "left" | "center" | "right" places text in the image's copy space
const heroSlides = [
  {
    id: 1,
    title: "Delicious Food",
    subtitle: "Traditional & Authentic",
    description: "Experience the finest dining with our carefully crafted menu",
    image: "/images/top-view-vegetable-soup-with-meat-inside-plate-grey.jpg",
    buttonText: "Order Now",
    buttonLink: "/shop-with-sidebar",
    overlay: "rgba(0, 0, 0, 0.5)",
    textPosition: "right" as const,
  },
  {
    id: 2,
    title: "Amazing Taste",
    subtitle: "Made to Order",
    description: "Enjoy fresh ingredients prepared with passion and expertise",
    image: "/010bc9e0ebcdebfa3dfb2a7ff0ea4615.jpg",
    buttonText: "View Menu",
    buttonLink: "/shop-with-sidebar",
    overlay: "rgba(0, 0, 0, 0.5)",
    textPosition: "center" as const,
  },
  {
    id: 3,
    title: "Delicious & Fresh",
    subtitle: "Quality & Flavor",
    description: "Discover a wide variety of dishes to satisfy every palate.",
    image: "/images/delicious-brazilian-food-composition-with-copy-space.jpg",
    buttonText: "Explore Menu",
    buttonLink: "/shop-with-sidebar",
    overlay: "rgba(0, 0, 0, 0.4)",
    textPosition: "left" as const,
  },
];

const HeroCarousel = () => {
  return (
    <div className="relative w-full hero-slider-mobile" style={{ marginTop: "0" }}>
      <Swiper
        spaceBetween={0}
        centeredSlides={true}
        autoplay={{
          delay: 6000,
          disableOnInteraction: false,
        }}
        speed={1000}
        effect="fade"
        fadeEffect={{
          crossFade: true,
        }}
        pagination={{
          clickable: true,
          dynamicBullets: true,
        }}
        navigation={true}
        modules={[Autoplay, Pagination, Navigation, EffectFade]}
        className="hero-fullscreen-slider"
        loop={true}
      >
        {heroSlides.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div className="relative w-full h-full">
              {/* Background Image - object-contain on mobile (no crop), object-cover on desktop */}
              <div className="slider-bg absolute inset-0 w-full h-full bg-gray-900">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  className="object-cover hero-slide-image max-md:!object-contain max-md:!object-center"
                  priority={slide.id === 1}
                  sizes="100vw"
                />
                {/* Dark Overlay - lighter on mobile so image is visible */}
                <div
                  className="absolute inset-0 hero-slide-overlay"
                  style={{ backgroundColor: slide.overlay }}
                ></div>
              </div>

              {/* Content - same position on mobile and desktop: first=right, second=center, third=left */}
              <div
                className={`relative z-10 w-full h-full flex items-center hero-content-mobile ${
                  slide.textPosition === "right"
                    ? "justify-end text-right"
                    : slide.textPosition === "left"
                    ? "justify-start text-left"
                    : "justify-center text-center"
                }`}
              >
                <div className={`max-w-[1170px] w-full px-4 sm:px-8 xl:px-0 max-md:px-5 ${
                  slide.textPosition === "right" ? "ml-auto pl-4 md:pl-8 xl:pr-16" : slide.textPosition === "left" ? "mr-auto pr-4 md:pr-8 xl:pl-16" : "mx-auto"
                }`}>
                  {/* Subtitle - Restaurant Style with Animation */}
                  <p className="label-2 section-subtitle slider-reveal mb-2 sm:mb-4 text-xs sm:text-sm" style={{ 
                    color: 'var(--gold-crayola)', 
                    fontWeight: 'var(--weight-bold)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.4em',
                    fontFamily: 'var(--fontFamily-dm_sans)',
                    fontSize: '1.2rem',
                    animationDelay: '500ms'
                  }}>
                    {slide.subtitle}
                  </p>

                  {/* Main Title - Responsive size for mobile */}
                  <h1 className="display-1 hero-title slider-reveal mb-4 sm:mb-6" style={{
                    fontSize: 'clamp(1.75rem, 5vw + 1rem, calc(1.3rem + 6.7vw))',
                    lineHeight: '1.1em',
                    color: 'var(--white)',
                    fontFamily: 'var(--fontFamily-forum)',
                    fontWeight: 'var(--weight-regular)',
                    animationDelay: '1000ms'
                  }}>
                    {slide.title.split('\n').map((line, i) => (
                      <span key={i}>
                        {line}
                        {i === 0 && <br />}
                      </span>
                    ))}
                  </h1>

                  {/* Description - smaller on mobile */}
                  <p className="body-2 hero-text slider-reveal mb-6 sm:mb-10" style={{
                    fontSize: 'clamp(0.875rem, 2.5vw + 0.5rem, 2rem)',
                    lineHeight: '1.4em',
                    color: 'var(--white)',
                    fontFamily: 'var(--fontFamily-dm_sans)',
                    maxWidth: '100%',
                    marginTop: '6px',
                    marginBottom: '24px',
                    animationDelay: '1.5s'
                  }}>
                    {slide.description}
                  </p>

                  {/* CTA Button - Restaurant Style with Animation */}
                  <Link
                    href={slide.buttonLink}
                    className="btn btn-primary slider-reveal inline-block"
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
                      animationDelay: '2s'
                    }}
                  >
                    <span className="text text-1">{slide.buttonText}</span>
                    <span className="text text-2" aria-hidden="true" style={{
                      position: 'absolute',
                      top: '100%',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      minWidth: 'max-content',
                      color: 'var(--smoky-black-1)'
                    }}>{slide.buttonText}</span>
                  </Link>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom Styles for Swiper - Restaurant Theme with Animations */}
      <style jsx global>{`
        /* Mobile-first hero: fixed height so image isn't cut, no full viewport */
        .hero-slider-mobile {
          height: 65vh;
          min-height: 320px;
          max-height: 500px;
        }
        @media (min-width: 640px) {
          .hero-slider-mobile {
            height: 75vh;
            min-height: 420px;
            max-height: 700px;
          }
        }
        @media (min-width: 1024px) {
          .hero-slider-mobile {
            height: 100vh;
            min-height: 600px;
            max-height: 900px;
          }
        }
        .hero-content-mobile {
          padding-top: 48px;
          padding-bottom: 56px;
        }
        @media (min-width: 640px) {
          .hero-content-mobile {
            padding-top: 72px;
            padding-bottom: 72px;
          }
        }
        @media (min-width: 1024px) {
          .hero-content-mobile {
            padding-top: 100px;
            padding-bottom: 80px;
          }
        }
        .hero-fullscreen-slider {
          height: 100%;
        }
        .hero-fullscreen-slider .swiper-slide {
          height: 100%;
        }
        /* Mobile: image contained, no crop; desktop: cover */
        @media (max-width: 767px) {
          .hero-slide-image {
            object-fit: contain !important;
            object-position: center !important;
          }
          .hero-slide-overlay {
            background-color: rgba(0, 0, 0, 0.35) !important;
          }
          .slider-bg {
            transform: none !important;
            background: var(--eerie-black-1) !important;
          }
          .hero-fullscreen-slider .swiper-slide-active .slider-bg {
            animation: none !important;
          }
        }
        .hero-fullscreen-slider .swiper-pagination {
          bottom: 16px !important;
        }
        @media (min-width: 768px) {
          .hero-fullscreen-slider .swiper-pagination {
            bottom: 30px !important;
          }
        }
        .hero-fullscreen-slider .swiper-pagination-bullet {
          width: 12px;
          height: 12px;
          background: var(--gold-crayola);
          opacity: 0.5;
          transition: all 0.3s;
        }
        .hero-fullscreen-slider .swiper-pagination-bullet-active {
          opacity: 1;
          width: 30px;
          border-radius: 6px;
        }
        .hero-fullscreen-slider .swiper-button-next,
        .hero-fullscreen-slider .swiper-button-prev {
          color: var(--gold-crayola);
          background: transparent;
          width: 45px;
          height: 45px;
          border: 1px solid var(--gold-crayola);
          border-radius: 0;
          transform: rotate(45deg);
          transition: var(--transition-1);
        }
        .hero-fullscreen-slider .swiper-button-next:hover,
        .hero-fullscreen-slider .swiper-button-prev:hover {
          background: var(--gold-crayola);
          color: var(--black);
        }
        .hero-fullscreen-slider .swiper-button-next::after,
        .hero-fullscreen-slider .swiper-button-prev::after {
          font-size: 2.4rem;
          transform: rotate(-45deg);
        }
        
        /* Background Image Scale Animation */
        .slider-bg {
          transform: scale(1.15);
          pointer-events: none;
          user-select: none;
        }
        .hero-fullscreen-slider .swiper-slide-active .slider-bg {
          animation: smoothScale 7s linear forwards;
        }
        @keyframes smoothScale {
          0% { transform: scale(1.15); }
          100% { transform: scale(1); }
        }
        
        /* Text Reveal Animation */
        .slider-reveal {
          transform: translateY(30px);
          opacity: 0;
        }
        .hero-fullscreen-slider .swiper-slide-active .slider-reveal {
          animation: sliderReveal 1.5s ease-in-out forwards;
        }
        @keyframes sliderReveal {
          0% {
            transform: translateY(30px);
            opacity: 0;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        /* Button Hover Animation */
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
          transition: var(--transition-1);
        }
        .btn:hover .text-2 {
          top: 50%;
          transform: translate(-50%, -50%);
          transition: var(--transition-1);
        }
        
        @media (max-width: 768px) {
          .hero-fullscreen-slider .swiper-button-next,
          .hero-fullscreen-slider .swiper-button-prev {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default HeroCarousel;
