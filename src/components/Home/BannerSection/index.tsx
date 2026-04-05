"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";

const banners = [
  {
    id: 1,
    src: "/images/Banner-Category-1.png",
    alt: "Browse our menu",
    href: "/shop-with-sidebar",
    label: "Browse Menu",
  },
  {
    id: 2,
    src: "/images/Banner-Category-2.png",
    alt: "Special offers",
    href: "/shop-with-sidebar",
    label: "Special Offers",
  },
  {
    id: 3,
    src: "/images/Banner-Category-3.png",
    alt: "Fresh delivery",
    href: "/shop-with-sidebar",
    label: "Fresh Delivery",
  },
];

const BannerSection = () => {
  return (
    <section className="overflow-hidden py-8 sm:py-12" style={{ backgroundColor: '#f8f9fa' }}>
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {banners.map((banner) => (
            <Link
              key={banner.id}
              href={banner.href}
              className="group block relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500"
            >
              <div className="relative aspect-[5/3] bg-gray-100">
                <Image
                  src={banner.src}
                  alt={banner.alt}
                  fill
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                  <span className="text-white text-sm font-semibold px-3 py-1.5 rounded-full" 
                    style={{ backgroundColor: 'rgba(34, 197, 94, 0.9)', fontFamily: "'Montserrat', sans-serif" }}>
                    {banner.label}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BannerSection;
