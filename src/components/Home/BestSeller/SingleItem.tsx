"use client";
import React from "react";
import { Product } from "@/types/product";
import Image from "next/image";
import Link from "next/link";

const SingleItem = ({ item }: { item: Product }) => {
  const productUrl = `/shop-details?id=${item.id}`;

  return (
    <div className="group">
      <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300">
        {/* Image Section */}
        <div className="relative h-[220px] sm:h-[260px] w-full overflow-hidden bg-gray-50">
          {item.imgs?.previews?.[0] ? (
            <Image 
              src={item.imgs.previews[0]} 
              alt={item.title} 
              width={400} 
              height={260}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-green-50 to-gray-100">
              <span className="text-6xl">🍽️</span>
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="px-5 py-5">
          <div className="flex items-center gap-1 mb-2">
            {[...Array(5)].map((_, i) => (
              <svg key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            ))}
          </div>

          <h3 className="font-semibold text-base text-gray-900 mb-2 line-clamp-1" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Link href={productUrl} className="hover:text-green-600 transition-colors">
              {item.title}
            </Link>
          </h3>

          <div className="flex items-center justify-between">
            <span className="font-bold text-lg text-green-600" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              GHC {item.discountedPrice.toFixed(2)}
            </span>
            <Link href={productUrl} className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center text-green-600 hover:bg-green-600 hover:text-white transition-all duration-300">
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleItem;
