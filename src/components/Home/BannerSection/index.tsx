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

const BannerSection = () => {
  return (
    <section className="overflow-hidden py-10 sm:py-14 bg-white">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {banners.map((banner) => (
            <Link
              key={banner.id}
              href={banner.href}
              className="group block relative rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
            >
              <div className="relative aspect-[4/3] sm:aspect-[5/3] bg-gray-2">
                <Image
                  src={banner.src}
                  alt={banner.alt}
                  fill
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BannerSection;
