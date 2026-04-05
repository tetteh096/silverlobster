"use client";
import React from "react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import Image from "next/image";

const SingleItem = ({ item, removeItemFromCart }) => {
  const dispatch = useDispatch<AppDispatch>();

  const handleRemoveFromCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Ensure we pass the full item object since the slice matches against ID + Extras + OrderType
    dispatch(removeItemFromCart(item));
  };

  const imageSrc = item.imgs?.thumbnails?.[0] || item.imgs?.previews?.[0];
  const hasValidImage = imageSrc && imageSrc.trim() !== '';

  const extrasPrice = (item.selectedExtras || []).reduce((sum: number, extra: any) => sum + extra.price, 0);
  const totalItemPrice = (item.discountedPrice + extrasPrice) * item.quantity;

  return (
    <div 
      className="group relative flex flex-col gap-6 p-6 rounded-[32px] bg-[#F8FAFC] border-2 border-white hover:border-[#F1F5F9] hover:bg-white transition-all duration-500 shadow-sm hover:shadow-2xl hover:shadow-[#16a34a]/5"
    >
      {/* Remove Button - Top Right Float */}
      <button
        onClick={handleRemoveFromCart}
        aria-label="Remove from basket"
        className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-white text-[#D4AF37] shadow-xl border-2 border-[#F1F5F9] flex items-center justify-center transition-all duration-300 hover:bg-[#D4AF37] hover:text-white hover:scale-110 active:scale-95 z-20 group/remove"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span className="absolute -bottom-8 bg-[#16a34a] text-white text-[10px] font-black uppercase py-1.5 px-3 rounded-lg opacity-0 group-hover/remove:opacity-100 transition-opacity whitespace-nowrap tracking-widest hidden md:block">Remove</span>
      </button>

      <div className="flex items-center gap-6">
        {/* IMAGE CONTAINER */}
        <div className="relative w-28 h-28 flex-shrink-0 group-hover:scale-110 transition-transform duration-700">
          <div className="absolute inset-0 rounded-[28px] bg-gradient-to-tr from-[#16a34a]/5 to-transparent"></div>
          <div className="w-full h-full rounded-[28px] overflow-hidden bg-white shadow-xl flex items-center justify-center p-3 border border-gray-100">
            {hasValidImage ? (
                <Image src={imageSrc} alt={item.title} width={100} height={100} className="object-contain" />
            ) : (
                <div className="flex items-center justify-center w-full h-full text-[#16a34a]/10 font-black text-4xl" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
                    {item.title.charAt(0)}
                </div>
            )}
          </div>
          <div className="absolute -bottom-2 -left-2 w-8 h-8 rounded-full bg-[#16a34a] text-white flex items-center justify-center text-xs font-black shadow-lg">
             {item.quantity}
          </div>
        </div>

        {/* INFO */}
        <div className="flex-1 min-w-0 pr-4">
             <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] opacity-80">
                    {item.orderType || 'Delivery'} ORDER
                </span>
                <h3 className="font-bold text-xl text-[#16a34a] leading-tight line-clamp-2" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
                    {item.title}
                </h3>
                <div className="flex items-center gap-3 mt-1">
                    <p className="text-lg font-black text-[#16a34a]">GHC {item.discountedPrice.toFixed(2)}</p>
                    {item.quantity > 1 && (
                        <span className="text-sm font-bold text-gray-400">× {item.quantity} units</span>
                    )}
                </div>
             </div>
        </div>
      </div>

      {/* EXTRAS DISPLAY with high-end grid */}
      {item.selectedExtras && item.selectedExtras.length > 0 && (
        <div className="bg-white/60 backdrop-blur-md rounded-2xl p-4 border border-[#F1F5F9]">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-3">Selected Extras</p>
            <div className="flex flex-wrap gap-2">
                {item.selectedExtras.map((extra: any, idx: number) => (
                    <div 
                        key={idx}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-gray-100 transition-all hover:border-[#16a34a]/20"
                    >
                        <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></div>
                        <span className="text-[10px] font-bold text-[#16a34a] uppercase tracking-wide">{extra.name}</span>
                        {extra.price > 0 && (
                            <span className="text-[9px] font-black text-[#D4AF37]">+ GHC {extra.price.toFixed(2)}</span>
                        )}
                    </div>
                ))}
            </div>
        </div>
      )}

      {/* SUB-TOTAL FOR ITEM */}
      <div className="flex items-center justify-between pt-6 border-t border-dashed border-gray-200">
          <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Item subtotal</span>
              <span className="text-xs font-bold text-gray-500 mt-0.5">Incl. taxes & fees</span>
          </div>
          <div className="text-2xl font-black text-[#16a34a] tracking-tighter">
              GHC {totalItemPrice.toFixed(2)}
          </div>
      </div>

      {/* LUXURY INDICATOR BAR */}
      <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-[#16a34a] group-hover:bg-[#D4AF37] rounded-r-full transition-all duration-500 scale-y-0 group-hover:scale-y-100"></div>
    </div>
  );
};

export default SingleItem;
