"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { useBranch } from "@/app/context/BranchContext";
import { MenuItem } from "@/types/smartsale";
import { Product } from "@/types/product";
import { transformMenuItemToProduct } from "@/utils/productTransform";

type BestSellerResult = {
  itemId: string;
  title: string;
  totalOrdered: number;
  orderCount: number;
};

type BestSellerProduct = Product & {
  totalOrdered: number;
  orderCount: number;
};

const STOP_WORDS = new Set(["and", "with", "or"]);

const hasUsableImage = (item: MenuItem) =>
  Boolean(item.image && item.image.trim() !== "" && !item.image.includes("placeholder"));

const DRINK_KEYWORDS = [
  "water", "malt", "coke", "fanta", "sprite", "sobolo", "tampico",
  "alvaro", "lemonade", "juice", "beverage", "blue skies", "don simon",
  "rockies", "zest", "yogurt",
];

const isValidMenuItem = (item: MenuItem) => {
  const name = item.name.toUpperCase();
  const lowerName = item.name.toLowerCase();
  return (
    !name.includes("EXTRA") &&
    item.type !== "RAW MATERIAL" &&
    item.type !== "SERVICE" &&
    item.type !== "DRINK" &&
    item.type !== "BEVERAGE" &&
    item.type !== "DRINKS" &&
    item.type !== "BEVERAGES" &&
    item.price > 0 &&
    !DRINK_KEYWORDS.some((keyword) => lowerName.includes(keyword)) &&
    (item.quantityAvailable === undefined || item.quantityAvailable > 0)
  );
};

const getTokenSignature = (value: string) => {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token))
    .sort()
    .join(" ");
};

const getTokens = (value: string) => {
  return getTokenSignature(value)
    .split(" ")
    .filter(Boolean);
};

const isTitleCompatible = (menuItem: MenuItem, title: string) => {
  const normalizedMenuName = menuItem.name.toLowerCase().trim();
  const normalizedTitle = title.toLowerCase().trim();

  if (normalizedMenuName === normalizedTitle) {
    return true;
  }

  return getTokenSignature(menuItem.name) === getTokenSignature(title);
};

const findEquivalentMenuItem = (
  entry: BestSellerResult,
  menuPool: MenuItem[],
  menuById: Map<string, MenuItem>
) => {
  const exactIdMatch = menuById.get(String(entry.itemId));
  if (exactIdMatch && isTitleCompatible(exactIdMatch, entry.title)) {
    return exactIdMatch;
  }

  const tokenEquivalentMatch = menuPool.find((menuItem) => isTitleCompatible(menuItem, entry.title));
  if (tokenEquivalentMatch) {
    return tokenEquivalentMatch;
  }

  const titleTokens = new Set(getTokens(entry.title));
  const subsetCandidates = menuPool
    .map((menuItem) => {
      const itemTokens = getTokens(menuItem.name);
      if (itemTokens.length < 2) {
        return null;
      }

      const overlap = itemTokens.filter((token) => titleTokens.has(token)).length;
      const allTokensPresent = itemTokens.every((token) => titleTokens.has(token));
      if (!allTokensPresent || overlap < 2) {
        return null;
      }

      return {
        menuItem,
        overlap,
        hasUsableImage: hasUsableImage(menuItem),
      };
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (!a || !b) return 0;
      if (a.overlap !== b.overlap) return b.overlap - a.overlap;
      if (a.hasUsableImage !== b.hasUsableImage) return Number(b.hasUsableImage) - Number(a.hasUsableImage);
      return 0;
    });

  return subsetCandidates[0]?.menuItem ?? null;
};

