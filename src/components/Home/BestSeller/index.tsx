"use client";
import React, { useState, useEffect } from "react";
import SingleItem from "./SingleItem";
import Image from "next/image";
import Link from "next/link";
import { foodData } from "./foodData";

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
    <section className="overflow-hidden bg-white py-15">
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
            <SingleItem item={item} key={key} />
          ))}
        </div>

        <div className="text-center mt-12.5">
          <Link
            href="/shop-without-sidebar"
            className="inline-flex font-medium text-custom-sm py-3 px-7 sm:px-12.5 rounded-md border-gray-3 border bg-gray-1 text-dark ease-out duration-200 hover:bg-dark hover:text-white hover:border-transparent"
          >
            View All
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BestSeller;
