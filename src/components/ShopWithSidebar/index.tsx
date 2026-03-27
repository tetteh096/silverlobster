"use client";
import React, { useState, useEffect } from "react";
import Breadcrumb from "../Common/Breadcrumb";
import CustomSelect from "./CustomSelect";
import CategoryDropdown from "./CategoryDropdown";
import GenderDropdown from "./GenderDropdown";
import PriceDropdown from "./PriceDropdown";
import shopData from "../Shop/shopData";
import SingleGridItem from "../Shop/SingleGridItem";
import SingleListItem from "../Shop/SingleListItem";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useBranch } from "@/app/context/BranchContext";
import { Product } from "@/types/product";
import { MenuItem } from "@/types/smartsale";
import { transformMenuItemsToProducts, sortProductsByStock } from "@/utils/productTransform";

const ShopWithSidebar = () => {
  const searchParams = useSearchParams();
  const [productStyle, setProductStyle] = useState("grid");
  const [productSidebar, setProductSidebar] = useState(false);
  const [stickyMenu, setStickyMenu] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [displayedProducts, setDisplayedProducts] = useState<Product[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>(() => searchParams.get("q") ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderingOpen, setOrderingOpen] = useState(true);
  const [orderingStatusReason, setOrderingStatusReason] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 24;
  const { selectedBranch } = useBranch();

  // Sync search field with URL query (e.g. when arriving from header search or shared link)
  useEffect(() => {
    const q = searchParams.get("q") ?? "";
    setSearchQuery(q);
  }, [searchParams]);

  // Calculate max price from products
  const maxPrice = React.useMemo(() => {
    if (products.length === 0) return 100;
    const prices = products.map(p => p.discountedPrice || p.price || 0);
    const max = Math.max(...prices);
    // Round up to nearest 10
    return Math.ceil(max / 10) * 10;
  }, [products]);

  // Initialize price range state
  const [priceRange, setPriceRange] = useState({ from: 0, to: 100 });

  // Update price range when max price changes (when products load)
  useEffect(() => {
    if (maxPrice > 0 && maxPrice !== 100) {
      setPriceRange(prev => ({ from: prev.from, to: maxPrice }));
    }
  }, [maxPrice]);

  // Fetch menu items from SmartSale API when branch is selected
  useEffect(() => {
    async function fetchMenu() {
      if (!selectedBranch) {
        setProducts([]);
        setOrderingOpen(true);
        setOrderingStatusReason('');
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`/api/menu?storeID=${selectedBranch.id}`);
        const data = await response.json();

        setOrderingOpen(data?.orderingOpen !== false);
        setOrderingStatusReason(data?.orderingStatusReason || '');

        if (data.success && data.menu) {
          console.log('✅ Menu loaded:', data.menu.length, 'items from', selectedBranch.name);
          const transformedProducts = transformMenuItemsToProducts(data.menu);
          // Sort products: in-stock first, then out-of-stock
          const sortedProducts = sortProductsByStock(transformedProducts);
          setProducts(sortedProducts);
          setFilteredProducts(sortedProducts);
        } else {
          console.error('❌ Failed to load menu:', data);
          setError('Failed to load menu');
          setProducts([]);
        }
      } catch (err) {
        console.error('Error loading menu:', err);
        setError('Failed to load menu. Please try again.');
        setProducts([]);
        setOrderingOpen(true);
        setOrderingStatusReason('');
      } finally {
        setLoading(false);
      }
    }

    fetchMenu();
  }, [selectedBranch]);

  const handleStickyMenu = () => {
    if (window.scrollY >= 80) {
      setStickyMenu(true);
    } else {
      setStickyMenu(false);
    }
  };

  const options = [
    { label: "Latest Items", value: "0" },
    { label: "Most Popular", value: "1" },
    { label: "Price: Low to High", value: "2" },
    { label: "Price: High to Low", value: "3" },
  ];

  // Generate categories from menu items (using ORIGINAL categories from Firebase)
  const categories = React.useMemo(() => {
    if (products.length === 0) {
      return [
        { name: "Main Dishes", products: 0, isRefined: false, value: 'main' },
        { name: "Sides", products: 0, isRefined: false, value: 'sides' },
        { name: "Drinks", products: 0, isRefined: false, value: 'drinks' },
      ];
    }

    // Use original categories from Firebase (LUNCH, EVERYDAY MENU, etc.)
    const categoryCounts: Record<string, { count: number; value: string; displayName: string }> = {};
    
    products.forEach((product: any) => {
      // Prefer originalCategory, fallback to category, then mapped category
      const originalCat = product.originalCategory || product.originalDept || '';
      const mappedCat = product.category || 'main';
      
      // Use original category if available, otherwise use mapped
      const categoryValue = originalCat || mappedCat;
      const displayName = originalCat 
        ? originalCat.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
        : (mappedCat === 'main' ? 'Main Dishes' : mappedCat === 'sides' ? 'Sides' : 'Drinks');
      
      if (!categoryCounts[categoryValue]) {
        categoryCounts[categoryValue] = { count: 0, value: categoryValue, displayName };
      }
      categoryCounts[categoryValue].count += 1;
    });

    // Sort by count (most items first)
    return Object.entries(categoryCounts)
      .map(([value, data]) => ({
        name: data.displayName,
        products: data.count,
        value: value,
        isRefined: selectedCategories.includes(value) || (selectedCategories.length === 0 && false),
      }))
      .sort((a, b) => b.products - a.products);
  }, [products, selectedCategories]);

  // Filter products based on selected categories, search query, and price range
  useEffect(() => {
    let filtered = products;

    // Filter by category
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((product: any) => {
        const originalCat = product.originalCategory || product.originalDept || '';
        const mappedCat = product.category || 'main';
        const categoryValue = originalCat || mappedCat;
        return selectedCategories.includes(categoryValue) || selectedCategories.includes(mappedCat);
      });
    }

    // Filter by search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((product: any) => {
        const title = (product.title || '').toLowerCase();
        const description = (product.description || '').toLowerCase();
        const category = (product.originalCategory || product.category || '').toLowerCase();
        return title.includes(query) || description.includes(query) || category.includes(query);
      });
    }

    // Filter by price range
    if (priceRange.from > 0 || priceRange.to < maxPrice) {
      filtered = filtered.filter((product: any) => {
        const price = product.discountedPrice || product.price || 0;
        return price >= priceRange.from && price <= priceRange.to;
      });
    }

    setFilteredProducts(filtered);
    // Reset to page 1 when filters change
    setCurrentPage(1);
  }, [selectedCategories, searchQuery, priceRange, products, maxPrice]);

  // Pagination: Update displayed products based on current page
  useEffect(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    setDisplayedProducts(filteredProducts.slice(startIndex, endIndex));
  }, [filteredProducts, currentPage]);

  // Calculate total pages
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const resultStart = filteredProducts.length === 0 ? 0 : ((currentPage - 1) * itemsPerPage) + 1;
  const resultEnd = filteredProducts.length === 0 ? 0 : Math.min(currentPage * itemsPerPage, filteredProducts.length);

  // Handle category selection
  const handleCategoryToggle = (categoryValue: string) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryValue)) {
        return prev.filter(c => c !== categoryValue);
      } else {
        return [...prev, categoryValue];
      }
    });
  };

  // Remove gender filter for food items
  const genders: any[] = [];

  useEffect(() => {
    window.addEventListener("scroll", handleStickyMenu);

    // closing sidebar while clicking outside
    function handleClickOutside(event) {
      if (!event.target.closest(".sidebar-content")) {
        setProductSidebar(false);
      }
    }

    if (productSidebar) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  });

  return (
    <>
      {/* Hero Section with Image */}
      <div className="relative w-full h-[250px] sm:h-[350px] md:h-[450px] lg:h-[500px] overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 w-full h-full">
          <Image
            src="/images/top-view-vegetable-soup-with-meat-inside-plate-grey.jpg"
            alt="Browse Menu"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/60"></div>
        </div>

        {/* Content Overlay */}
        <div className="relative z-10 h-full flex items-center justify-end pt-20 sm:pt-24">
          <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0 text-right">
            <h1 className="font-bold text-white text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-4 sm:mb-5 drop-shadow-2xl" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
              Browse Menu
            </h1>
            {selectedBranch && (
              <p className="text-white text-base sm:text-lg md:text-xl mb-3 drop-shadow-lg">
                {selectedBranch.name}
              </p>
            )}
            <p className="text-white text-lg sm:text-xl md:text-2xl mb-5 sm:mb-6 drop-shadow-lg max-w-2xl ml-auto font-light">
              Discover our delicious selection of dishes, freshly prepared with passion
            </p>
            
            {/* Breadcrumb */}
            <div className="flex items-center justify-center gap-2 text-sm sm:text-base">
              <Link 
                href="/" 
                className="text-white/90 hover:text-gold-crayola transition-colors duration-200"
                style={{ color: 'var(--white)' }}
              >
                Home
              </Link>
              <span className="text-white/70">/</span>
              <span className="font-medium" style={{ color: 'var(--gold-crayola)' }}>Browse Menu</span>
            </div>
          </div>
        </div>
      </div>

      <section className="overflow-hidden relative pb-10 sm:pb-20 pt-5 lg:pt-10 xl:pt-16 bg-[#f3f4f6]">
        <div className="max-w-[1170px] w-full mx-auto px-3 sm:px-4 md:px-8 xl:px-0">
          <div className="flex flex-col xl:flex-row gap-4 xl:gap-7.5">
            {/* Mobile Sidebar Overlay */}
            {productSidebar && (
              <div
                className="xl:hidden fixed inset-0 bg-black bg-opacity-50 z-[150]"
                onClick={() => setProductSidebar(false)}
              ></div>
            )}

            {/* <!-- Sidebar Start --> */}
            <div
              className={`sidebar-content fixed xl:z-1 z-[200] left-0 top-0 xl:translate-x-0 xl:static max-w-[310px] xl:max-w-[270px] w-full ease-out duration-200 ${
                productSidebar
                  ? "translate-x-0 bg-white p-4 sm:p-5 h-screen overflow-y-auto shadow-2xl"
                  : "-translate-x-full xl:translate-x-0"
              }`}
            >
              <button
                onClick={() => setProductSidebar(!productSidebar)}
                aria-label="button for product sidebar toggle"
                className={`xl:hidden absolute -right-12 sm:-right-10 flex items-center justify-center w-10 h-10 rounded-md bg-white shadow-lg z-[201] ${
                  stickyMenu
                    ? "lg:top-20 sm:top-34.5 top-35"
                    : "lg:top-24 sm:top-39 top-37"
                }`}
              >
                <svg
                  className="fill-current"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M10.0068 3.44714C10.3121 3.72703 10.3328 4.20146 10.0529 4.5068L5.70494 9.25H20C20.4142 9.25 20.75 9.58579 20.75 10C20.75 10.4142 20.4142 10.75 20 10.75H4.00002C3.70259 10.75 3.43327 10.5742 3.3135 10.302C3.19374 10.0298 3.24617 9.71246 3.44715 9.49321L8.94715 3.49321C9.22704 3.18787 9.70147 3.16724 10.0068 3.44714Z"
                    fill=""
                  />
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M20.6865 13.698C20.5668 13.4258 20.2974 13.25 20 13.25L4.00001 13.25C3.5858 13.25 3.25001 13.5858 3.25001 14C3.25001 14.4142 3.5858 14.75 4.00001 14.75L18.2951 14.75L13.9472 19.4932C13.6673 19.7985 13.6879 20.273 13.9932 20.5529C14.2986 20.8328 14.773 20.8121 15.0529 20.5068L20.5529 14.5068C20.7539 14.2876 20.8063 13.9703 20.6865 13.698Z"
                    fill=""
                  />
                </svg>
              </button>

              <form onSubmit={(e) => e.preventDefault()}>
                <div className="flex flex-col gap-6">
                  {/* Search Section */}
                  <div className="bg-white shadow-1 rounded-lg">
                    <div className="py-3 px-6 border-b-2 border-red-600">
                      <h3 className="text-dark font-semibold text-lg">Search</h3>
                    </div>
                    <div className="p-6">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search here"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full py-2.5 pl-4 pr-10 rounded-lg bg-gray-50 border border-gray-200 focus:border-red-600 focus:outline-none text-sm"
                        />
                        <svg
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* <!-- category box --> */}
                  <CategoryDropdown 
                    categories={categories} 
                    selectedCategories={selectedCategories}
                    onCategoryToggle={handleCategoryToggle}
                  />

                  {/* // <!-- price range box --> */}
                  <PriceDropdown 
                    minPrice={0}
                    maxPrice={maxPrice}
                    priceRange={priceRange}
                    onPriceChange={setPriceRange}
                  />
                </div>
              </form>
            </div>
            {/* // <!-- Sidebar End --> */}

            {/* // <!-- Content Start --> */}
            <div className="xl:max-w-[870px] w-full">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setProductSidebar(!productSidebar)}
                className="xl:hidden w-full mb-4 flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-white shadow-1 text-dark font-medium hover:bg-gray-2 transition-colors"
              >
                <svg
                  className="fill-current"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M3 6C3 5.44772 3.44772 5 4 5H20C20.5523 5 21 5.44772 21 6C21 6.55228 20.5523 7 20 7H4C3.44772 7 3 6.55228 3 6ZM3 12C3 11.4477 3.44772 11 4 11H20C20.5523 11 21 11.4477 21 12C21 12.5523 20.5523 13 20 13H4C3.44772 13 3 12.5523 3 12ZM3 18C3 17.4477 3.44772 17 4 17H20C20.5523 17 21 17.4477 21 18C21 18.5523 20.5523 19 20 19H4C3.44772 19 3 18.5523 3 18Z"
                    fill="currentColor"
                  />
                </svg>
                Filters
              </button>

              {/* Search Bar */}
              <div className="rounded-lg bg-white shadow-1 p-4 mb-4 sm:mb-6">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search dishes, categories..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full py-3 pl-12 pr-10 rounded-lg border-2 border-gray-300 focus:border-primary focus:outline-none text-sm sm:text-base transition-colors"
                  />
                  <svg
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 text-lg font-bold"
                      aria-label="Clear search"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-lg bg-white shadow-1 pl-3 pr-2.5 py-2.5 mb-4 sm:mb-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
                  {/* <!-- top bar left --> */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full sm:w-auto">
                    <p className="text-sm sm:text-base text-gray-700">
                      Showing <span className="text-dark font-semibold">{resultStart} - {resultEnd}</span> of <span className="text-dark font-semibold">{filteredProducts.length}</span> Results
                    </p>

                    <div className="w-full sm:w-auto">
                      <CustomSelect options={options} />
                    </div>
                  </div>

                  {/* <!-- top bar right --> */}
                  <div className="flex items-center gap-2 sm:gap-2.5">
                    <button
                      onClick={() => setProductStyle("grid")}
                      aria-label="button for product grid tab"
                      className={`${
                        productStyle === "grid"
                          ? "bg-blue border-blue text-white"
                          : "text-dark bg-gray-1 border-gray-3"
                      } flex items-center justify-center w-10.5 h-9 rounded-[5px] border ease-out duration-200 hover:bg-blue hover:border-blue hover:text-white`}
                    >
                      <svg
                        className="fill-current"
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M4.836 1.3125C4.16215 1.31248 3.60022 1.31246 3.15414 1.37244C2.6833 1.43574 2.2582 1.57499 1.91659 1.91659C1.57499 2.2582 1.43574 2.6833 1.37244 3.15414C1.31246 3.60022 1.31248 4.16213 1.3125 4.83598V4.914C1.31248 5.58785 1.31246 6.14978 1.37244 6.59586C1.43574 7.06671 1.57499 7.49181 1.91659 7.83341C2.2582 8.17501 2.6833 8.31427 3.15414 8.37757C3.60022 8.43754 4.16213 8.43752 4.83598 8.4375H4.914C5.58785 8.43752 6.14978 8.43754 6.59586 8.37757C7.06671 8.31427 7.49181 8.17501 7.83341 7.83341C8.17501 7.49181 8.31427 7.06671 8.37757 6.59586C8.43754 6.14978 8.43752 5.58787 8.4375 4.91402V4.83601C8.43752 4.16216 8.43754 3.60022 8.37757 3.15414C8.31427 2.6833 8.17501 2.2582 7.83341 1.91659C7.49181 1.57499 7.06671 1.43574 6.59586 1.37244C6.14978 1.31246 5.58787 1.31248 4.91402 1.3125H4.836ZM2.71209 2.71209C2.80983 2.61435 2.95795 2.53394 3.30405 2.4874C3.66632 2.4387 4.15199 2.4375 4.875 2.4375C5.59801 2.4375 6.08368 2.4387 6.44596 2.4874C6.79205 2.53394 6.94018 2.61435 7.03791 2.71209C7.13565 2.80983 7.21607 2.95795 7.2626 3.30405C7.31131 3.66632 7.3125 4.15199 7.3125 4.875C7.3125 5.59801 7.31131 6.08368 7.2626 6.44596C7.21607 6.79205 7.13565 6.94018 7.03791 7.03791C6.94018 7.13565 6.79205 7.21607 6.44596 7.2626C6.08368 7.31131 5.59801 7.3125 4.875 7.3125C4.15199 7.3125 3.66632 7.31131 3.30405 7.2626C2.95795 7.21607 2.80983 7.13565 2.71209 7.03791C2.61435 6.94018 2.53394 6.79205 2.4874 6.44596C2.4387 6.08368 2.4375 5.59801 2.4375 4.875C2.4375 4.15199 2.4387 3.66632 2.4874 3.30405C2.53394 2.95795 2.61435 2.80983 2.71209 2.71209Z"
                          fill=""
                        />
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M13.086 9.5625C12.4121 9.56248 11.8502 9.56246 11.4041 9.62244C10.9333 9.68574 10.5082 9.82499 10.1666 10.1666C9.82499 10.5082 9.68574 10.9333 9.62244 11.4041C9.56246 11.8502 9.56248 12.4121 9.5625 13.086V13.164C9.56248 13.8379 9.56246 14.3998 9.62244 14.8459C9.68574 15.3167 9.82499 15.7418 10.1666 16.0834C10.5082 16.425 10.9333 16.5643 11.4041 16.6276C11.8502 16.6875 12.4121 16.6875 13.0859 16.6875H13.164C13.8378 16.6875 14.3998 16.6875 14.8459 16.6276C15.3167 16.5643 15.7418 16.425 16.0834 16.0834C16.425 15.7418 16.5643 15.3167 16.6276 14.8459C16.6875 14.3998 16.6875 13.8379 16.6875 13.1641V13.086C16.6875 12.4122 16.6875 11.8502 16.6276 11.4041C16.5643 10.9333 16.425 10.5082 16.0834 10.1666C15.7418 9.82499 15.3167 9.68574 14.8459 9.62244C14.3998 9.56246 13.8379 9.56248 13.164 9.5625H13.086ZM10.9621 10.9621C11.0598 10.8644 11.208 10.7839 11.554 10.7374C11.9163 10.6887 12.402 10.6875 13.125 10.6875C13.848 10.6875 14.3337 10.6887 14.696 10.7374C15.0421 10.7839 15.1902 10.8644 15.2879 10.9621C15.3857 11.0598 15.4661 11.208 15.5126 11.554C15.5613 11.9163 15.5625 12.402 15.5625 13.125C15.5625 13.848 15.5613 14.3337 15.5126 14.696C15.4661 15.0421 15.3857 15.1902 15.2879 15.2879C15.1902 15.3857 15.0421 15.4661 14.696 15.5126C14.3337 15.5613 13.848 15.5625 13.125 15.5625C12.402 15.5625 11.9163 15.5613 11.554 15.5126C11.208 15.4661 11.0598 15.3857 10.9621 15.2879C10.8644 15.1902 10.7839 15.0421 10.7374 14.696C10.6887 14.3337 10.6875 13.848 10.6875 13.125C10.6875 12.402 10.6887 11.9163 10.7374 11.554C10.7839 11.208 10.8644 11.0598 10.9621 10.9621Z"
                          fill=""
                        />
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M4.836 9.5625H4.914C5.58786 9.56248 6.14978 9.56246 6.59586 9.62244C7.06671 9.68574 7.49181 9.82499 7.83341 10.1666C8.17501 10.5082 8.31427 10.9333 8.37757 11.4041C8.43754 11.8502 8.43752 12.4121 8.4375 13.086V13.164C8.43752 13.8378 8.43754 14.3998 8.37757 14.8459C8.31427 15.3167 8.17501 15.7418 7.83341 16.0834C7.49181 16.425 7.06671 16.5643 6.59586 16.6276C6.14979 16.6875 5.58789 16.6875 4.91405 16.6875H4.83601C4.16217 16.6875 3.60022 16.6875 3.15414 16.6276C2.6833 16.5643 2.2582 16.425 1.91659 16.0834C1.57499 15.7418 1.43574 15.3167 1.37244 14.8459C1.31246 14.3998 1.31248 13.8379 1.3125 13.164V13.086C1.31248 12.4122 1.31246 11.8502 1.37244 11.4041C1.43574 10.9333 1.57499 10.5082 1.91659 10.1666C2.2582 9.82499 2.6833 9.68574 3.15414 9.62244C3.60023 9.56246 4.16214 9.56248 4.836 9.5625ZM3.30405 10.7374C2.95795 10.7839 2.80983 10.8644 2.71209 10.9621C2.61435 11.0598 2.53394 11.208 2.4874 11.554C2.4387 11.9163 2.4375 12.402 2.4375 13.125C2.4375 13.848 2.4387 14.3337 2.4874 14.696C2.53394 15.0421 2.61435 15.1902 2.71209 15.2879C2.80983 15.3857 2.95795 15.4661 3.30405 15.5126C3.66632 15.5613 4.15199 15.5625 4.875 15.5625C5.59801 15.5625 6.08368 15.5613 6.44596 15.5126C6.79205 15.4661 6.94018 15.3857 7.03791 15.2879C7.13565 15.1902 7.21607 15.0421 7.2626 14.696C7.31131 14.3337 7.3125 13.848 7.3125 13.125C7.3125 12.402 7.31131 11.9163 7.2626 11.554C7.21607 11.208 7.13565 11.0598 7.03791 10.9621C6.94018 10.8644 6.79205 10.7839 6.44596 10.7374C6.08368 10.6887 5.59801 10.6875 4.875 10.6875C4.15199 10.6875 3.66632 10.6887 3.30405 10.7374Z"
                          fill=""
                        />
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M13.086 1.3125C12.4122 1.31248 11.8502 1.31246 11.4041 1.37244C10.9333 1.43574 10.5082 1.57499 10.1666 1.91659C9.82499 2.2582 9.68574 2.6833 9.62244 3.15414C9.56246 3.60023 9.56248 4.16214 9.5625 4.836V4.914C9.56248 5.58786 9.56246 6.14978 9.62244 6.59586C9.68574 7.06671 9.82499 7.49181 10.1666 7.83341C10.5082 8.17501 10.9333 8.31427 11.4041 8.37757C11.8502 8.43754 12.4121 8.43752 13.086 8.4375H13.164C13.8378 8.43752 14.3998 8.43754 14.8459 8.37757C15.3167 8.31427 15.7418 8.17501 16.0834 7.83341C16.425 7.49181 16.5643 7.06671 16.6276 6.59586C16.6875 6.14978 16.6875 5.58787 16.6875 4.91402V4.83601C16.6875 4.16216 16.6875 3.60022 16.6276 3.15414C16.5643 2.6833 16.425 2.2582 16.0834 1.91659C15.7418 1.57499 15.3167 1.43574 14.8459 1.37244C14.3998 1.31246 13.8379 1.31248 13.164 1.3125H13.086ZM10.9621 2.71209C11.0598 2.61435 11.208 2.53394 11.554 2.4874C11.9163 2.4387 12.402 2.4375 13.125 2.4375C13.848 2.4375 14.3337 2.4387 14.696 2.4874C15.0421 2.53394 15.1902 2.61435 15.2879 2.71209C15.3857 2.80983 15.4661 2.95795 15.5126 3.30405C15.5613 3.66632 15.5625 4.15199 15.5625 4.875C15.5625 5.59801 15.5613 6.08368 15.5126 6.44596C15.4661 6.79205 15.3857 6.94018 15.2879 7.03791C15.1902 7.13565 15.0421 7.21607 14.696 7.2626C14.3337 7.31131 13.848 7.3125 13.125 7.3125C12.402 7.3125 11.9163 7.31131 11.554 7.2626C11.208 7.21607 11.0598 7.13565 10.9621 7.03791C10.8644 6.94018 10.7839 6.79205 10.7374 6.44596C10.6887 6.08368 10.6875 5.59801 10.6875 4.875C10.6875 4.15199 10.6887 3.66632 10.7374 3.30405C10.7839 2.95795 10.8644 2.80983 10.9621 2.71209Z"
                          fill=""
                        />
                      </svg>
                    </button>

                    <button
                      onClick={() => setProductStyle("list")}
                      aria-label="button for product list tab"
                      className={`${
                        productStyle === "list"
                          ? "bg-blue border-blue text-white"
                          : "text-dark bg-gray-1 border-gray-3"
                      } flex items-center justify-center w-10.5 h-9 rounded-[5px] border ease-out duration-200 hover:bg-blue hover:border-blue hover:text-white`}
                    >
                      <svg
                        className="fill-current"
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M4.4234 0.899903C3.74955 0.899882 3.18763 0.899864 2.74155 0.959838C2.2707 1.02314 1.8456 1.16239 1.504 1.504C1.16239 1.8456 1.02314 2.2707 0.959838 2.74155C0.899864 3.18763 0.899882 3.74953 0.899903 4.42338V4.5014C0.899882 5.17525 0.899864 5.73718 0.959838 6.18326C1.02314 6.65411 1.16239 7.07921 1.504 7.42081C1.8456 7.76241 2.2707 7.90167 2.74155 7.96497C3.18763 8.02495 3.74953 8.02493 4.42339 8.02491H4.5014C5.17525 8.02493 14.7372 8.02495 15.1833 7.96497C15.6541 7.90167 16.0792 7.76241 16.4208 7.42081C16.7624 7.07921 16.9017 6.65411 16.965 6.18326C17.0249 5.73718 17.0249 5.17527 17.0249 4.50142V4.42341C17.0249 3.74956 17.0249 3.18763 16.965 2.74155C16.9017 2.2707 16.7624 1.8456 16.4208 1.504C16.0792 1.16239 15.6541 1.02314 15.1833 0.959838C14.7372 0.899864 5.17528 0.899882 4.50142 0.899903H4.4234ZM2.29949 2.29949C2.39723 2.20175 2.54535 2.12134 2.89145 2.07481C3.25373 2.0261 3.7394 2.0249 4.4624 2.0249C5.18541 2.0249 14.6711 2.0261 15.0334 2.07481C15.3795 2.12134 15.5276 2.20175 15.6253 2.29949C15.7231 2.39723 15.8035 2.54535 15.85 2.89145C15.8987 3.25373 15.8999 3.7394 15.8999 4.4624C15.8999 5.18541 15.8987 5.67108 15.85 6.03336C15.8035 6.37946 15.7231 6.52758 15.6253 6.62532C15.5276 6.72305 15.3795 6.80347 15.0334 6.85C14.6711 6.89871 5.18541 6.8999 4.4624 6.8999C3.7394 6.8999 3.25373 6.89871 2.89145 6.85C2.54535 6.80347 2.39723 6.72305 2.29949 6.62532C2.20175 6.52758 2.12134 6.37946 2.07481 6.03336C2.0261 5.67108 2.0249 5.18541 2.0249 4.4624C2.0249 3.7394 2.0261 3.25373 2.07481 2.89145C2.12134 2.54535 2.20175 2.39723 2.29949 2.29949Z"
                          fill=""
                        />
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M4.4234 9.1499H4.5014C5.17526 9.14988 14.7372 9.14986 15.1833 9.20984C15.6541 9.27314 16.0792 9.41239 16.4208 9.754C16.7624 10.0956 16.9017 10.5207 16.965 10.9915C17.0249 11.4376 17.0249 11.9995 17.0249 12.6734V12.7514C17.0249 13.4253 17.0249 13.9872 16.965 14.4333C16.9017 14.9041 16.7624 15.3292 16.4208 15.6708C16.0792 16.0124 15.6541 16.1517 15.1833 16.215C14.7372 16.2749 5.17529 16.2749 4.50145 16.2749H4.42341C3.74957 16.2749 3.18762 16.2749 2.74155 16.215C2.2707 16.1517 1.8456 16.0124 1.504 15.6708C1.16239 15.3292 1.02314 14.9041 0.959838 14.4333C0.899864 13.9872 0.899882 13.4253 0.899903 12.7514V12.6734C0.899882 11.9996 0.899864 11.4376 0.959838 10.9915C1.02314 10.5207 1.16239 10.0956 1.504 9.754C1.8456 9.41239 2.2707 9.27314 2.74155 9.20984C3.18763 9.14986 3.74955 9.14988 4.4234 9.1499ZM2.89145 10.3248C2.54535 10.3713 2.39723 10.4518 2.29949 10.5495C2.20175 10.6472 2.12134 10.7954 2.07481 11.1414C2.0261 11.5037 2.0249 11.9894 2.0249 12.7124C2.0249 13.4354 2.0261 13.9211 2.07481 14.2834C2.12134 14.6295 2.20175 14.7776 2.29949 14.8753C2.39723 14.9731 2.54535 15.0535 2.89145 15.1C3.25373 15.1487 3.7394 15.1499 4.4624 15.1499C5.18541 15.1499 14.6711 15.1487 15.0334 15.1C15.3795 15.0535 15.5276 14.9731 15.6253 14.8753C15.7231 14.7776 15.8035 14.6295 15.85 14.2834C15.8987 13.9211 15.8999 13.4354 15.8999 12.7124C15.8999 11.9894 15.8987 11.5037 15.85 11.1414C15.8035 10.7954 15.7231 10.6472 15.6253 10.5495C15.5276 10.4518 15.3795 10.3713 15.0334 10.3248C14.6711 10.2761 5.18541 10.2749 4.4624 10.2749C3.7394 10.2749 3.25373 10.2761 2.89145 10.3248Z"
                          fill=""
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* Featured/Popular Section */}
              {selectedBranch && filteredProducts.length > 0 && currentPage === 1 && (
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-dark">Featured & Popular</h2>
                    <span className="text-sm text-gray-600">Top picks from our menu</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                    {filteredProducts
                      .filter((p: any) => {
                        // Show items with prices between 20-50 as featured (adjustable)
                        return p.price >= 20 && p.price <= 50;
                      })
                      .slice(0, 8)
                      .map((item, key) => (
                        <SingleGridItem item={item} key={`featured-${key}`} />
                      ))}
                  </div>
                  <div className="border-t border-gray-200 pt-6">
                    <h2 className="text-2xl font-bold text-dark mb-4">All Menu Items</h2>
                  </div>
                </div>
              )}

              {/* <!-- Products Grid Tab Content Start --> */}
              {!selectedBranch ? (
                <div className="py-12 text-center">
                  <div className="bg-gray-50 rounded-lg p-8 max-w-md mx-auto">
                    <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Select a Branch</h3>
                    <p className="text-gray-600 mb-4">Please select a branch from the dropdown in the header to view menu items and place orders.</p>
                    <p className="text-sm text-gray-500">Look for the branch selector in the top navigation bar</p>
                  </div>
                </div>
              ) : loading ? (
                <div className="text-center py-12">
                  <div className="inline-block w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="text-gray-600">Loading menu items...</p>
                </div>
              ) : error ? (
                <div className="text-center py-12">
                  <p className="text-red-500 mb-4">{error}</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-2 bg-primary text-white rounded hover:bg-primary-dark"
                  >
                    Retry
                  </button>
                </div>
              ) : products.length === 0 ? (
                orderingOpen ? (
                  <div className="text-center py-12">
                    <div className="bg-gray-50 rounded-lg p-8 max-w-2xl mx-auto border border-gray-200">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">No Menu Available Yet</h3>
                      <p className="text-gray-600 mb-2">This branch is open, but no items are currently available online.</p>
                      <p className="text-sm text-gray-500">Please check again soon or choose another branch.</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="bg-amber-50 rounded-lg p-8 max-w-2xl mx-auto border border-amber-200">
                      <h3 className="text-2xl font-bold text-amber-900 mb-2">Temporarily Closed</h3>
                      <p className="text-amber-800 mb-2">This branch is not accepting online orders right now.</p>
                      <p className="text-sm text-amber-700">Opening soon. Please try again later or select another branch.</p>
                    </div>
                  </div>
                )
              ) : (
                <>
                  {/* Group Traditional Dishes */}
                  {currentPage === 1 && (
                    <>
                      {/* Fufu Dishes Section */}
                      {filteredProducts.some((p: any) => 
                        p.title?.toUpperCase().includes('FUFU') || p.title?.toUpperCase().includes('FUFU')
                      ) && (
                        <div className="mb-8">
                          <h3 className="text-xl font-semibold text-dark mb-4">
                            Traditional Fufu Dishes
                          </h3>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                            {filteredProducts
                              .filter((p: any) => 
                                p.title?.toUpperCase().includes('FUFU')
                              )
                              .slice(0, 8)
                              .map((item, key) => (
                                <SingleGridItem item={item} key={`fufu-${key}`} />
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Banku Dishes Section */}
                      {filteredProducts.some((p: any) => 
                        p.title?.toUpperCase().includes('BANKU')
                      ) && (
                        <div className="mb-8">
                          <h3 className="text-xl font-semibold text-dark mb-4">
                            Banku Dishes
                          </h3>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                            {filteredProducts
                              .filter((p: any) => 
                                p.title?.toUpperCase().includes('BANKU')
                              )
                              .slice(0, 8)
                              .map((item, key) => (
                                <SingleGridItem item={item} key={`banku-${key}`} />
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Rice Dishes Section */}
                      {filteredProducts.some((p: any) => 
                        p.title?.toUpperCase().includes('RICE') || 
                        p.title?.toUpperCase().includes('JOLLOF') ||
                        p.title?.toUpperCase().includes('FRIED RICE')
                      ) && (
                        <div className="mb-8">
                          <h3 className="text-xl font-semibold text-dark mb-4">
                            Rice Dishes
                          </h3>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                            {filteredProducts
                              .filter((p: any) => 
                                p.title?.toUpperCase().includes('RICE') || 
                                p.title?.toUpperCase().includes('JOLLOF') ||
                                p.title?.toUpperCase().includes('FRIED RICE')
                              )
                              .slice(0, 8)
                              .map((item, key) => (
                                <SingleGridItem item={item} key={`rice-${key}`} />
                              ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {/* All Products Grid */}
                  <div
                    className={`${
                      productStyle === "grid"
                        ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6"
                        : "flex flex-col gap-7.5"
                    }`}
                  >
                    {displayedProducts.map((item, key) =>
                      productStyle === "grid" ? (
                        <SingleGridItem item={item} key={key} />
                      ) : (
                        <SingleListItem item={item} key={key} />
                      )
                    )}
                  </div>
                </>
              )}
              {/* <!-- Products Grid Tab Content End --> */}

              {/* <!-- Products Pagination Start --> */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-8 sm:mt-12 lg:mt-15">
                  <div className="bg-white shadow-1 rounded-md p-1.5 sm:p-2 overflow-x-auto">
                    <ul className="flex items-center gap-1 sm:gap-0">
                      <li>
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={currentPage === 1}
                          aria-label="Previous page"
                          className={`flex items-center justify-center w-8 h-9 ease-out duration-200 rounded-[3px] ${
                            currentPage === 1 
                              ? 'text-gray-4 cursor-not-allowed' 
                              : 'hover:text-white hover:bg-blue cursor-pointer'
                          }`}
                        >
                          <svg
                            className="fill-current"
                            width="18"
                            height="18"
                            viewBox="0 0 18 18"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M12.1782 16.1156C12.0095 16.1156 11.8407 16.0594 11.7282 15.9187L5.37197 9.45C5.11885 9.19687 5.11885 8.80312 5.37197 8.55L11.7282 2.08125C11.9813 1.82812 12.3751 1.82812 12.6282 2.08125C12.8813 2.33437 12.8813 2.72812 12.6282 2.98125L6.72197 9L12.6563 15.0187C12.9095 15.2719 12.9095 15.6656 12.6563 15.9187C12.4876 16.0312 12.347 16.1156 12.1782 16.1156Z"
                              fill=""
                            />
                          </svg>
                        </button>
                      </li>

                      {/* Generate page numbers */}
                      {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 7) {
                          pageNum = i + 1;
                        } else if (currentPage <= 4) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 3) {
                          pageNum = totalPages - 6 + i;
                        } else {
                          pageNum = currentPage - 3 + i;
                        }

                        return (
                          <li key={pageNum}>
                            <button
                              onClick={() => setCurrentPage(pageNum)}
                              className={`flex py-1.5 px-2.5 sm:px-3.5 text-sm sm:text-base duration-200 rounded-[3px] min-w-[32px] sm:min-w-0 justify-center ${
                                currentPage === pageNum
                                  ? 'bg-blue text-white hover:text-white hover:bg-blue'
                                  : 'hover:text-white hover:bg-blue'
                              }`}
                            >
                              {pageNum}
                            </button>
                          </li>
                        );
                      })}

                      {totalPages > 7 && currentPage < totalPages - 3 && (
                        <li className="hidden md:block">
                          <span className="flex py-1.5 px-2.5 sm:px-3.5 text-sm sm:text-base min-w-[32px] sm:min-w-0 justify-center">
                            ...
                          </span>
                        </li>
                      )}

                      {totalPages > 7 && (
                        <li>
                          <button
                            onClick={() => setCurrentPage(totalPages)}
                            className={`flex py-1.5 px-2.5 sm:px-3.5 text-sm sm:text-base duration-200 rounded-[3px] hover:text-white hover:bg-blue min-w-[32px] sm:min-w-0 justify-center ${
                              currentPage === totalPages ? 'bg-blue text-white' : ''
                            }`}
                          >
                            {totalPages}
                          </button>
                        </li>
                      )}

                      <li>
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                          disabled={currentPage === totalPages}
                          aria-label="Next page"
                          className={`flex items-center justify-center w-8 h-9 ease-out duration-200 rounded-[3px] ${
                            currentPage === totalPages 
                              ? 'text-gray-4 cursor-not-allowed' 
                              : 'hover:text-white hover:bg-blue cursor-pointer'
                          }`}
                        >
                          <svg
                            className="fill-current"
                            width="18"
                            height="18"
                            viewBox="0 0 18 18"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M5.82197 16.1156C5.65322 16.1156 5.5126 16.0594 5.37197 15.9469C5.11885 15.6937 5.11885 15.3 5.37197 15.0469L11.2782 9L5.37197 2.98125C5.11885 2.72812 5.11885 2.33437 5.37197 2.08125C5.6251 1.82812 6.01885 1.82812 6.27197 2.08125L12.6282 8.55C12.8813 8.80312 12.8813 9.19687 12.6282 9.45L6.27197 15.9187C6.15947 16.0312 5.99072 16.1156 5.82197 16.1156Z"
                              fill=""
                            />
                          </svg>
                        </button>
                      </li>
                    </ul>
                    <div className="text-center mt-2 text-sm text-gray-600">
                      Showing {resultStart} - {resultEnd} of {filteredProducts.length} items
                    </div>
                  </div>
                </div>
              )}
              {/* <!-- Products Pagination End --> */}
            </div>
            {/* // <!-- Content End --> */}
          </div>
        </div>
      </section>
    </>
  );
};

export default ShopWithSidebar;
