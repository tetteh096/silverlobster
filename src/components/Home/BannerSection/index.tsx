"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

const banners = [
  {
    id: 1,
    src: "/images/Banner-Category-1.png",
    alt: "Browse our menu",
    href: "/shop-with-sidebar",
  },
  {
    id: 2,
    src: "/images/Banner-Category-2.png",
    alt: "Special offers",
    href: "/shop-with-sidebar",
  },
  {
    id: 3,
    src: "/images/Banner-Category-3.png",
    alt: "Fresh delivery",
    href: "/shop-with-sidebar",
  },
];

/** Mobile slide: full image visible (no crop), compact height */
const mobileSlideContent = (banner: (typeof banners)[0]) => (
  <Link
    href={banner.href}
    className="group block relative rounded-xl overflow-hidden shadow-md focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 bg-gray-100"
  >
    <div className="relative w-full h-[180px] sm:h-[200px] flex items-center justify-center">
      <Image
        src={banner.src}
        alt={banner.alt}
        fill
        className="object-contain w-full h-full group-hover:scale-[1.02] transition-transform duration-300"
        sizes="(max-width: 768px) 100vw, 33vw"
      />
    </div>
  </Link>
);

/** Desktop grid slide: cover fill */
const desktopSlideContent = (banner: (typeof banners)[0]) => (
  <Link
    href={banner.href}
    className="group block relative rounded-2xl overflow-hidden shadow-md hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 bg-gray-2"
  >
    <div className="relative aspect-[5/3] w-full">
      <Image
        src={banner.src}
        alt={banner.alt}
        fill
        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
        sizes="33vw"
      />
    </div>
  </Link>
);

const BannerSection = () => {
  return (
    <section className="overflow-hidden py-8 sm:py-12 md:py-14 bg-white">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-6 md:px-8 xl:px-0">
        {/* Mobile: auto-playing carousel - one full-width slide at a time */}
        <div className="md:hidden">
          <Swiper
            spaceBetween={16}
            slidesPerView={1}
            autoplay={{
              delay: 4000,
              disableOnInteraction: false,
            }}
            pagination={{
              clickable: true,
              bulletClass: "banner-bullet",
              bulletActiveClass: "banner-bullet-active",
            }}
            loop={true}
            modules={[Autoplay, Pagination]}
            className="banner-mobile-swiper pb-10"
          >
            {banners.map((banner) => (
              <SwiperSlide key={banner.id}>{mobileSlideContent(banner)}</SwiperSlide>
            ))}
          </Swiper>
          <style jsx global>{`
            .banner-mobile-swiper .swiper-pagination {
              bottom: 0 !important;
            }
            .banner-mobile-swiper .banner-bullet {
              width: 8px;
              height: 8px;
              background: #d1d5db;
              opacity: 1;
              transition: all 0.3s;
            }
            .banner-mobile-swiper .banner-bullet-active {
              width: 24px;
              border-radius: 4px;
              background: var(--gold-crayola, #d4a574);
            }
          `}</style>
        </div>

        {/* Desktop: 3-column grid */}
        <div className="hidden md:grid grid-cols-3 gap-6">
          {banners.map((banner) => (
            <div key={banner.id}>{desktopSlideContent(banner)}</div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BannerSection;
