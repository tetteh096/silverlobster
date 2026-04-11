"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import AnimatedWrapper from "@/components/Common/AnimatedWrapper";
import { useBranch } from "@/app/context/BranchContext";
import { MenuItem } from "@/types/smartsale";
import { transformMenuItemsToProducts, sortProductsByStock } from "@/utils/productTransform";
import { Product } from "@/types/product";
import { useDispatch } from "react-redux";
import { addItemToCart } from "@/redux/features/cart-slice";

const KEYWORDS = [
  ['jollof', 'fried rice', 'waakye'],
  ['fufu', 'banku', 'eba'],
  ['grilled', 'tilapia', 'chicken'],
  ['soup', 'stew'],
];

function pickRecommended(menuItems: MenuItem[], count = 4): MenuItem[] {
  const valid = menuItems.filter(
    (m) => m.price > 0 && m.type !== 'RAW MATERIAL' && m.type !== 'SERVICE'
  );
  const picked: MenuItem[] = [];
  const usedIds = new Set<string>();

  // One from each keyword group for variety
  for (const group of KEYWORDS) {
    if (picked.length >= count) break;
    const match = valid.find(
      (m) =>
        !usedIds.has(m.id) &&
        group.some((kw) => m.name.toLowerCase().includes(kw))
    );
    if (match) {
      picked.push(match);
      usedIds.add(match.id);
    }
  }

  // Fill remaining from top of menu (in-stock first)
  if (picked.length < count) {
    const sorted = [...valid].sort((a, b) => {
      const aStock = (a.quantityAvailable ?? 0) > 0 ? 1 : 0;
      const bStock = (b.quantityAvailable ?? 0) > 0 ? 1 : 0;
      return bStock - aStock;
    });
    for (const item of sorted) {
      if (picked.length >= count) break;
      if (!usedIds.has(item.id)) {
        picked.push(item);
        usedIds.add(item.id);
      }
    }
  }

  return picked;
}

const ItemCard = ({ item }: { item: Product }) => {
  const dispatch = useDispatch();
  const isOutOfStock = (item.quantityAvailable ?? 1) <= 0;

  return (
    <div className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col">
      <Link href={`/shop-details?id=${item.id}`} className="block relative h-[180px] sm:h-[200px] overflow-hidden bg-gray-50 flex-shrink-0">
        {item.imgs?.previews?.[0] ? (
          <Image
            src={item.imgs.previews[0]}
            alt={item.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 50vw, 25vw"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <span className="text-4xl">🍽️</span>
          </div>
        )}
        {isOutOfStock && (
          <span className="absolute top-2 left-2 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-red-100 text-red-600">
            Sold Out
          </span>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <Link href={`/shop-details?id=${item.id}`}>
          <h3
            className="font-bold text-sm text-gray-800 leading-snug mb-1 line-clamp-2 group-hover:text-green-700 transition-colors"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            {item.title}
          </h3>
        </Link>
        <div className="mt-auto pt-3 flex items-center justify-between">
          <span className="font-bold text-base" style={{ color: "#16a34a", fontFamily: "'Montserrat', sans-serif" }}>
            GH₵{Number(item.price).toFixed(2)}
          </span>
          {!isOutOfStock && (
            <button
              onClick={() =>
                dispatch(
                  addItemToCart({
                    ...item,
                    quantity: 1,
                    imgs: { thumbnails: item.imgs?.thumbnails ?? [], previews: item.imgs?.previews ?? [] },
                  })
                )
              }
              className="flex items-center justify-center w-8 h-8 rounded-full text-white transition-all duration-200 hover:scale-110 active:scale-95"
              style={{ backgroundColor: "#16a34a" }}
              aria-label={`Add ${item.title} to cart`}
            >
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 5v14M5 12h14" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const RecommendedForYou = () => {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { selectedBranch } = useBranch();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (!selectedBranch) { setLoading(false); return; }
        const res = await fetch(`/api/menu?storeID=${selectedBranch.id}`);
        const data = await res.json();
        if (data.success && data.menu?.length) {
          const picked = pickRecommended(data.menu, 4);
          setItems(sortProductsByStock(transformMenuItemsToProducts(picked)));
        }
      } catch {
        // silently hide
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [selectedBranch]);

  if (loading || items.length === 0) return null;

  return (
    <section className="py-12 sm:py-16" style={{ backgroundColor: "#f9fafb" }}>
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <span
              className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full mb-2"
              style={{ color: "#16a34a", backgroundColor: "rgba(22,163,74,0.08)", fontFamily: "'Montserrat', sans-serif" }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              Hand-Picked For You
            </span>
            <h2
              className="font-bold text-2xl sm:text-3xl text-gray-900"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Recommended For You
            </h2>
          </div>
          <Link
            href="/shop-with-sidebar"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold transition-colors hover:opacity-80"
            style={{ color: "#16a34a", fontFamily: "'Montserrat', sans-serif" }}
          >
            View All
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((item, i) => (
            <AnimatedWrapper key={item.id} animation="fade-in-up" delay={i * 100} threshold={0.1}>
              <ItemCard item={item} />
            </AnimatedWrapper>
          ))}
        </div>

        {/* Mobile View All */}
        <div className="sm:hidden text-center mt-6">
          <Link
            href="/shop-with-sidebar"
            className="inline-flex items-center gap-2 font-bold text-sm text-white py-3 px-8 rounded-full"
            style={{ backgroundColor: "#16a34a", fontFamily: "'Montserrat', sans-serif" }}
          >
            View All Menu
          </Link>
        </div>
      </div>
    </section>
  );
};

export default RecommendedForYou;
