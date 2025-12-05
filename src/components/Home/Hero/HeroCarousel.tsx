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

// Hero slide data - Restaurant images
const heroSlides = [
  {
    id: 1,
    title: "Delicious Food Awaits You",
    subtitle: "Taste the Difference",
    description: "Experience our diverse selection of grilled specialties, savory stews, and traditional dishes made with passion",
    image: "/images/hero/hero1.jpg",
    buttonText: "Order Now",
    buttonLink: "/shop-with-sidebar",
    overlay: "rgba(0, 0, 0, 0.5)",
  },
  {
    id: 2,
    title: "Freshly Prepared, Served Hot",
    subtitle: "Made to Order",
    description: "Watch our chefs create delicious stir-fried dishes with premium seafood and noodles, cooked to perfection",
    image: "/images/hero/hero2.jpg",
    buttonText: "View Menu",
    buttonLink: "/shop-with-sidebar",
    overlay: "rgba(0, 0, 0, 0.5)",
  },
  {
    id: 3,
    title: "Diverse Menu, Endless Choices",
    subtitle: "Something for Everyone",
    description: "From savory noodles to steamed dumplings, explore our wide variety of authentic dishes and flavors",
    image: "/images/hero/hero3.jpg",
    buttonText: "Explore Menu",
    buttonLink: "/shop-with-sidebar",
    overlay: "rgba(0, 0, 0, 0.5)",
  },
];

const HeroCarousel = () => {
  return (
    <div className="relative w-full" style={{ height: "100vh", minHeight: "600px", marginTop: "0" }}>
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
              {/* Background Image with Scale Animation */}
              <div className="slider-bg absolute inset-0 w-full h-full">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  className="object-cover"
                  priority={slide.id === 1}
                  sizes="100vw"
                />
                {/* Dark Overlay */}
                <div
                  className="absolute inset-0"
                  style={{ backgroundColor: slide.overlay }}
                ></div>
              </div>

              {/* Content - Centered with Grid */}
              <div className="relative z-10 w-full h-full flex items-center justify-center text-center" style={{ paddingTop: '100px' }}>
                <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
                  {/* Subtitle - Restaurant Style with Animation */}
                  <p className="label-2 section-subtitle slider-reveal mb-4" style={{ 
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

                  {/* Main Title - Elegant Display Font with Animation */}
                  <h1 className="display-1 hero-title slider-reveal mb-6" style={{
                    fontSize: 'calc(1.3rem + 6.7vw)',
                    lineHeight: '1em',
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

                  {/* Description with Animation */}
                  <p className="body-2 hero-text slider-reveal mb-10" style={{
                    fontSize: '2rem',
                    lineHeight: '1.4em',
                    color: 'var(--white)',
                    fontFamily: 'var(--fontFamily-dm_sans)',
                    maxWidth: '100%',
                    marginTop: '10px',
                    marginBottom: '40px',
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
        .hero-fullscreen-slider {
          height: 100%;
        }
        .hero-fullscreen-slider .swiper-slide {
          height: 100%;
        }
        .hero-fullscreen-slider .swiper-pagination {
          bottom: 30px !important;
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
