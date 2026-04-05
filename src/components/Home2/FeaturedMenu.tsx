"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useBranch } from "@/app/context/BranchContext";
import { MenuItem } from "@/types/smartsale";
import { transformMenuItemsToProducts, sortProductsByStock } from "@/utils/productTransform";
import { Product } from "@/types/product";
import { foodData } from "../Home/BestSeller/foodData";

const FeaturedMenu = () => {
  const [items, setItems] = useState<Product[]>(foodData);
  const { selectedBranch } = useBranch();

  useEffect(() => {
    const fetchItems = async () => {
      if (!selectedBranch) { setItems(foodData); return; }
      try {
        const res = await fetch(`/api/menu?storeID=${selectedBranch.id}`);
        const data = await res.json();
        if (data.success && data.menu?.length > 0) {
          const main = data.menu.filter((m: MenuItem) => {
            const n = m.name.toUpperCase();
            return !n.includes("EXTRA") && m.type !== "RAW MATERIAL" && m.type !== "SERVICE" && m.price > 0;
          });
          const transformed = transformMenuItemsToProducts(main.slice(0, 6));
          const sorted = sortProductsByStock(transformed);
          setItems(sorted.length >= 3 ? sorted.slice(0, 6) : foodData);
        }
      } catch { setItems(foodData); }
    };
    fetchItems();
  }, [selectedBranch]);

  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
          <div>
            <span
              className="inline-block text-xs font-bold tracking-[0.2em] uppercase text-green-600 mb-2"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Our Menu
            </span>
            <h2
              className="font-extrabold text-3xl sm:text-4xl lg:text-[2.75rem] text-gray-900 leading-tight"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Popular Right Now
            </h2>
          </div>
          <Link
            href="/shop-with-sidebar"
            className="group flex items-center gap-2 text-sm font-bold text-green-600 hover:text-green-700 transition-colors"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Full Menu
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Cards — large hero card + smaller grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Hero card (first item) */}
          {items[0] && (
            <div className="lg:col-span-7 group">
              <Link href={`/shop-details?id=${items[0].id}`} className="block">
                <div className="relative rounded-3xl overflow-hidden aspect-[16/10] bg-gray-100">
                  <Image
                    src={items[0].imgs.previews[0]}
                    alt={items[0].title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                    <div className="flex items-center gap-1.5 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <svg key={i} className="w-4 h-4 text-amber-400 fill-amber-400" viewBox="0 0 24 24">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                      ))}
                      <span className="text-white/70 text-xs ml-1">Popular</span>
                    </div>
                    <h3 className="font-bold text-2xl sm:text-3xl text-white mb-1" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                      {items[0].title}
                    </h3>
                    {items[0].discountedPrice > 0 && (
                      <span className="font-bold text-lg text-green-400" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                        GHC {items[0].discountedPrice.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </div>
          )}

          {/* Side stack */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            {items.slice(1, 3).map((item) => (
              <Link key={item.id} href={`/shop-details?id=${item.id}`} className="group block">
                <div className="flex items-center gap-4 sm:gap-5 bg-gray-50 hover:bg-white rounded-2xl p-3 sm:p-4 border border-gray-100 hover:shadow-lg transition-all duration-300">
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden flex-shrink-0">
                    <Image
                      src={item.imgs.previews[0]}
                      alt={item.title}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                      sizes="112px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 mb-1.5">
                      {[...Array(5)].map((_, i) => (
                        <svg key={i} className="w-3 h-3 text-amber-400 fill-amber-400" viewBox="0 0 24 24">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                      ))}
                    </div>
                    <h4 className="font-bold text-base sm:text-lg text-gray-900 mb-1 truncate" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                      {item.title}
                    </h4>
                    {item.discountedPrice > 0 && (
                      <span className="font-bold text-green-600 text-sm" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                        GHC {item.discountedPrice.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors flex-shrink-0">
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedMenu;
