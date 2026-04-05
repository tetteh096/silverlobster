"use client";
import React from "react";
import { Product } from "@/types/product";
import { addItemToWishlist } from "@/redux/features/wishlist-slice";
import { updateproductDetails } from "@/redux/features/product-details";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import Link from "next/link";
import Image from "next/image";

// Star Rating Component
const StarRating = ({ rating = 4.5 }: { rating?: number }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="flex items-center gap-0.5">
      {[...Array(fullStars)].map((_, i) => (
        <svg
          key={`full-${i}`}
          className="w-4 h-4 fill-[#FFD700]"
          viewBox="0 0 18 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M16.7906 6.72187L11.7 5.93438L9.39377 1.09688C9.22502 0.759375 8.77502 0.759375 8.60627 1.09688L6.30002 5.9625L1.23752 6.72187C0.871891 6.77812 0.731266 7.25625 1.01252 7.50938L4.69689 11.3063L3.82502 16.6219C3.76877 16.9875 4.13439 17.2969 4.47189 17.0719L9.05627 14.5687L13.6125 17.0719C13.9219 17.2406 14.3156 16.9594 14.2313 16.6219L13.3594 11.3063L17.0438 7.50938C17.2688 7.25625 17.1563 6.77812 16.7906 6.72187Z"
            fill="currentColor"
          />
        </svg>
      ))}
      {hasHalfStar && (
        <svg
          className="w-4 h-4 fill-[#FFD700]"
          viewBox="0 0 18 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="half">
              <stop offset="50%" stopColor="#FFD700" />
              <stop offset="50%" stopColor="transparent" />
            </linearGradient>
          </defs>
          <path
            d="M16.7906 6.72187L11.7 5.93438L9.39377 1.09688C9.22502 0.759375 8.77502 0.759375 8.60627 1.09688L6.30002 5.9625L1.23752 6.72187C0.871891 6.77812 0.731266 7.25625 1.01252 7.50938L4.69689 11.3063L3.82502 16.6219C3.76877 16.9875 4.13439 17.2969 4.47189 17.0719L9.05627 14.5687L13.6125 17.0719C13.9219 17.2406 14.3156 16.9594 14.2313 16.6219L13.3594 11.3063L17.0438 7.50938C17.2688 7.25625 17.1563 6.77812 16.7906 6.72187Z"
            fill="url(#half)"
          />
        </svg>
      )}
      {[...Array(emptyStars)].map((_, i) => (
        <svg
          key={`empty-${i}`}
          className="w-4 h-4 fill-gray-300"
          viewBox="0 0 18 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M16.7906 6.72187L11.7 5.93438L9.39377 1.09688C9.22502 0.759375 8.77502 0.759375 8.60627 1.09688L6.30002 5.9625L1.23752 6.72187C0.871891 6.77812 0.731266 7.25625 1.01252 7.50938L4.69689 11.3063L3.82502 16.6219C3.76877 16.9875 4.13439 17.2969 4.47189 17.0719L9.05627 14.5687L13.6125 17.0719C13.9219 17.2406 14.3156 16.9594 14.2313 16.6219L13.3594 11.3063L17.0438 7.50938C17.2688 7.25625 17.1563 6.77812 16.7906 6.72187Z"
            fill="currentColor"
          />
        </svg>
      ))}
    </div>
  );
};

const SingleGridItem = ({ item }: { item: Product }) => {
  const dispatch = useDispatch<AppDispatch>();

  // Check if item is out of stock
  const isOutOfStock = item.quantityAvailable !== undefined && item.quantityAvailable <= 0;

  const handleProductClick = () => {
    dispatch(updateproductDetails({ ...item }));
  };

  const hasImage = item.imgs?.previews?.[0] && item.imgs.previews[0].trim() !== '';
  const rating = (item as any).rating || 4.5;

  return (
    <div className="block h-full">
      <Link 
        href={`/shop-details?id=${item.id}`} 
        onClick={handleProductClick}
        className={`bg-white rounded-[32px] shadow-sm transition-all duration-500 p-3 sm:p-5 h-full border-2 border-[#F3F4F6] flex flex-col items-center gap-4 relative overflow-hidden ${
          isOutOfStock 
            ? 'opacity-70 grayscale-0 cursor-not-allowed select-none bg-gray-50' 
            : 'hover:shadow-[0_20px_50px_rgba(0,0,0,0.08)] hover:-translate-y-2 cursor-pointer group active:scale-[0.98]'
        }`}
      >
        {/* Rectangular image container */}
        <div className="flex-shrink-0 w-full relative">
          <div className="relative w-full aspect-square flex items-center justify-center p-1">
            {/* Inner container with image */}
            <div className={`relative w-full h-full rounded-[24px] overflow-hidden bg-[#F9FAFB] z-10 ${isOutOfStock ? 'border-2 border-gray-200' : 'border-2 border-transparent'}`}>
              {hasImage ? (
                <Image 
                  src={item.imgs.previews[0]} 
                  alt={item.title} 
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
                  sizes="(max-width: 768px) 50vw, 300px"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 opacity-30">
                   <svg className="w-12 h-12 text-[#16a34a]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                  </svg>
                </div>
              )}

              {/* Glassmorphic Overlay on hover */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 z-10 transition-colors duration-500"></div>

              {/* OUT OF STOCK BANNER */}
              {isOutOfStock && (
                <div className="absolute inset-0 bg-[#16a34a]/60 backdrop-blur-[2px] flex items-center justify-center z-[25] p-4 text-center">
                  <div className="bg-white text-[#16a34a] px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl transform -rotate-2">
                    Temporarily Out
                  </div>
                </div>
              )}


            </div>
          </div>
        </div>

        {/* Product Info */}
        <div className="flex-1 flex flex-col gap-2 w-full text-center sm:text-left px-1">
          <div className="space-y-1">
            <span className="text-[10px] font-black text-[#D4AF37]/60 uppercase tracking-[0.2em] block">Silver Lobster Chef's Choice</span>
            <h3 className={`font-black text-xl sm:text-2xl mb-1 transition-colors leading-tight line-clamp-2 ${isOutOfStock ? 'text-gray-400' : 'text-[#16a34a] group-hover:text-[#D4AF37]'}`}>
              {item.title}
            </h3>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
            <StarRating rating={rating} />
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Top Rated</span>
          </div>

          <div className="flex items-center justify-between mt-auto pt-4 border-t border-dashed border-gray-200 w-full group">
            <div className={`flex flex-col ${isOutOfStock ? 'text-gray-400' : 'text-[#16a34a]'}`}>
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-0.5">Price</span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold opacity-60">GHC</span>
                <span className="text-2xl font-black tracking-tighter">
                  {item.discountedPrice}
                </span>
              </div>
            </div>
            
            <div 
               className={`w-12 h-12 rounded-[18px] transition-all duration-500 flex items-center justify-center shadow-lg relative z-[5] ${
                 isOutOfStock 
                   ? 'bg-gray-100 text-gray-300' 
                   : 'bg-[#16a34a] group-hover:bg-[#D4AF37] text-white group-hover:shadow-[0_10px_25px_rgba(212,175,55,0.3)] group-hover:rounded-2xl transition-all'
               }`}
             >
               <svg className="w-5 h-5 transition-all duration-500 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                 <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
               </svg>
             </div>
          </div>
        </div>
      </Link>

    </div>
  );
};

export default SingleGridItem;
