"use client";
import React, { useState, useEffect } from "react";
import SingleItem from "./SingleItem";
import Image from "next/image";
import Link from "next/link";
import { foodData } from "./foodData";
import AnimatedWrapper from "@/components/Common/AnimatedWrapper";
import { useBranch } from "@/app/context/BranchContext";
import { MenuItem } from "@/types/smartsale";
import { transformMenuItemsToProducts } from "@/utils/productTransform";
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
          // Get first 3 items from the menu
          const menuItems = data.menu.slice(0, 3);
          const transformedProducts = transformMenuItemsToProducts(menuItems);
          setTopItems(transformedProducts);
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
