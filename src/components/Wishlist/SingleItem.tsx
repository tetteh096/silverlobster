import React from "react";
import { AppDispatch } from "@/redux/store";
import { useDispatch } from "react-redux";
import { removeItemFromWishlist } from "@/redux/features/wishlist-slice";
import { addItemToCart } from "@/redux/features/cart-slice";
import Image from "next/image";

const SingleItem = ({ item }) => {
  const dispatch = useDispatch<AppDispatch>();

  const handleRemoveFromWishlist = () => {
    dispatch(removeItemFromWishlist(item.id));
  };

  const handleAddToCart = () => {
    dispatch(addItemToCart({ ...item, quantity: 1 }));
  };

  const imageSrc = item.imgs?.thumbnails?.[0] || item.imgs?.previews?.[0];
  const hasValidImage = imageSrc && imageSrc.trim() !== '';
  const isOutOfStock = item.quantityAvailable !== undefined && item.quantityAvailable <= 0;

  return (
    <div className="flex flex-col lg:flex-row lg:items-center gap-4 p-6 lg:px-8 border-b border-gray-100 last:border-0 hover:bg-[#F9FAFB] transition-colors duration-200 group">
      {/* Image + Title */}
      <div className="flex items-center gap-5 flex-1 min-w-0">
        {/* Remove button */}
        <button
          onClick={handleRemoveFromWishlist}
          aria-label="Remove from wishlist"
          className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center border-2 border-gray-100 text-gray-300 hover:border-red-200 hover:bg-red-50 hover:text-red-400 transition-all duration-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Image */}
        <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-2xl overflow-hidden bg-gray-50 border-2 border-gray-100 flex-shrink-0 flex items-center justify-center">
          {hasValidImage ? (
            <Image src={imageSrc} alt={item.title} width={96} height={96} className="object-cover w-full h-full" />
          ) : (
            <span className="text-3xl font-black text-[#16a34a]/20" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
              {item.title?.charAt(0)}
            </span>
          )}
        </div>

        {/* Title */}
        <div className="min-w-0">
          <h3 className="font-bold text-lg text-[#1C274C] leading-tight line-clamp-2 group-hover:text-[#16a34a] transition-colors">
            {item.title}
          </h3>
        </div>
      </div>

      {/* Price */}
      <div className="lg:w-[200px]">
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 block lg:hidden mb-1">Price</span>
        <p className="text-xl font-black text-[#D4AF37]">
          GHC {item.discountedPrice?.toFixed(2)}
        </p>
      </div>

      {/* Stock */}
      <div className="lg:w-[200px]">
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 block lg:hidden mb-1">Availability</span>
        {isOutOfStock ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-500">
            <span className="w-2 h-2 rounded-full bg-orange-400"></span>
            Out of Stock
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#16a34a]">
            <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse"></span>
            In Stock
          </span>
        )}
      </div>

      {/* Action */}
      <div className="lg:w-[160px] lg:text-right">
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`inline-flex items-center gap-2 font-black text-xs uppercase tracking-widest py-3 px-5 rounded-2xl transition-all duration-200 ${
            isOutOfStock
              ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
              : 'bg-[#16a34a] text-white hover:bg-[#15803d] hover:shadow-[0_8px_20px_rgba(22,163,74,0.3)] hover:-translate-y-0.5 active:scale-95'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
          </svg>
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default SingleItem;
