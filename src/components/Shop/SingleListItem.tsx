"use client";
import React from "react";
import { Product } from "@/types/product";
import { addItemToWishlist } from "@/redux/features/wishlist-slice";
import { updateproductDetails } from "@/redux/features/product-details";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import Link from "next/link";
import Image from "next/image";

const SingleListItem = ({ item }: { item: Product }) => {
  const dispatch = useDispatch<AppDispatch>();

  // Check if item is out of stock
  const isOutOfStock = item.quantityAvailable !== undefined && item.quantityAvailable <= 0;

  const handleProductClick = () => {
    // Store full product data in Redux for product details page
    dispatch(updateproductDetails({ ...item }));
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

  return (
    <div className={`group relative rounded-[32px] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.02)] border-2 border-white hover:border-[#F3F4F6] transition-all duration-500 overflow-hidden ${isOutOfStock ? 'opacity-70' : ''}`}>
      <Link 
        href={`/shop-details?id=${item.id}`} 
        onClick={handleProductClick}
        className="flex flex-col md:flex-row items-stretch min-h-[220px]"
      >
        {/* Image Container */}
        <div className="relative w-full md:w-[280px] lg:w-[320px] aspect-square md:aspect-auto overflow-hidden bg-[#F9FAFB]">
          {item.imgs?.previews?.[0] && item.imgs.previews[0].trim() !== '' ? (
            <Image 
              src={item.imgs.previews[0]} 
              alt={item.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              sizes="(max-width: 768px) 100vw, 320px"
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full">
              <span className="text-[#16a34a]/20 font-black text-6xl" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
                {item.title.charAt(0)}
              </span>
            </div>
          )}

          {/* Luxury Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#16a34a]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

          {/* Out of Stock Badge */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center z-20">
               <div className="bg-[#16a34a] text-white px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-[0.2em] shadow-xl">
                Currently Unavailable
              </div>
            </div>
          )}

          {/* Favorite Button */}
          <button
            onClick={handleItemToWishList}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-[#16a34a] hover:bg-[#D4AF37] hover:text-white transition-all duration-300 shadow-lg z-30"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>

        {/* Content Container */}
        <div className="flex-1 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-3">
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-[#16a34a]/5 text-[#16a34a] text-[10px] font-black uppercase tracking-widest">
                            {(item as any).category || 'Authentic Taste'}
                        </span>
                        <div className="flex text-[#D4AF37]">
                            {[...Array(5)].map((_, i) => (
                                <svg key={i} className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            ))}
                        </div>
                    </div>
                    
                    <h3 className="text-2xl sm:text-3xl font-bold text-[#16a34a] leading-tight group-hover:text-[#D4AF37] transition-colors" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
                        {item.title}
                    </h3>
                    
                    <p className="text-gray-500 font-medium text-sm sm:text-base max-w-xl line-clamp-2">
                        {(item as any).description || 'Experience the authentic flavors of Silver Lobster, where every dish is prepared with passion and the finest local ingredients for a truly exquisite culinary journey.'}
                    </p>
                </div>

                <div className="flex flex-col items-start sm:items-end gap-6 pt-4 sm:pt-0">
                    <div className="text-left sm:text-right">
                        <p className="text-[#16a34a]/40 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Price</p>
                        <div className="flex items-center gap-3">
                            {item.price !== item.discountedPrice && (
                                <span className="text-lg text-gray-300 line-through font-bold">GHC {item.price}</span>
                            )}
                            <span className="text-3xl font-black text-[#16a34a]">GHC {item.discountedPrice}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto">
                        <div className="px-8 py-3.5 bg-[#16a34a] text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-lg group-hover:bg-[#D4AF37] group-hover:shadow-[#D4AF37]/20 transition-all duration-300 transform group-hover:-translate-y-1">
                            View Details
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Status indicator bar */}
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#16a34a] group-hover:bg-[#D4AF37] group-hover:w-2 transition-all duration-500"></div>
      </Link>
    </div>
  );
};

export default SingleListItem;
