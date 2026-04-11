"use client";
import React, { useState, useEffect } from "react";
import SingleItem from "./SingleItem";
import Link from "next/link";
import { foodData } from "./foodData";
import AnimatedWrapper from "@/components/Common/AnimatedWrapper";
import { useBranch } from "@/app/context/BranchContext";
import { MenuItem } from "@/types/smartsale";
import { transformMenuItemsToProducts, sortProductsByStock } from "@/utils/productTransform";
import { Product } from "@/types/product";

const BestSeller = () => {
  const [topItems, setTopItems] = useState<Product[]>(foodData); // always show fallback first
  const [loading, setLoading] = useState(false); // don't block render
  const { selectedBranch } = useBranch();

  useEffect(() => {
    const fetchTopItems = async () => {
      if (!selectedBranch) return;

      try {
        // Step 1: fetch MongoDB order history (all branches) + Firebase menu in parallel
        const [bsRes, menuRes] = await Promise.all([
          fetch(`/api/best-sellers?limit=10`), // no storeID = all branches combined
          fetch(`/api/menu?storeID=${selectedBranch.id}`),
        ]);
        const bsData = await bsRes.json();
        const menuData = await menuRes.json();

        // Firebase has no products → nothing to show
        if (!menuData.success || !menuData.menu?.length) return;

        // All valid Firebase products (excluding raw materials, services, zero price)
        const allValid: MenuItem[] = menuData.menu.filter((item: MenuItem) =>
          item.type !== 'RAW MATERIAL' && item.type !== 'SERVICE' && item.price > 0
        );
        // Prefer items that have real images
        const withImages = allValid.filter((item: MenuItem) =>
          item.image && item.image.trim() !== '' && !item.image.includes('placeholder')
        );
        const pool: MenuItem[] = withImages.length >= 3 ? withImages : allValid;

        let selectedItems: MenuItem[] = [];

        // Step 2: MongoDB has order history → fuzzy-match top titles to Firebase products
        if (bsData.success && bsData.bestSellers?.length > 0) {
          const topTitles: string[] = bsData.bestSellers.map((b: { title: string }) =>
            b.title.toLowerCase().trim()
          );
          const matched = topTitles
            .map(title =>
              pool.find(m => {
                const name = m.name.toLowerCase().trim();
                return name === title || name.includes(title) || title.includes(name);
              })
            )
            .filter(Boolean) as MenuItem[];
          // dedupe
          const seen = new Set<string>();
          for (const item of matched) {
            if (!seen.has(item.id)) { seen.add(item.id); selectedItems.push(item); }
            if (selectedItems.length >= 3) break;
          }
        }

        // Step 3: MongoDB empty / not enough matches → pick popular keywords from Firebase
        if (selectedItems.length < 3) {
          const keywords = ['jollof', 'fufu', 'banku', 'tilapia', 'rice', 'grilled', 'waakye'];
          for (const kw of keywords) {
            if (selectedItems.length >= 3) break;
            const match = pool.find(
              m => m.name.toLowerCase().includes(kw) && !selectedItems.some(s => s.id === m.id)
            );
            if (match) selectedItems.push(match);
          }
        }

        // Step 4: still not 3 → take first available Firebase products
        if (selectedItems.length < 3) {
          const rest = pool
            .filter(m => !selectedItems.some(s => s.id === m.id))
            .slice(0, 3 - selectedItems.length);
          selectedItems.push(...rest);
        }

        // Transform Firebase items and show them
        const transformed = sortProductsByStock(
          transformMenuItemsToProducts(selectedItems.slice(0, 3))
        );
        if (transformed.length > 0) setTopItems(transformed);
      } catch (error) {
        console.log('BestSeller fetch error:', error);
        // keep showing foodData fallback
      }
    };

    fetchTopItems();
  }, [selectedBranch]);

  // Don't render section until we have items
  if (loading) return null;
  if (topItems.length === 0) return null;

  return (
    <section className="overflow-hidden py-10 sm:py-14" style={{ backgroundColor: '#ffffff' }}>
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <span className="flex items-center gap-2 text-sm font-semibold text-green-600 mb-1" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              Most Popular
            </span>
            <h2 className="font-bold text-xl sm:text-2xl text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              Customer&apos;s Choice
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* <!-- Customer's Choice items - Top 3 most ordered items from API --> */}
          {topItems.map((item, key) => (
            <AnimatedWrapper 
              key={key} 
              animation="fade-in-up" 
              delay={key * 250}
              threshold={0.1}
            >
              <SingleItem item={item} />
            </AnimatedWrapper>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            href="/shop-without-sidebar"
            className="inline-flex items-center gap-2 font-bold text-sm tracking-wide uppercase text-white py-3.5 px-10 rounded-full transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
            style={{ background: 'linear-gradient(135deg, #4ade80, #16a34a)', fontFamily: "'Montserrat', sans-serif" }}
          >
            View All
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BestSeller;
