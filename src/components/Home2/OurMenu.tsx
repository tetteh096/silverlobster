"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, A11y } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { useBranch } from "@/app/context/BranchContext";
import { MenuItem } from "@/types/smartsale";
import {
  transformMenuItemsToProducts,
  sortProductsByStock,
} from "@/utils/productTransform";
import { Product } from "@/types/product";

// Keywords that identify drinks / beverages / snacks — excluded from menu grid
const DRINK_KEYWORDS = [
  "water", "malt", "coke", "fanta", "sprite", "sobolo", "tampico",
  "alvaro", "lemonade", "juice", "beverage", "blue skies", "don simon",
  "rockies", "zest", "yogurt", "cake", "donut", "sausage roll", "samosa",
  "banana bread", "beef bread", "rock bun", "small letter", "chocolate",
];

const isDrinkOrSnack = (m: MenuItem) => {
  const n = m.name.toLowerCase();
  if (
    m.type === "DRINK" || m.type === "BEVERAGE" ||
    m.type === "DRINKS" || m.type === "BEVERAGES"
  ) return true;
  return DRINK_KEYWORDS.some((k) => n.includes(k));
};

// ─── Skeleton Card ─────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse w-full">
    <div className="aspect-[4/3] bg-gray-100" />
    <div className="p-4 space-y-2.5">
      <div className="h-4 bg-gray-100 rounded-full w-3/4" />
      <div className="flex items-center justify-between">
        <div className="h-3 bg-gray-100 rounded-full w-24" />
        <div className="h-6 bg-gray-100 rounded-full w-16" />
      </div>
    </div>
  </div>
);

// ─── Menu Card ─────────────────────────────────────────────────────────────────
const MenuCard = ({ item }: { item: Product }) => {
  return (
    <Link
      href={`/shop-details?id=${item.id}`}
      className="group block bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl overflow-hidden transition-all duration-300 h-full"
    >
      {/* Image area */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-900">
        <Image
          src={item.imgs.previews[0]}
          alt={item.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 28vw"
          loading="lazy"
        />
      </div>

      {/* Info */}
      <div className="p-4">
        <h3
          className="font-bold text-sm sm:text-[15px] text-gray-900 mb-3 line-clamp-2 leading-snug"
          style={{ fontFamily: "'Montserrat', sans-serif" }}
        >
          {item.title}
        </h3>
        <div className="flex items-center justify-between gap-2">
          {/* Star + label */}
          <div className="flex items-center gap-1 min-w-0">
            <svg className="w-3.5 h-3.5 text-amber-400 fill-amber-400 flex-shrink-0" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span className="text-gray-400 text-xs">4.5 Excellent</span>
          </div>
          {/* Price pill */}
          {item.discountedPrice > 0 && (
            <span
              className="flex-shrink-0 text-xs sm:text-sm font-bold text-gray-900 border border-gray-200 rounded-full px-3 py-1"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              GHC {item.discountedPrice.toFixed(0)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const OurMenu = () => {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { selectedBranch } = useBranch();
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      if (!selectedBranch) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/menu?storeID=${selectedBranch.id}`);
        const data = await res.json();
        if (data.success && data.menu?.length > 0) {
          const main = data.menu.filter((m: MenuItem) => {
            const n = m.name.toUpperCase();
            return (
              !n.includes("EXTRA") &&
              m.type !== "RAW MATERIAL" &&
              m.type !== "SERVICE" &&
              m.price > 0 &&
              !isDrinkOrSnack(m)
            );
          });
          const transformed = transformMenuItemsToProducts(main);
          const sorted = sortProductsByStock(transformed);
          // Only show items that have a real image from the API
          const withImage = sorted.filter(
            (p) => p.imgs.previews[0] && p.imgs.previews[0] !== ""
          );
          setItems(withImage.slice(0, 9));
        } else {
          setItems([]);
        }
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [selectedBranch]);

  return (
    <section className="py-12 sm:py-16 bg-white overflow-hidden">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h2
            className="font-extrabold text-2xl sm:text-3xl text-gray-900"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Our Menu
          </h2>
          <div className="flex items-center gap-3">
            {/* Prev / Next arrows */}
            <button
              ref={prevRef}
              className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-green-500 hover:text-green-600 transition-all disabled:opacity-30"
              aria-label="Previous"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              ref={nextRef}
              className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-green-500 hover:text-green-600 transition-all disabled:opacity-30"
              aria-label="Next"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <Link
              href="/shop-with-sidebar"
              className="group flex items-center gap-1 text-sm font-bold text-gray-700 hover:text-green-600 transition-colors ml-2"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              View All
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Carousel */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <Swiper
            modules={[Navigation, A11y]}
            navigation={{
              prevEl: prevRef.current,
              nextEl: nextRef.current,
            }}
            onBeforeInit={(swiper) => {
              if (swiper.params.navigation && typeof swiper.params.navigation !== "boolean") {
                swiper.params.navigation.prevEl = prevRef.current;
                swiper.params.navigation.nextEl = nextRef.current;
              }
            }}
            spaceBetween={16}
            slidesPerView={2}
            breakpoints={{
              640:  { slidesPerView: 2, spaceBetween: 18 },
              1024: { slidesPerView: 3, spaceBetween: 22 },
            }}
            loop={false}
          >
            {items.map((item) => (
              <SwiperSlide key={item.id} className="h-auto">
                <MenuCard item={item} />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </section>
  );
};

export default OurMenu;
