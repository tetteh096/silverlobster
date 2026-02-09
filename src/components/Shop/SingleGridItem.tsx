"use client";
import React from "react";
import { Product } from "@/types/product";
import { addItemToCart } from "@/redux/features/cart-slice";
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

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isOutOfStock) {
      alert('This item is currently out of stock');
      return;
    }

    dispatch(
      addItemToCart({
        ...item,
        quantity: 1,
      })
    );
  };

  const handleItemToWishList = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(
      addItemToWishlist({
        ...item,
        status: "available",
        quantity: 1,
      })
    );
  };

  const hasImage = item.imgs?.previews?.[0] && item.imgs.previews[0].trim() !== '';
  const rating = (item as any).rating || 4.5; // Default rating if not available

  return (
    <Link 
      href={`/shop-details?id=${item.id}`} 
      onClick={handleProductClick}
      className="block"
    >
      <div className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300 p-4 h-full cursor-pointer ${isOutOfStock ? 'opacity-60' : ''}`}>
        {/* Circular Image Container with Animated Dashed Border */}
        <div className="flex justify-center mb-4 relative">
          <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center">
            {/* Animated dashed border SVG - dashes move sequentially */}
            <svg 
              className="absolute inset-0 w-full h-full" 
              viewBox="0 0 144 144"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                transform: 'rotate(-90deg)', // Start from top
              }}
            >
              <circle
                cx="72"
                cy="72"
                r="70"
                fill="none"
                stroke="#000000"
                strokeWidth="2"
                strokeDasharray="10 10"
                strokeLinecap="round"
                style={{
                  strokeDashoffset: 0,
                  animation: 'dash-move 1.5s linear infinite',
                }}
              />
            </svg>
            
            {/* Inner container with image */}
            <div className="relative w-[calc(100%-8px)] h-[calc(100%-8px)] rounded-full overflow-hidden bg-gray-50 z-10">
              {hasImage ? (
                <Image 
                  src={item.imgs.previews[0]} 
                  alt={item.title} 
                  fill
                  className="object-cover"
                  sizes="144px"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>
            
            {/* Out of Stock Badge */}
            {isOutOfStock && (
              <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center z-20">
                <span className="bg-red-600 text-white px-3 py-1 rounded-full font-bold text-sm">
                  Out of Stock
                </span>
              </div>
            )}
            
            {/* Optional orange dot indicator */}
            {!isOutOfStock && (
              <div className="absolute top-2 right-2 w-3 h-3 bg-orange-500 rounded-full border-2 border-white z-20"></div>
            )}
          </div>
        </div>

        {/* Product Name */}
        <div className="text-center mb-2">
          <h3 className={`font-bold text-base sm:text-lg mb-2 hover:text-red-600 transition-colors ${isOutOfStock ? 'text-gray-400' : 'text-dark'}`}>
            {item.title}
          </h3>
        </div>

      {/* Star Rating */}
      <div className="flex items-center justify-center gap-1 mb-2">
        <StarRating rating={rating} />
      </div>

      {/* Price with Red Text */}
      <div className="text-center mb-4">
        <div className={`inline-block border-2 px-4 py-2.5 rounded-lg shadow-md ${isOutOfStock ? 'bg-gray-100 border-gray-300' : 'bg-white border-red-600'}`}>
          <span className={`text-xl sm:text-2xl font-bold ${isOutOfStock ? 'text-gray-400' : 'text-red-600'}`}>
            GHC {item.discountedPrice}
          </span>
        </div>
      </div>

      {/* ORDER NOW Button - navigate to product details or show out of stock */}
      <button
        onClick={handleAddToCart}
        disabled={isOutOfStock}
        className={`w-full font-semibold py-2.5 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 uppercase text-sm ${
          isOutOfStock 
            ? 'bg-gray-300 text-gray-600 cursor-not-allowed' 
            : 'bg-pink-500 hover:bg-pink-600 text-white cursor-pointer'
        }`}
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
        {isOutOfStock ? 'Out of Stock' : 'Order Now'}
      </button>
      </div>
    </Link>
  );
};

export default SingleGridItem;
