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
              {/* Background Image */}
              <div className="absolute inset-0 w-full h-full">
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

              {/* Content */}
              <div className="relative z-10 flex items-center justify-center h-full pt-20 sm:pt-24">
                <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
                  <div className="max-w-2xl">
                    {/* Subtitle */}
                    <div className="mb-4">
                      <span className="inline-block px-4 py-2 text-sm font-semibold text-white bg-blue/80 backdrop-blur-sm rounded-full uppercase tracking-wider">
                        {slide.subtitle}
                      </span>
                    </div>

                    {/* Main Title */}
                    <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
                      {slide.title}
                    </h1>

                    {/* Description */}
                    <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-xl leading-relaxed">
                      {slide.description}
                    </p>

                    {/* CTA Button */}
                    <div className="flex flex-col sm:flex-row gap-4">
                      <Link
                        href={slide.buttonLink}
                        className="inline-flex items-center justify-center font-semibold text-white text-base sm:text-lg rounded-md bg-blue hover:bg-blue/90 py-4 px-8 ease-out duration-200 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl"
                      >
                        {slide.buttonText}
                        <svg
                          className="ml-2 w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 7l5 5m0 0l-5 5m5-5H6"
                          />
                        </svg>
                      </Link>
                      <Link
                        href="/contact"
                        className="inline-flex items-center justify-center font-semibold text-white text-base sm:text-lg rounded-md bg-transparent border-2 border-white hover:bg-white/10 py-4 px-8 ease-out duration-200 transition-all"
                      >
                        Contact Us
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom Styles for Swiper */}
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
          background: white;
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
          color: white;
          background: rgba(255, 255, 255, 0.1);
          width: 50px;
          height: 50px;
          border-radius: 50%;
          backdrop-filter: blur(10px);
          transition: all 0.3s;
        }
        .hero-fullscreen-slider .swiper-button-next:hover,
        .hero-fullscreen-slider .swiper-button-prev:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: scale(1.1);
        }
        .hero-fullscreen-slider .swiper-button-next::after,
        .hero-fullscreen-slider .swiper-button-prev::after {
          font-size: 20px;
          font-weight: bold;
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
