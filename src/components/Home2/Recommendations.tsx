"use client";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { useBranch } from "@/app/context/BranchContext";
import { MenuItem } from "@/types/smartsale";
import {
  transformMenuItemsToProducts,
  sortProductsByStock,
} from "@/utils/productTransform";
import { Product } from "@/types/product";

// ─── Drink / snack filter (same as OurMenu) ───────────────────────────────────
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

// ─── Which dishes are "recommended" ──────────────────────────────────────────
const PRIORITY_KEYWORDS = [
  "jollof",
  "fried rice",
  "fufu",
  "banku",
  "waakye",
  "tilapia",
  "chicken",
  "rice",
  "kelewele",
  "ampesi",
];

function scoreItem(name: string): number {
  const lower = name.toLowerCase();
  for (let i = 0; i < PRIORITY_KEYWORDS.length; i++) {
    if (lower.includes(PRIORITY_KEYWORDS[i])) return PRIORITY_KEYWORDS.length - i;
  }
  return 0;
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const SkeletonRec = () => (
  <div className="w-[220px] sm:w-[260px] flex-shrink-0 animate-pulse">
    <div className="rounded-3xl aspect-[3/4] bg-white/10" />
    <div className="mt-3 space-y-2">
      <div className="h-4 bg-white/10 rounded-full w-3/4" />
      <div className="h-3 bg-white/10 rounded-full w-1/3" />
    </div>
  </div>
);

// ─── Recommendation Card ───────────────────────────────────────────────────────
const RecCard = ({ item, index }: { item: Product; index: number }) => {
  // Alternate accent colors to give editorial feel
  const accents = [
    "from-green-500/80 to-green-900/90",
    "from-amber-500/70 to-stone-900/90",
    "from-emerald-600/70 to-teal-900/90",
    "from-lime-500/70 to-green-900/90",
    "from-green-400/70 to-emerald-900/90",
    "from-yellow-500/70 to-orange-900/90",
  ];
  const accent = accents[index % accents.length];

  return (
    <Link
      href={`/shop-details?id=${item.id}`}
      className="group block w-full"
    >
      {/* Card */}
      <div className="relative rounded-2xl overflow-hidden aspect-[4/5] bg-gray-800">
        <Image
          src={item.imgs.previews[0]}
          alt={item.title}
          fill
          className="object-cover group-hover:scale-110 transition-transform duration-700"
          sizes="(max-width: 640px) 200px, 260px"
          loading="lazy"
        />
        {/* Gradient overlay */}
        <div className={`absolute inset-0 bg-gradient-to-t ${accent} opacity-80`} />

        {/* Top badge */}
        <div className="absolute top-4 left-4">
          <span
            className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-white/15 text-white backdrop-blur-sm"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            <svg
              className="w-2.5 h-2.5 text-amber-300 fill-amber-300"
              viewBox="0 0 24 24"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            Popular
          </span>
        </div>

        {/* Bottom content */}
        <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-5">
          <h3
            className="font-bold text-xs sm:text-base text-white leading-tight mb-1.5 line-clamp-2"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            {item.title}
          </h3>
          <div className="flex items-center justify-between">
            {item.discountedPrice > 0 && (
              <span
                className="text-white font-extrabold text-sm sm:text-base"
                style={{ fontFamily: "'Montserrat', sans-serif" }}
              >
                GHC {item.discountedPrice.toFixed(0)}
              </span>
            )}
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white group-hover:bg-white group-hover:text-gray-900 transition-all duration-300 ml-auto">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const Recommendations = () => {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { selectedBranch } = useBranch();
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const fetchRecs = async () => {
      setLoading(true);

      if (!selectedBranch) {
        setItems([]);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/menu?storeID=${selectedBranch.id}`);
        const data = await res.json();

        if (data.success && data.menu?.length > 0) {
          const main: MenuItem[] = data.menu.filter((m: MenuItem) => {
            const n = m.name.toUpperCase();
            return (
              !n.includes("EXTRA") &&
              m.type !== "RAW MATERIAL" &&
              m.type !== "SERVICE" &&
              m.price > 0 &&
              !isDrinkOrSnack(m)
            );
          });

          // Sort by priority keywords so Jollof, Fried Rice etc. come first
          const sorted = [...main].sort(
            (a, b) => scoreItem(b.name) - scoreItem(a.name)
          );

          const transformed = transformMenuItemsToProducts(sorted);
          const byStock = sortProductsByStock(transformed);
          // Only show items that have a real image from the API
          const withImage = byStock.filter(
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

    fetchRecs();
  }, [selectedBranch]);

  return (
    <section className="py-12 sm:py-20 overflow-hidden" style={{ backgroundColor: "#0f1923" }}>
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 sm:mb-10">
          <div>
            <span
              className="block text-xs font-bold tracking-[0.2em] uppercase text-green-400 mb-2"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Hand-Picked For You
            </span>
            <h2
              className="font-extrabold text-2xl sm:text-3xl text-white"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Recommended For You
            </h2>
          </div>

          {/* Nav arrows — visible on all screen sizes */}
          <div className="flex items-center gap-2">
            <button
              ref={prevRef}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white flex items-center justify-center text-white hover:bg-white hover:text-gray-900 transition-all disabled:opacity-30"
              aria-label="Previous recommendation"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              ref={nextRef}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white flex items-center justify-center text-white hover:bg-white hover:text-gray-900 transition-all disabled:opacity-30"
              aria-label="Next recommendation"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Carousel */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
            {[...Array(3)].map((_, i) => (
              <SkeletonRec key={i} />
            ))}
          </div>
        ) : items.length === 0 ? null : (
          <Swiper
            modules={[Navigation]}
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
            spaceBetween={12}
            slidesPerView={2}
            breakpoints={{
              640:  { slidesPerView: 2, spaceBetween: 14 },
              768:  { slidesPerView: 3, spaceBetween: 18 },
              1024: { slidesPerView: 3, spaceBetween: 22 },
            }}
            loop={false}
          >
            {items.map((item, i) => (
              <SwiperSlide key={item.id} className="h-auto">
                <RecCard item={item} index={i} />
              </SwiperSlide>
            ))}
          </Swiper>
        )}

        {/* Bottom CTA */}
        <div className="mt-10 text-center">
          <Link
            href="/shop-with-sidebar"
            className="inline-flex items-center gap-2.5 font-bold text-sm tracking-wide uppercase text-gray-900 py-4 px-10 rounded-full transition-all duration-300 hover:shadow-[0_8px_30px_rgba(74,222,128,0.4)] hover:-translate-y-0.5"
            style={{
              background: "linear-gradient(135deg, #4ade80, #16a34a)",
              fontFamily: "'Montserrat', sans-serif",
            }}
          >
            Browse Full Menu
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Recommendations;
