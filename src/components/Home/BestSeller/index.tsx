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
    <section className="overflow-hidden py-15" style={{ backgroundColor: '#ffffff' }}>
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* <!-- section title --> */}
        <div className="mb-10 flex items-center justify-between">
          <div>
            <span className="flex items-center gap-2.5 font-medium text-dark mb-1.5">
              <Image
                src="/images/icons/icon-07.svg"
                alt="icon"
                width={17}
                height={17}
              />
              Most Popular
            </span>
            <h2 className="font-semibold text-xl xl:text-heading-5 text-dark">
              Customer's Choice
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

        <div className="text-center mt-12.5">
          <Link
            href="/shop-without-sidebar"
            className="btn btn-primary inline-block"
            style={{
              color: 'var(--gold-crayola)',
              fontSize: '1rem',
              fontWeight: 'var(--weight-bold)',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              border: '2px solid var(--gold-crayola)',
              padding: '12px 45px',
              position: 'relative',
              overflow: 'hidden',
              zIndex: 1,
              transition: 'var(--transition-2)'
            }}
          >
            <span className="text text-1">View All</span>
            <span className="text text-2" aria-hidden="true" style={{
              position: 'absolute',
              top: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              minWidth: 'max-content',
              color: 'var(--smoky-black-1)'
            }}>View All</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BestSeller;
