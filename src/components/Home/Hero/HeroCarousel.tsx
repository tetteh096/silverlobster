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

const heroSlides = [
  {
    id: 1,
    title: "Welcome to KNUST's\nHome of Healthy\nand Tasty Food",
    subtitle: "Silver Lobster Restaurant",
    description: "Authentic home-style cuisine — fresh ingredients, bold flavors, delivered to your door",
    image: "/images/top-view-vegetable-soup-with-meat-inside-plate-grey.jpg",
    buttonText: "Order Now",
    buttonLink: "/shop-with-sidebar",
  },
  {
    id: 2,
    title: "Taste the Best\nof Our Menu",
    subtitle: "Made Fresh Daily",
    description: "From jollof to banku, every dish is prepared with love and tradition",
    image: "/010bc9e0ebcdebfa3dfb2a7ff0ea4615.jpg",
    buttonText: "View Menu",
    buttonLink: "/shop-with-sidebar",
  },
  {
    id: 3,
    title: "Flavors That\nFeel Like Home",
    subtitle: "Quality & Tradition",
    description: "Discover a wide variety of dishes to satisfy every craving",
    image: "/images/delicious-brazilian-food-composition-with-copy-space.jpg",
    buttonText: "Explore Menu",
    buttonLink: "/shop-with-sidebar",
  },
];

