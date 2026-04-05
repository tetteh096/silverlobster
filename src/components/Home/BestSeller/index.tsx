"use client";
import React, { useState, useEffect } from "react";
import SingleItem from "./SingleItem";
import Image from "next/image";
import Link from "next/link";
import { foodData } from "./foodData";
import AnimatedWrapper from "@/components/Common/AnimatedWrapper";
import { useBranch } from "@/app/context/BranchContext";
import { MenuItem } from "@/types/smartsale";
import { transformMenuItemsToProducts, sortProductsByStock } from "@/utils/productTransform";
import { Product } from "@/types/product";

const BestSeller = () => {
  const [topItems, setTopItems] = useState(foodData); // Default: show 3 food items
  const { selectedBranch } = useBranch();

  // Fetch top 3 items from SmartSale API when branch is selected
  useEffect(() => {
    const fetchTopItems = async () => {
      if (!selectedBranch) {
        setTopItems(foodData);
        return;
      }

      try {
        const response = await fetch(`/api/menu?storeID=${selectedBranch.id}`);
        const data = await response.json();
        
        if (data.success && data.menu && data.menu.length > 0) {
          // Search for common dishes: Jollof, Fufu, and Rice dishes
          const menuItems = data.menu;
          
          // Filter out EXTRA items and other non-main dishes
          const mainDishes = menuItems.filter((item: MenuItem) => {
            const nameUpper = item.name.toUpperCase();
            // Exclude EXTRA items, RAW MATERIAL, SERVICE items
            return !nameUpper.includes('EXTRA') && 
                   item.type !== 'RAW MATERIAL' && 
                   item.type !== 'SERVICE' &&
                   item.price > 0; // Only items with price
          });
          
          // Find Jollof dishes
          const jollofDishes = mainDishes.filter((item: MenuItem) => 
            item.name.toLowerCase().includes('jollof')
          );
          
          // Find Fufu dishes
          const fufuDishes = mainDishes.filter((item: MenuItem) => 
            item.name.toLowerCase().includes('fufu')
          );
          
          // Find Banku dishes (but exclude "Banku and Soup" combinations)
          const bankuDishes = mainDishes.filter((item: MenuItem) => {
            const nameLower = item.name.toLowerCase();
            return nameLower.includes('banku') && !nameLower.includes('soup');
          });
          
          // Find Tilapia dishes
          const tilapiaDishes = mainDishes.filter((item: MenuItem) => {
            const nameLower = item.name.toLowerCase();
            return (nameLower.includes('tilapia') || 
                   (nameLower.includes('fish') && nameLower.includes('grilled'))) &&
                   !nameLower.includes('soup');
          });
          
          // Build the selection: Prioritize Jollof, Fufu, Banku, and Tilapia
          const selectedItems: MenuItem[] = [];
          
          // Add one Jollof dish (priority 1)
          if (jollofDishes.length > 0) {
            selectedItems.push(jollofDishes[0]);
          }
          
          // Add one Fufu dish (priority 2)
          if (fufuDishes.length > 0 && selectedItems.length < 3) {
            const fufuToAdd = fufuDishes.find(f => !selectedItems.some(s => s.id === f.id));
            if (fufuToAdd) selectedItems.push(fufuToAdd);
          }
          
          // Add one Banku dish (priority 3)
          if (bankuDishes.length > 0 && selectedItems.length < 3) {
            const bankuToAdd = bankuDishes.find(b => !selectedItems.some(s => s.id === b.id));
            if (bankuToAdd) selectedItems.push(bankuToAdd);
          }
          
          // Add one Tilapia dish (priority 4)
          if (tilapiaDishes.length > 0 && selectedItems.length < 3) {
            const tilapiaToAdd = tilapiaDishes.find(t => !selectedItems.some(s => s.id === t.id));
            if (tilapiaToAdd) selectedItems.push(tilapiaToAdd);
          }
          
          // If we still don't have 3 items, fill with other popular dishes
          if (selectedItems.length < 3) {
            const remaining = mainDishes.filter((item: MenuItem) => 
              !selectedItems.some(selected => selected.id === item.id)
            ).slice(0, 3 - selectedItems.length);
            selectedItems.push(...remaining);
          }
          
          // If we don't have 3 items yet, fill with other popular main dishes
          if (selectedItems.length < 3) {
            const remaining = mainDishes.filter((item: MenuItem) => 
              !selectedItems.some(selected => selected.id === item.id)
            ).slice(0, 3 - selectedItems.length);
            selectedItems.push(...remaining);
          }
          
          // Transform to products and limit to 3
          const transformedProducts = transformMenuItemsToProducts(selectedItems.slice(0, 3));
          // Sort by stock: in-stock items prioritized
          const sortedProducts = sortProductsByStock(transformedProducts);
          
          // If we have fewer than 3 products, fill with fallback unrated products
          if (sortedProducts.length < 3) {
            const fallbackNeeded = 3 - sortedProducts.length;
            const fallbackProducts = foodData.slice(0, fallbackNeeded);
            setTopItems([...sortedProducts, ...fallbackProducts]);
          } else {
            setTopItems(sortedProducts);
          }
        } else {
          // Keep default items if API fails or no items
          setTopItems(foodData);
        }
      } catch (error) {
        console.log('Using default items:', error);
        setTopItems(foodData);
      }
    };

    fetchTopItems();
  }, [selectedBranch]);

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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7.5">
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