const BestSellers = () => {
  const { selectedBranch } = useBranch();
  const [items, setItems] = useState<BestSellerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [prevEl, setPrevEl] = useState<HTMLButtonElement | null>(null);
  const [nextEl, setNextEl] = useState<HTMLButtonElement | null>(null);

  useEffect(() => {
    const fetchBestSellers = async () => {
      if (!selectedBranch) {
        setItems([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const [bestSellerResponse, menuResponse] = await Promise.all([
          fetch(`/api/best-sellers?storeID=${selectedBranch.id}&limit=24`),
          fetch(`/api/menu?storeID=${selectedBranch.id}`),
        ]);

        const [bestSellerData, menuData] = await Promise.all([
          bestSellerResponse.json(),
          menuResponse.json(),
        ]);

        if (
          !bestSellerData.success ||
          !Array.isArray(bestSellerData.bestSellers) ||
          !menuData.success ||
          !Array.isArray(menuData.menu)
        ) {
          setItems([]);
          return;
        }

        const menuPool: MenuItem[] = menuData.menu.filter(isValidMenuItem);
        const menuById = new Map(menuPool.map((menuItem) => [String(menuItem.id), menuItem]));
        const aggregatedMatches = new Map<string, BestSellerProduct>();

        (bestSellerData.bestSellers as BestSellerResult[]).forEach((entry, index) => {
          const matched = findEquivalentMenuItem(entry, menuPool, menuById);

          if (!matched) {
            return;
          }

          const key = String(matched.id);
          const existing = aggregatedMatches.get(key);

          if (existing) {
            aggregatedMatches.set(key, {
              ...existing,
              totalOrdered: existing.totalOrdered + entry.totalOrdered,
              orderCount: existing.orderCount + entry.orderCount,
            });
            return;
          }

          const product = transformMenuItemToProduct(matched, index);
          aggregatedMatches.set(key, {
            ...product,
            id: Number(matched.id),
            totalOrdered: entry.totalOrdered,
            orderCount: entry.orderCount,
          } as BestSellerProduct);
        });

        const matchedItems = Array.from(aggregatedMatches.values())
          .sort((a, b) => b.totalOrdered - a.totalOrdered)
          .slice(0, 10);

        setItems(matchedItems);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBestSellers();
  }, [selectedBranch]);

  if (!selectedBranch || loading || items.length === 0) {
    return null;
  }

  return (
    <section className="py-12 sm:py-16 bg-white overflow-hidden">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <span
              className="inline-block text-xs font-bold tracking-[0.24em] uppercase text-green-600 mb-2"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Most Ordered
            </span>
            <h2
              className="font-extrabold text-2xl sm:text-3xl text-gray-900"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Best Selling Dishes
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              ref={setPrevEl}
              className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-green-500 hover:text-green-600 transition-all disabled:opacity-30"
              aria-label="Previous best sellers"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              ref={setNextEl}
              className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-500 hover:border-green-500 hover:text-green-600 transition-all disabled:opacity-30"
              aria-label="Next best sellers"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <Link
              href="/shop-with-sidebar"
              className="inline-flex items-center gap-2 text-sm font-bold text-green-600 hover:text-green-700 transition-colors ml-1"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              See Full Menu
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>

        <Swiper
          modules={[Navigation]}
          navigation={{ prevEl, nextEl }}
          onBeforeInit={(swiper) => {
            if (swiper.params.navigation && typeof swiper.params.navigation !== "boolean") {
              swiper.params.navigation.prevEl = prevEl;
              swiper.params.navigation.nextEl = nextEl;
            }
          }}
          spaceBetween={18}
          slidesPerView={1.15}
          breakpoints={{
            640: { slidesPerView: 2, spaceBetween: 18 },
            1024: { slidesPerView: 4, spaceBetween: 24 },
          }}
        >
          {items.map((item, index) => (
            <SwiperSlide key={`${item.id}-${index}`} className="h-auto">
              <Link
                href={`/shop-details?id=${item.id}`}
                className="group block rounded-3xl border border-gray-100 bg-white shadow-sm hover:shadow-xl overflow-hidden transition-all duration-300 h-full"
              >
                <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                  <Image
                    src={item.imgs?.previews[0] || "/images/placeholder.png"}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-gray-900 backdrop-blur-sm">
                    <span
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] text-white"
                      style={{ backgroundColor: "#16a34a", fontFamily: "'Montserrat', sans-serif" }}
                    >
                      {index + 1}
                    </span>
                    Popular Pick
                  </div>
                </div>

                <div className="p-5">
                  <h3
                    className="font-bold text-lg text-gray-900 mb-2 line-clamp-2"
                    style={{ fontFamily: "'Montserrat', sans-serif" }}
                  >
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-500 mb-4">
                    Based on verified matches against current paid-order history.
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="text-lg font-extrabold text-green-600"
                      style={{ fontFamily: "'Montserrat', sans-serif" }}
                    >
                      GHC {item.discountedPrice.toFixed(0)}
                    </span>
                  </div>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

export default BestSellers;