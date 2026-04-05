"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useAppSelector, useAppDispatch } from "@/redux/store";
import { removeAllItemsFromWishlist } from "@/redux/features/wishlist-slice";
import SingleItem from "./SingleItem";

export const Wishlist = () => {
  const wishlistItems = useAppSelector((state) => state.wishlistReducer.items);
  const dispatch = useAppDispatch();

  return (
    <>
      {/* Hero */}
      <div className="relative w-full h-[280px] sm:h-[360px] lg:h-[440px] overflow-hidden">
        <div className="absolute inset-0 w-full h-full">
          <Image
            src="/images/top-view-vegetable-soup-with-meat-inside-plate-grey.jpg"
            alt="Your Wishlist"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70"></div>
        </div>
        <div className="relative z-10 h-full flex flex-col items-center justify-center pt-20 text-center px-4">
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#D4AF37] mb-4">Saved Just For You</span>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white drop-shadow-2xl mb-4" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
            My Wishlist
          </h1>
          <p className="text-white/70 text-base sm:text-lg font-light max-w-xl">
            Your favourite dishes, saved and ready to order whenever you are.
          </p>
          <div className="flex items-center gap-2 mt-6 text-sm">
            <Link href="/" className="text-white/60 hover:text-[#D4AF37] transition-colors">Home</Link>
            <span className="text-white/30">/</span>
            <span className="text-white/90 font-semibold">Wishlist</span>
          </div>
        </div>
      </div>

      <section className="py-16 sm:py-24 bg-[#F9FAFB]">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">

          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.35em] text-[#D4AF37]">Your Saved Items</span>
              <h2 className="text-4xl font-bold text-[#16a34a] mt-1" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
                Wishlist
                <span className="ml-3 text-xl font-black text-gray-300">({wishlistItems.length})</span>
              </h2>
            </div>
            {wishlistItems.length > 0 && (
              <button
                onClick={() => dispatch(removeAllItemsFromWishlist())}
                className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-widest text-gray-400 hover:text-red-500 border-2 border-gray-200 hover:border-red-200 hover:bg-red-50 px-5 py-3 rounded-2xl transition-all duration-200"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                Clear All
              </button>
            )}
          </div>

          {wishlistItems.length > 0 ? (
            <div className="flex flex-col gap-4">
              {/* Desktop table header */}
              <div className="hidden lg:flex items-center bg-[#1C274C] rounded-2xl py-4 px-8 text-white">
                <div className="w-16"></div>
                <div className="flex-1 min-w-[300px]">
                  <p className="text-xs font-black uppercase tracking-widest text-white/70">Product</p>
                </div>
                <div className="w-[200px]">
                  <p className="text-xs font-black uppercase tracking-widest text-white/70">Unit Price</p>
                </div>
                <div className="w-[200px]">
                  <p className="text-xs font-black uppercase tracking-widest text-white/70">Availability</p>
                </div>
                <div className="w-[160px] text-right">
                  <p className="text-xs font-black uppercase tracking-widest text-white/70">Action</p>
                </div>
              </div>

              {/* Items */}
              <div className="bg-white rounded-[32px] shadow-[0_10px_40px_rgba(0,0,0,0.06)] border border-gray-100 overflow-hidden">
                {wishlistItems.map((item, key) => (
                  <SingleItem item={item} key={key} />
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-[32px] shadow-[0_10px_40px_rgba(0,0,0,0.06)] border border-gray-100 flex flex-col items-center justify-center py-24 px-8 text-center">
              <div className="w-24 h-24 rounded-full bg-[#16a34a]/5 flex items-center justify-center mb-6">
                <svg className="w-12 h-12 text-[#16a34a]/30" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-[#1C274C] mb-2" style={{ fontFamily: 'var(--fontFamily-forum)' }}>Nothing saved yet</h3>
              <p className="text-gray-400 text-sm mb-8 max-w-sm">Browse our menu and tap the heart icon on any dish to save it here for later.</p>
              <Link
                href="/shop-with-sidebar"
                className="inline-flex items-center gap-3 font-black text-sm uppercase tracking-widest text-white bg-[#16a34a] hover:bg-[#15803d] py-4 px-8 rounded-2xl transition-all duration-300 hover:shadow-[0_10px_30px_rgba(22,163,74,0.3)] hover:-translate-y-0.5"
              >
                Browse Menu
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
