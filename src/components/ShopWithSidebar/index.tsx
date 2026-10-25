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
import { transformMenuItemsToProducts, sortProductsByStock } from "@/utils/productTransform";
import { useLiveMenu } from "@/hooks/useLiveMenu";

const POPULAR_VALUE = "__popular__";

/** Virtual keyword filters + sidebar filter — keep in sync (__drinks__ merged with API "Drinks" below) */
const MENU_KEYWORD_CATEGORY_MAP: Record<string, string[]> = {
  __rice__: ["rice", "jollof", "fried rice", "waakye"],
  __fufu__: ["fufu"],
  __banku__: ["banku"],
  __grills__: ["grilled", "grill", "bbq", "roasted"],
  __soup__: ["soup", "stew", "light soup", "palm soup"],
  __drinks__: ["drink", "water", "juice", "soda", "beer", "malt", "cocoa", "tea", "smoothie"],
};

function normalizeMenuCategoryPart(raw: string): string {
  const titleCase = raw.trim().replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase());
  if (titleCase === "Vegetarian Food") return "Vegetable Food";
  return titleCase;
}

/** Whether a product belongs to a sidebar row (API category name or virtual keyword id). */
function productBelongsToMenuSection(
  product: any,
  value: string,
  displayName: string,
  popularIdSet: Set<string>,
): boolean {
  if (value === POPULAR_VALUE) {
    return popularIdSet.has(String(product.id));
  }
  const kw = MENU_KEYWORD_CATEGORY_MAP[value];
  if (kw) {
    const name = (product.title || "").toLowerCase();
    return kw.some((k) => name.includes(k));
  }
  const rawCat = product.originalCategory || product.originalDept || product.category || "";
  const productCats = rawCat.split(",").map((s: string) => normalizeMenuCategoryPart(s));
  return productCats.includes(displayName) || productCats.includes(value);
}

/** Single "Drinks" row: API category and/or drink keywords (avoids duplicate Drinks + Drinks). */
function productBelongsToDrinksMerged(product: any): boolean {
  const drinkKw = MENU_KEYWORD_CATEGORY_MAP.__drinks__;
  const rawCat = product.originalCategory || product.originalDept || product.category || "";
  const productCats = rawCat.split(",").map((s: string) => normalizeMenuCategoryPart(s));
  const inApi = productCats.includes("Drinks");
  const name = (product.title || "").toLowerCase();
  const inKw = drinkKw.some((k) => name.includes(k));
  return inApi || inKw;
}

/** Best-seller list index (lower = more popular). 9999 = none in this section. */
function minBestSellerRankForSection(
  value: string,
  displayName: string,
  products: Product[],
  bestSellerIdsOrdered: string[],
  popularIdSet: Set<string>,
): number {
  if (!bestSellerIdsOrdered.length) return 9999;
  const indexById = new Map(bestSellerIdsOrdered.map((id, i) => [id, i]));
  let best = 9999;
  for (const p of products) {
    if (!productBelongsToMenuSection(p, value, displayName, popularIdSet)) continue;
    const id = String(p.id);
    let idx = indexById.get(id);
    if (idx === undefined) idx = indexById.get(String(Number(p.id)));
    if (idx !== undefined) best = Math.min(best, idx);
  }
  return best;
}

/**
 * Fixed order: Popular → Rice → Banku → Fufu → Grills → Soups → meals → … → Drinks → uncategorized.
 */
function getMenuSectionSecondaryOrder(name: string, value: string): number {
  if (value === POPULAR_VALUE) return 0;

  const dishKw = ["__rice__", "__banku__", "__fufu__", "__grills__", "__soup__"];
  const di = dishKw.indexOf(value);
  if (di >= 0) return 100 + di;

  const mealOrder = [
    "Fast Food",
    "Local Foods",
    "Breakfast",
    "Noodle",
    "Vegetable Food",
    "Vegetarian Food",
    "Grills",
  ];
  const mi = mealOrder.indexOf(name);
  if (mi >= 0) return 200 + mi;

  if (name === "Drinks" && value === "Drinks") return 850;

  const late = ["Extras", "Snacks"];
  const li = late.indexOf(name);
  if (li >= 0) return 860 + li;

  if (name === "Uncategorized" || name === "Main Dishes") return 950;

  return 400;
}