const HeroCarousel = () => {
  return (
    <div className="relative w-full hero-slider-container">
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
        className="hero-main-slider"
        loop={true}
      >
        {heroSlides.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div className="relative w-full h-full">
              {/* Background Image */}
              <div className="slider-bg absolute inset-0 w-full h-full">
                <Image
                  src={slide.image}
                  alt={
                    slide.id === 1
                      ? "Affordable food in KNUST at Silver Lobster Restaurant — healthy tasty home-style meals"
                      : slide.title.replace(/\n/g, " ")
                  }
                  fill
                  className="object-cover"
                  priority={slide.id === 1}
                  sizes="100vw"
                />
                <div className="absolute inset-0 hero-overlay"></div>
              </div>

              {/* Content */}
              <div className="relative z-10 w-full h-full flex items-center justify-center text-center hero-content-pad">
                <div className="max-w-[800px] w-full px-5 sm:px-8">
                  <p className="hero-subtitle slider-reveal">
                    {slide.subtitle}
                  </p>

                  <h1 className="hero-main-title slider-reveal">
                    {slide.title.split('\n').map((line, i) => (
                      <span key={i}>
                        {line}
                        {i < slide.title.split('\n').length - 1 && <br />}
                      </span>
                    ))}
                  </h1>

                  <p className="hero-desc slider-reveal">
                    {slide.description}
                  </p>

                  <div className="hero-cta-group slider-reveal">
                    <Link
                      href={slide.buttonLink}
                      className="hero-cta-btn"
                    >
                      {slide.buttonText}
                    </Link>
                    <Link
                      href="/shop-with-sidebar"
                      className="hero-cta-btn hero-cta-btn--secondary"
                      title="Affordable food in KNUST — browse our menu"
                    >
                      Affordable Food
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <style jsx global>{`
        .hero-slider-container {
          height: 85vh;
          min-height: 480px;
          max-height: 700px;
        }
        @media (min-width: 640px) {
          .hero-slider-container { height: 90vh; min-height: 550px; max-height: 800px; }
        }
        @media (min-width: 1024px) {
          .hero-slider-container { height: 100vh; min-height: 600px; max-height: 920px; }
        }

        .hero-content-pad { padding-top: 80px; padding-bottom: 60px; }
        @media (min-width: 640px) {
          .hero-content-pad { padding-top: 100px; padding-bottom: 80px; }
        }

        .hero-main-slider { height: 100%; }
        .hero-main-slider .swiper-slide { height: 100%; }

        .hero-overlay {
          background: linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.5) 50%, rgba(0,0,0,0.7) 100%);
        }

        .hero-subtitle {
          font-family: 'Montserrat', sans-serif;
          font-weight: 600;
          font-size: 0.75rem;
          letter-spacing: 0.35em;
          text-transform: uppercase;
          color: #F8D7A1;
          margin-bottom: 16px;
        }
        @media (min-width: 640px) { .hero-subtitle { font-size: 0.875rem; margin-bottom: 20px; } }
        @media (min-width: 1024px) { .hero-subtitle { font-size: 1rem; } }

        .hero-main-title {
          font-family: 'Montserrat', sans-serif;
          font-weight: 800;
          font-size: clamp(1.75rem, 5vw + 0.5rem, 4rem);
          line-height: 1.15;
          color: #ffffff;
          margin-bottom: 16px;
          text-shadow: 0 2px 20px rgba(0,0,0,0.3);
        }
        @media (min-width: 640px) { .hero-main-title { margin-bottom: 20px; } }
        @media (min-width: 1024px) { .hero-main-title { font-size: clamp(2.5rem, 4vw + 1rem, 4.5rem); margin-bottom: 24px; } }

        .hero-desc {
          font-family: 'DM Sans', sans-serif;
          font-weight: 400;
          font-size: 0.9rem;
          line-height: 1.6;
          color: rgba(255,255,255,0.85);
          max-width: 520px;
          margin: 0 auto 28px;
        }
        @media (min-width: 640px) { .hero-desc { font-size: 1.05rem; margin-bottom: 36px; } }
        @media (min-width: 1024px) { .hero-desc { font-size: 1.15rem; } }

        .hero-cta-group {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }
        @media (min-width: 640px) { .hero-cta-group { gap: 16px; } }

        .hero-cta-btn {
          display: inline-block;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          font-size: 0.85rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: #1a1a1a;
          background: linear-gradient(135deg, #4ade80 0%, #22c55e 50%, #16a34a 100%);
          padding: 14px 40px;
          border-radius: 50px;
          text-decoration: none;
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgba(34,197,94,0.35);
          border: 2px solid transparent;
        }
        .hero-cta-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 28px rgba(34,197,94,0.5);
          background: linear-gradient(135deg, #86efac 0%, #4ade80 50%, #22c55e 100%);
        }
        .hero-cta-btn--secondary {
          color: #1a1a1a;
          background: #ffffff;
          border-color: #ffffff;
          box-shadow: 0 4px 20px rgba(0,0,0,0.25);
        }
        .hero-cta-btn--secondary:hover {
          color: #1a1a1a;
          background: #f3f4f6;
          border-color: #f3f4f6;
          box-shadow: 0 6px 28px rgba(0,0,0,0.35);
        }
        @media (min-width: 640px) { .hero-cta-btn { font-size: 0.9rem; padding: 16px 52px; } }

        .slider-bg {
          transform: scale(1.1);
          pointer-events: none;
          user-select: none;
        }
        .hero-main-slider .swiper-slide-active .slider-bg {
          animation: heroScale 7s linear forwards;
        }
        @keyframes heroScale { 0% { transform: scale(1.1); } 100% { transform: scale(1); } }

        .slider-reveal {
          transform: translateY(28px);
          opacity: 0;
        }
        .hero-main-slider .swiper-slide-active .slider-reveal {
          animation: heroReveal 1s ease-out forwards;
        }
        .hero-main-slider .swiper-slide-active .hero-subtitle { animation-delay: 0.3s; }
        .hero-main-slider .swiper-slide-active .hero-main-title { animation-delay: 0.6s; }
        .hero-main-slider .swiper-slide-active .hero-desc { animation-delay: 0.9s; }
        .hero-main-slider .swiper-slide-active .hero-cta-group { animation-delay: 1.2s; }
        @keyframes heroReveal {
          0% { transform: translateY(28px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }

        .hero-main-slider .swiper-pagination { bottom: 20px !important; }
        @media (min-width: 768px) { .hero-main-slider .swiper-pagination { bottom: 32px !important; } }
        .hero-main-slider .swiper-pagination-bullet {
          width: 10px; height: 10px; background: #ffffff; opacity: 0.4; transition: all 0.3s;
        }
        .hero-main-slider .swiper-pagination-bullet-active {
          opacity: 1; width: 28px; border-radius: 5px; background: #4ade80;
        }

        .hero-main-slider .swiper-button-next,
        .hero-main-slider .swiper-button-prev {
          color: #fff; background: rgba(255,255,255,0.1); backdrop-filter: blur(8px);
          width: 44px; height: 44px; border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.2); transition: all 0.3s;
        }
        .hero-main-slider .swiper-button-next:hover,
        .hero-main-slider .swiper-button-prev:hover {
          background: rgba(255,255,255,0.2); border-color: rgba(255,255,255,0.4);
        }
        .hero-main-slider .swiper-button-next::after,
        .hero-main-slider .swiper-button-prev::after {
          font-size: 1.2rem; font-weight: bold;
        }
        @media (max-width: 767px) {
          .hero-main-slider .swiper-button-next,
          .hero-main-slider .swiper-button-prev { display: none; }
        }
      `}</style>
    </div>
  );
};

export default HeroCarousel;
