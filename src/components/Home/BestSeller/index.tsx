"use client";
import React, { useState, useEffect } from "react";
import SingleItem from "./SingleItem";
import Image from "next/image";
import Link from "next/link";
import { foodData } from "./foodData";
import AnimatedWrapper from "@/components/Common/AnimatedWrapper";

const BestSeller = () => {
  const [topItems, setTopItems] = useState(foodData); // Default: show 3 food items

  // Fetch top 3 most ordered items from API
  useEffect(() => {
    const fetchTopItems = async () => {
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const response = await fetch(`${API_BASE_URL}/api/menu/most-ordered?limit=3`);
        
        if (response.ok) {
          const apiData = await response.json();
          // Adjust based on your API response structure
          // Example: setTopItems(apiData.items || apiData.slice(0, 3));
          if (apiData.items && apiData.items.length > 0) {
            setTopItems(apiData.items.slice(0, 3));
          } else if (Array.isArray(apiData) && apiData.length > 0) {
            setTopItems(apiData.slice(0, 3));
          }
        }
      } catch (error) {
        console.log('Using default items:', error);
        // Keep default items if API fails
        setTopItems(foodData);
      }
    };

    // Uncomment to enable API fetching:
    // fetchTopItems();
  }, []);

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