const ShopWithSidebar = () => {
  const searchParams = useSearchParams();
  const [productStyle, setProductStyle] = useState("grid");
  const [productSidebar, setProductSidebar] = useState(false);
  const [stickyMenu, setStickyMenu] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [displayedProducts, setDisplayedProducts] = useState<Product[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>(() => searchParams.get("q") ?? "");
  const [currentPage, setCurrentPage] = useState(1);
  const [recPage, setRecPage] = useState(0);
  const [bestSellerItemIdsOrdered, setBestSellerItemIdsOrdered] = useState<string[]>([]);
  const itemsPerPage = 24;
  const { selectedBranch } = useBranch();

  // Live menu: re-polls so items that sell out disappear without a page refresh
  const { data: menuData, loading, error, lastUpdated, refresh: refreshMenu } = useLiveMenu(selectedBranch?.id);
  const orderingOpen = menuData?.orderingOpen !== false;
  const products = React.useMemo<Product[]>(
    () => (menuData?.menu ? sortProductsByStock(transformMenuItemsToProducts(menuData.menu)) : []),
    [menuData],
  );
  const hasActiveFilters = selectedCategories.length > 0 || searchQuery.trim() !== "";
  // Menu is scheduled per day in Ghana time (see utils/menuSchedule)
  const todayLabel = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "Africa/Accra" }).format(lastUpdated ?? new Date());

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

  useEffect(() => {
    if (!selectedBranch?.id) {
      setBestSellerItemIdsOrdered([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/best-sellers?storeID=${selectedBranch.id}&limit=40`);
        const data = await res.json();
        if (cancelled || !data?.success || !Array.isArray(data.bestSellers)) {
          setBestSellerItemIdsOrdered([]);
          return;
        }
        setBestSellerItemIdsOrdered(data.bestSellers.map((e: { itemId: string }) => String(e.itemId)));
      } catch {
        if (!cancelled) setBestSellerItemIdsOrdered([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedBranch?.id]);

  const popularProductIdSet = React.useMemo(
    () => new Set(bestSellerItemIdsOrdered.map(String)),
    [bestSellerItemIdsOrdered],
  );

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

  // Generate categories from menu items (using ORIGINAL categories from Firebase + keyword sub-categories)
  const categories = React.useMemo(() => {
    if (products.length === 0) {
      return [
        { name: "Main Dishes", products: 0, isRefined: false, value: 'main' },
        { name: "Sides", products: 0, isRefined: false, value: 'sides' },
        { name: "Drinks", products: 0, isRefined: false, value: 'drinks' },
      ];
    }

    const popularIdSet = new Set(bestSellerItemIdsOrdered.map(String));

    const categoryCounts: Record<string, { count: number; displayName: string }> = {};

    products.forEach((product: any) => {
      const rawCat = product.originalCategory || product.originalDept || product.category || 'Main Dishes';
      const parts = rawCat.split(',').map((s: string) => normalizeMenuCategoryPart(s)).filter(Boolean);
      const seen = new Set<string>();
      parts.forEach((cat: string) => {
        if (seen.has(cat)) return;
        seen.add(cat);
        if (!categoryCounts[cat]) {
          categoryCounts[cat] = { count: 0, displayName: cat };
        }
        categoryCounts[cat].count += 1;
      });
    });

    const keywordMeta: Record<string, string> = {
      __rice__: "Rice Dishes",
      __fufu__: "Fufu Dishes",
      __banku__: "Banku Dishes",
      __grills__: "Grills",
      __soup__: "Soups & Stews",
    };

    Object.entries(MENU_KEYWORD_CATEGORY_MAP).forEach(([value, keywords]) => {
      if (value === "__drinks__") return;
      const count = products.filter((p: any) => {
        const name = (p.title || "").toLowerCase();
        return keywords.some((kw) => name.includes(kw));
      }).length;
      if (count > 0) {
        categoryCounts[value] = { count, displayName: keywordMeta[value] || value };
      }
    });

    const drinksMergedCount = products.filter((p: any) => productBelongsToDrinksMerged(p)).length;
    if (drinksMergedCount > 0) {
      categoryCounts["Drinks"] = { count: drinksMergedCount, displayName: "Drinks" };
    } else {
      delete categoryCounts["Drinks"];
    }

    const popularCount = products.filter((p: any) => popularIdSet.has(String(p.id))).length;
    if (popularCount > 0 && bestSellerItemIdsOrdered.length > 0) {
      categoryCounts[POPULAR_VALUE] = { count: popularCount, displayName: "Popular" };
    }

    return Object.entries(categoryCounts)
      .map(([value, data]) => ({
        name: data.displayName,
        products: data.count,
        value: value,
        isRefined: selectedCategories.includes(value) || (selectedCategories.length === 0 && false),
      }))
      .sort((a, b) => {
        const sa = getMenuSectionSecondaryOrder(a.name, a.value);
        const sb = getMenuSectionSecondaryOrder(b.name, b.value);
        if (sa !== sb) return sa - sb;
        const ra = minBestSellerRankForSection(a.value, a.name, products, bestSellerItemIdsOrdered, popularIdSet);
        const rb = minBestSellerRankForSection(b.value, b.name, products, bestSellerItemIdsOrdered, popularIdSet);
        if (ra !== rb) return ra - rb;
        return b.products - a.products;
      });
  }, [products, selectedCategories, bestSellerItemIdsOrdered]);

  // Filter products based on selected categories, search query, and price range
  useEffect(() => {
    let filtered = products;

    // Filter by category
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((product: any) => {
        return selectedCategories.some((sel) => {
          if (sel === POPULAR_VALUE) {
            return popularProductIdSet.has(String(product.id));
          }
          if (sel === "Drinks") {
            return productBelongsToDrinksMerged(product);
          }
          const kw = MENU_KEYWORD_CATEGORY_MAP[sel];
          if (kw) {
            const productName = (product.title || "").toLowerCase();
            return kw.some((k) => productName.includes(k));
          }
          const rawCat = product.originalCategory || product.originalDept || product.category || "";
          const productCats = rawCat.split(",").map((s: string) => normalizeMenuCategoryPart(s));
          return productCats.includes(sel);
        });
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
  }, [selectedCategories, searchQuery, priceRange, products, maxPrice, popularProductIdSet]);

  // Reset to page 1 when the user changes filters (not on background menu refreshes)
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategories, searchQuery, priceRange]);

  // A section can vanish when its last item sells out; drop it from the selection so the
  // user isn't stuck on an empty filter they can no longer see to un-tick
  useEffect(() => {
    if (products.length === 0) return;
    const available = new Set(categories.map(c => c.value));
    setSelectedCategories(prev => {
      const next = prev.filter(c => available.has(c));
      return next.length === prev.length ? prev : next;
    });
  }, [categories, products.length]);

  // Pagination: Update displayed products based on current page
  useEffect(() => {
    const lastPage = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
    if (currentPage > lastPage) {
      setCurrentPage(lastPage);
      return;
    }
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
      <div className="relative w-full h-[300px] sm:h-[400px] md:h-[500px] lg:h-[600px] overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 w-full h-full">
          <Image
            src="/images/top-view-vegetable-soup-with-meat-inside-plate-grey.jpg"
            alt="Browse Menu"
            fill
            className="object-cover scale-105"
            priority
            sizes="100vw"
          />
          {/* Multi-layered Gradient Overlay for Premium Look */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#16a34a]/90 via-[#16a34a]/40 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#f3f4f6]"></div>
        </div>

        {/* Content Overlay */}
        <div className="relative z-10 h-full flex items-center pt-20 sm:pt-24">
          <div className="max-w-[1440px] w-full mx-auto px-6 sm:px-10 lg:px-16 text-left">
             <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-6 animate-fadeIn">
                <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse"></span>
                <span className="text-[10px] sm:text-xs font-black text-white uppercase tracking-[0.2em]">Explore Our Culinary World</span>
             </div>
            <h1 className="font-bold text-white text-5xl sm:text-6xl md:text-7xl lg:text-8xl mb-4 sm:mb-6 leading-tight drop-shadow-2xl" style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800 }}>
               Browse <span className="text-white">Our</span> <br /> 
               <span style={{ color: 'var(--white)', opacity: 0.9 }}>Exquisite</span> <span className="text-[#D4AF37]">Menu</span>
            </h1>
            
            {selectedBranch && (
              <div className="flex items-center gap-3 mb-8 animate-fadeIn">
                 <div className="w-10 h-[2px] bg-[#D4AF37]"></div>
                 <p className="text-white text-lg sm:text-xl md:text-2xl font-bold uppercase tracking-[0.1em]">
                  {selectedBranch.name}
                </p>
              </div>
            )}
            
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm sm:text-base bg-white/5 backdrop-blur-sm px-6 py-3 rounded-2xl border border-white/10 w-fit">
              <Link 
                href="/" 
                className="text-white/80 hover:text-white transition-colors duration-200 font-bold uppercase tracking-widest text-[10px]"
              >
                Home
              </Link>
              <div className="w-1 h-1 rounded-full bg-white/30 mx-1"></div>
              <span className="font-bold uppercase tracking-widest text-[10px]" style={{ color: '#D4AF37' }}>Browse Menu</span>
            </div>
          </div>
        </div>
      </div>

      <section className="overflow-hidden relative pb-10 sm:pb-20 pt-5 lg:pt-10 xl:pt-16 bg-[#f3f4f6]">
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-10 lg:px-16">
          <div className="flex flex-col xl:flex-row gap-8 xl:gap-12">
            {/* Mobile Sidebar Overlay */}
            {productSidebar && (
              <div
                className="xl:hidden fixed inset-0 bg-black bg-opacity-50 z-[150]"
                onClick={() => setProductSidebar(false)}
              ></div>
            )}

            {/* <!-- Sidebar Start --> */}
            <div
              className={`sidebar-content fixed xl:z-1 z-[200] left-0 top-0 xl:translate-x-0 xl:static max-w-[310px] xl:max-w-[320px] w-full ease-out duration-300 ${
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
                  <div className="bg-white shadow-[0_10px_30px_rgba(0,0,0,0.03)] rounded-[32px] overflow-hidden border-2 border-white">
                    <div className="py-5 px-8 bg-[#16a34a] flex items-center gap-3">
                       <div className="p-2 bg-white/10 rounded-xl">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                       </div>
                      <h3 className="text-white font-black text-xs uppercase tracking-widest leading-none">Quick Search</h3>
                    </div>
                    <div className="p-8">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search for dishes..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full py-4 pl-6 pr-12 rounded-2xl bg-[#F9FAFB] border-2 border-[#F3F4F6] focus:border-[#D4AF37] focus:bg-white focus:outline-none text-sm text-[#16a34a] font-bold transition-all duration-300"
                        />
                        <div className="absolute right-5 top-1/2 -translate-y-1/2">
                           <svg className="w-5 h-5 text-[#16a34a]/20" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6" />
                          </svg>
                        </div>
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
            <div className="xl:flex-1 w-full">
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
              <div className="rounded-[32px] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.02)] border-2 border-white p-4 sm:p-5 mb-8">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search dishes, categories, or keywords..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full py-4 pl-14 pr-12 rounded-[24px] border-2 border-[#F3F4F6] bg-[#F9FAFB] focus:border-[#D4AF37] focus:bg-white focus:outline-none text-base font-bold transition-all duration-300 shadow-inner"
                  />
                  <div className="absolute left-6 top-1/2 transform -translate-y-1/2 opacity-40">
                    <svg
                      className="w-6 h-6 text-[#16a34a]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2.5"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-6 top-1/2 transform -translate-y-1/2 w-8 h-8 rounded-full bg-gray-100 hover:bg-[#D4AF37] hover:text-white transition-all flex items-center justify-center text-gray-400"
                      aria-label="Clear search"
                    >
                      <span className="text-xl leading-none">&times;</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-[32px] bg-white shadow-sm border-2 border-white px-6 py-4 mb-8">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
                  <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
                    {selectedBranch && lastUpdated && (
                      <span
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 border border-green-100 text-[10px] sm:text-[11px] font-black text-[#16a34a] uppercase tracking-[0.15em] whitespace-nowrap"
                        title={`Stock updated ${lastUpdated.toLocaleTimeString()}`}
                      >
                        <span className="relative flex w-2 h-2">
                          <span className="absolute inline-flex w-full h-full rounded-full bg-[#16a34a] opacity-60 animate-ping"></span>
                          <span className="relative inline-flex w-2 h-2 rounded-full bg-[#16a34a]"></span>
                        </span>
                        {todayLabel}&apos;s Menu · Live
                      </span>
                    )}
                    <p className="text-[11px] sm:text-xs font-black text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">
                      Displaying <span className="text-[#16a34a] font-black">{resultStart} — {resultEnd}</span> of <span className="text-[#16a34a] font-black">{filteredProducts.length}</span> Results
                    </p>

                    <div className="w-full sm:w-auto">
                      <CustomSelect options={options} />
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-2 hidden sm:block">View Mode</p>
                    <button
                      onClick={() => setProductStyle("grid")}
                      className={`${
                        productStyle === "grid"
                          ? "bg-[#16a34a] text-white shadow-lg scale-110"
                          : "text-[#16a34a] bg-[#F9FAFB] hover:bg-gray-100"
                      } flex items-center justify-center w-11 h-11 rounded-2xl transition-all duration-300`}
                    >
                       <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <rect x="3" y="3" width="7" height="7" rx="2" />
                          <rect x="14" y="3" width="7" height="7" rx="2" />
                          <rect x="14" y="14" width="7" height="7" rx="2" />
                          <rect x="3" y="14" width="7" height="7" rx="2" />
                       </svg>
                    </button>

                    <button
                      onClick={() => setProductStyle("list")}
                      className={`${
                        productStyle === "list"
                          ? "bg-[#16a34a] text-white shadow-lg scale-110"
                          : "text-[#16a34a] bg-[#F9FAFB] hover:bg-gray-100"
                      } flex items-center justify-center w-11 h-11 rounded-2xl transition-all duration-300`}
                    >
                       <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
                       </svg>
                    </button>
                  </div>
                </div>
              </div>

              {!selectedBranch ? (
                <div className="text-center py-24 bg-white rounded-[40px] shadow-sm border border-gray-100 px-10">
                   <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                   </div>
                   <h3 className="text-2xl font-black text-[#16a34a] mb-3">Welcome to Silver Lobster</h3>
                   <p className="text-gray-500 font-bold text-lg max-w-md mx-auto">Please select a restaurant branch to explore our exquisite menu.</p>
                </div>
              ) : loading ? (
                <div className="text-center py-32">
                  <div className="relative inline-block w-20 h-20">
                     <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
                     <div className="absolute inset-0 border-4 border-t-[#D4AF37] rounded-full animate-spin"></div>
                  </div>
                  <p className="text-[#16a34a] font-black uppercase tracking-widest text-xs mt-6">Preparing Our Menu...</p>
                </div>
              ) : error ? (
                <div className="text-center py-24 bg-red-50 rounded-[40px] border border-red-100 px-10">
                   <h3 className="text-xl font-black text-red-900 mb-2">Oops! Something went wrong</h3>
                   <p className="text-red-700 font-bold mb-6">{error}</p>
                   <button
                     onClick={() => refreshMenu()}
                     className="px-8 py-3 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-red-700 transition-all shadow-lg"
                   >
                     Retry Loading
                   </button>
                </div>
              ) : products.length === 0 ? (
                orderingOpen ? (
                  <div className="text-center py-24 bg-gray-50 rounded-[40px] border border-gray-100 px-10">
                    <h3 className="text-2xl font-black text-[#16a34a] mb-3">No Menu Available Yet</h3>
                    <p className="text-gray-500 font-bold max-w-md mx-auto">This branch is open, but no items are currently available online. Please check again soon.</p>
                  </div>
                ) : (
                  <div className="text-center py-24 bg-amber-50 rounded-[40px] border border-amber-100 px-10">
                    <h3 className="text-2xl font-black text-amber-900 mb-2">Temporarily Closed</h3>
                    <p className="text-amber-800 font-bold max-w-md mx-auto">This branch is not accepting online orders right now. We'll be back soon!</p>
                  </div>
                )
              ) : (
                <>
                  {/* Featured/Popular Section (hidden while filtering — it would just repeat the results) */}
                  {currentPage === 1 && !hasActiveFilters && (
                    <div className="mb-12">
                      <div className="flex flex-col items-center text-center mb-8 gap-3">
                        <span className="text-xs sm:text-sm font-black text-[#D4AF37] uppercase tracking-[0.3em]">Hand-Picked For You</span>
                        <h2 className="text-4xl sm:text-5xl font-bold text-[#16a34a]" style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800 }}>Recommended For You</h2>
                        <span className="text-xs sm:text-sm text-gray-500 font-bold uppercase tracking-widest bg-white px-5 py-2 rounded-xl border border-gray-100">Top Picks</span>
                      </div>
                      
                      {(() => {
                          const recItems = products
                            .filter((p: any) => {
                              const name = (p.title || '').toLowerCase();
                              const isWanted = name.includes('jollof') || name.includes('fried rice') || name.includes('fufu') || name.includes('rice');
                              const isExcluded = name.includes('banku') || name.includes('extra');
                              const inStock = p.quantityAvailable === undefined || p.quantityAvailable > 0;
                              return isWanted && !isExcluded && inStock;
                            })
                            .slice(0, 10);
                          const perPage = 4;
                          const totalRecPages = Math.ceil(recItems.length / perPage);
                          const safeRecPage = Math.min(recPage, Math.max(0, totalRecPages - 1));
                          const visible = recItems.slice(safeRecPage * perPage, safeRecPage * perPage + perPage);
                          return (
                            <div className="mb-10">
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-6 mb-4">
                                {visible.map((item, key) => (
                                  <div key={`featured-${item.id}`} className={key === 3 ? 'block sm:hidden' : ''}>
                                    <SingleGridItem item={item} />
                                  </div>
                                ))}
                              </div>
                              {totalRecPages > 1 && (
                                <div className="flex items-center justify-center gap-4 mt-4">
                                  <button
                                    onClick={() => setRecPage(p => Math.max(0, p - 1))}
                                    disabled={safeRecPage === 0}
                                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${
                                      safeRecPage === 0
                                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                                        : 'border-[#16a34a] text-[#16a34a] hover:bg-[#16a34a] hover:text-white'
                                    }`}
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                                    </svg>
                                  </button>
                                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{safeRecPage + 1} / {totalRecPages}</span>
                                  <button
                                    onClick={() => setRecPage(p => Math.min(totalRecPages - 1, p + 1))}
                                    disabled={safeRecPage === totalRecPages - 1}
                                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${
                                      safeRecPage === totalRecPages - 1
                                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                                        : 'border-[#16a34a] text-[#16a34a] hover:bg-[#16a34a] hover:text-white'
                                    }`}
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                    </svg>
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                      <div className="pt-10 mb-8 flex items-center gap-6">
                        <h2 className="text-3xl sm:text-4xl font-bold text-[#16a34a] whitespace-nowrap" style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800 }}>Full Menu Explorer</h2>
                        <div className="h-[2px] bg-[#F3F4F6] w-full mt-2 rounded-full"></div>
                      </div>
                    </div>
                  )}

                  {filteredProducts.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-[40px] border border-gray-100 px-10 mb-8">
                      <h3 className="text-2xl font-black text-[#16a34a] mb-3">Nothing matches right now</h3>
                      <p className="text-gray-500 font-bold max-w-md mx-auto mb-6">
                        These dishes may have sold out or aren&apos;t on today&apos;s menu. Try another section or search.
                      </p>
                      <button
                        onClick={() => {
                          setSelectedCategories([]);
                          setSearchQuery('');
                          setPriceRange({ from: 0, to: maxPrice });
                        }}
                        className="px-8 py-3 bg-[#16a34a] text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-[#D4AF37] transition-all shadow-lg"
                      >
                        Clear Filters
                      </button>
                    </div>
                  )}

                  {/* Product Grid Area */}
                  <div className="flex flex-wrap -mx-2 sm:-mx-4 lg:-mx-3 mb-6 sm:mb-8 lg:mb-10">
                    {productStyle === "grid" ? (
                      displayedProducts.map((item) => (
                        <div className="flex-[0_0_50%] md:flex-[0_0_33.33%] lg:flex-[0_0_25%] px-2 sm:px-4 lg:px-3 mb-4 sm:mb-8 lg:mb-6" key={item.id}>
                          <SingleGridItem item={item} />
                        </div>
                      ))
                    ) : (
                      displayedProducts.map((item) => (
                        <div className="flex-[0_0_100%] px-2 sm:px-4 lg:px-3 mb-4 last:mb-0" key={item.id}>
                          <SingleListItem item={item} />
                        </div>
                      ))
                    )}
                  </div>

                  {/* <!-- Products Pagination Start --> */}
                  {totalPages > 1 && (
                    <div className="flex justify-center mt-12 sm:mt-16 lg:mt-20">
                      <div className="bg-white shadow-[0_10px_30px_rgba(0,0,0,0.05)] rounded-[24px] p-2 overflow-x-auto border-2 border-white">
                        <ul className="flex items-center gap-2">
                          <li>
                            <button
                              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                              disabled={currentPage === 1}
                              className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 ${
                                currentPage === 1 
                                  ? 'bg-gray-50 text-gray-300 cursor-not-allowed' 
                                  : 'bg-white text-[#16a34a] hover:bg-[#D4AF37] hover:text-white hover:scale-105 shadow-sm'
                              }`}
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                              </svg>
                            </button>
                          </li>

                          {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                            let pageNum;
                            if (totalPages <= 7) pageNum = i + 1;
                            else if (currentPage <= 4) pageNum = i + 1;
                            else if (currentPage >= totalPages - 3) pageNum = totalPages - 6 + i;
                            else pageNum = currentPage - 3 + i;

                            return (
                              <li key={pageNum}>
                                <button
                                  onClick={() => setCurrentPage(pageNum)}
                                  className={`flex items-center justify-center w-12 h-12 text-sm font-black rounded-xl transition-all duration-300 ${
                                    currentPage === pageNum
                                      ? 'bg-[#D4AF37] text-white shadow-[0_10px_20px_rgba(212,175,55,0.3)]'
                                      : 'bg-white text-[#16a34a] hover:bg-gray-50 hover:text-[#D4AF37]'
                                  }`}
                                >
                                  {pageNum}
                                </button>
                              </li>
                            );
                          })}

                          <li>
                            <button
                              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                              disabled={currentPage === totalPages}
                              className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 ${
                                currentPage === totalPages 
                                  ? 'bg-gray-50 text-gray-300 cursor-not-allowed' 
                                  : 'bg-white text-[#16a34a] hover:bg-[#D4AF37] hover:text-white hover:scale-105 shadow-sm'
                              }`}
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                              </svg>
                            </button>
                          </li>
                        </ul>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
            {/* // <!-- Content End --> */}
          </div>
        </div>
      </section>
    </>
  );
};

export default ShopWithSidebar;
