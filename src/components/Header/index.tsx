"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { menuData } from "./menuData";
import Dropdown from "./Dropdown";
import { useAppSelector } from "@/redux/store";
import { useSelector } from "react-redux";
import { selectTotalPrice } from "@/redux/features/cart-slice";
import { useCartModalContext } from "@/app/context/CartSidebarModalContext";
import { useBranch } from "@/app/context/BranchContext";
import BranchDropdown from "@/components/BranchSelector/BranchDropdown";

// Mobile Dropdown Component
const MobileDropdown = ({ menuItem, onClose }) => {
  const [dropdownToggler, setDropdownToggler] = useState(false);

  return (
    <li className="list-none m-0">
      <button
        onClick={() => setDropdownToggler(!dropdownToggler)}
        className="w-full flex items-center justify-between px-6 py-5 text-base font-bold transition-all hover:bg-gray-50"
        style={{ 
          color: '#16a34a',
          minHeight: '56px',
          backgroundColor: '#FFFFFF',
          border: 'none',
          borderBottom: '1px solid #f3f4f6',
          cursor: 'pointer',
          textAlign: 'left',
          fontFamily: 'var(--fontFamily-forum)'
        }}
      >
        <span className="text-lg tracking-wide">{menuItem.title}</span>
        <svg
          className={`transition-transform duration-300 ${dropdownToggler ? 'rotate-180' : ''}`}
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      <ul
        className={`overflow-hidden transition-all duration-500 ease-in-out list-none m-0 p-0 ${
          dropdownToggler ? 'max-h-[500px] opacity-100 bg-gray-50/50' : 'max-h-0 opacity-0'
        }`}
      >
        {menuItem.submenu && menuItem.submenu.map((item, i) => (
          <li key={i} className="list-none m-0">
            <Link
              href={item.path}
              onClick={onClose}
              className="block px-10 py-4 text-sm font-bold text-gray-500 hover:text-[#D4AF37] hover:bg-white transition-all border-b border-gray-100/50"
              style={{ textDecoration: 'none' }}
            >
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
};

const Header = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [stickyMenu, setStickyMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { openCartModal } = useCartModalContext();
  const { selectedBranch } = useBranch();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const product = useAppSelector((state) => state.cartReducer.items);
  const totalPrice = useSelector(selectTotalPrice);

  const handleOpenCartModal = () => {
    openCartModal();
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    if (q) {
      router.push(`/shop-with-sidebar?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/shop-with-sidebar");
    }
  };

  // Focus search input when opened
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
        setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [searchOpen]);

  // Sticky menu
  const handleStickyMenu = () => {
    if (window.scrollY >= 80) {
      setStickyMenu(true);
    } else {
      setStickyMenu(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleStickyMenu);
    return () => {
      window.removeEventListener("scroll", handleStickyMenu);
    };
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (navigationOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [navigationOpen]);

  return (
    <>
    <header
      className={`app-header fixed left-0 top-0 w-full z-[100] transition-all duration-500 ${
        stickyMenu
          ? "py-2.5 bg-white/96 backdrop-blur-md shadow-2xl border-b border-gray-100"
          : "py-3 bg-[#091323]/90 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.25)] lg:py-5"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 xl:px-12">
        <div className="flex items-center justify-between gap-3 md:gap-10">
          
          {/* LOGO SECTION */}
          <Link href="/" className="flex-shrink-0 relative group">
            <div className={`transition-all duration-500 ${stickyMenu ? 'scale-75' : 'scale-100'}`}>
                <Image
                    src="/images/Logo-Silver-Lobster-150x150.png"
                    alt="Silver Lobster"
                    width={180}
                    height={180}
                    className="h-16 sm:h-[4.5rem] md:h-20 w-auto"
                    priority
                />
            </div>
            {!stickyMenu && (
                <div className="hidden lg:block absolute -bottom-6 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>
            )}
          </Link>

          <div className="flex-1 min-w-0 max-w-[250px] sm:max-w-[320px] lg:hidden">
            <BranchDropdown />
          </div>

          {/* DESKTOP SEARCH BAR - THE "HIDDEN" SEARCH FIXED AND ENHANCED */}
          <div className="hidden lg:flex flex-1 max-w-xl">
             <form onSubmit={handleSearchSubmit} className="w-full relative group">
                <input
                    ref={searchInputRef}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    value={searchQuery}
                    type="text"
                    placeholder="Search for your favorite dishes..."
                    className={`w-full h-14 pl-14 pr-6 rounded-full border-2 transition-all duration-300 outline-none font-bold ${
                      stickyMenu
                      ? "bg-gray-100/80 border-transparent text-[#16a34a] placeholder:text-gray-400 focus:bg-white focus:border-[#16a34a] focus:ring-4 focus:ring-[#16a34a]/5"
                      : "bg-white/96 border-white/20 text-[#16a34a] placeholder:text-gray-500 shadow-[0_10px_25px_rgba(0,0,0,0.18)] focus:bg-white focus:border-[#D4AF37] focus:ring-4 focus:ring-white/15"
                    }`}
                />
                  <div className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors duration-300 ${stickyMenu ? "text-gray-400 group-focus-within:text-[#D4AF37]" : "text-[#D4AF37] group-focus-within:text-[#16a34a]"}`}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                    </svg>
                </div>
                {searchQuery && (
                    <button 
                        onClick={() => setSearchQuery("")}
                        type="button"
                      className={`absolute right-5 top-1/2 -translate-y-1/2 transition-colors ${stickyMenu ? "text-gray-400 hover:text-[#D4AF37]" : "text-[#16a34a]/45 hover:text-[#D4AF37]"}`}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </button>
                )}
             </form>
          </div>

          {/* ACTION BUTTONS (Cart, Support, Mobile Menu) */}
          <div className="flex items-center gap-2 md:gap-5">
            {/* SUPPORT (Desktop Only) */}
            <div className={`hidden xl:flex items-center gap-4 px-6 ${stickyMenu ? "border-r border-gray-200" : "border-r border-white/15"}`}>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stickyMenu ? "bg-[#D4AF37]/10 text-[#D4AF37]" : "bg-white/10 text-white"}`}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.81 12.81 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/>
                    </svg>
                </div>
                <div className="flex flex-col">
                <span className={`text-[10px] font-black uppercase tracking-widest ${stickyMenu ? "text-gray-400" : "text-white"}`}>Order by Phone</span>
                <span className={`text-sm font-bold ${stickyMenu ? "text-[#16a34a]" : "text-white"}`}>0241175180</span>
                </div>
            </div>

            {/* BRANCH SELECTOR */}
            <div className="hidden lg:block">
                <BranchDropdown />
            </div>

            {/* SEARCH BUTTON (Mobile/Tablet Only) */}
             <button
                onClick={() => setSearchOpen(!searchOpen)}
               className="lg:hidden w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center transition-all overflow-hidden relative group bg-white/15 text-white border border-white/20 shadow-[0_6px_18px_rgba(0,0,0,0.2)] hover:bg-white hover:text-[#16a34a]"
            >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                </svg>
            </button>

            {/* CART BUTTON */}
            <button
                onClick={handleOpenCartModal}
              className="group relative flex items-center justify-center md:justify-start gap-3 w-12 h-12 sm:w-14 sm:h-14 md:w-auto md:h-14 md:px-6 rounded-2xl md:rounded-full bg-[#16a34a] text-white overflow-hidden transition-all shadow-[0_10px_24px_rgba(22,163,74,0.22)] md:hover:pr-8 hover:shadow-xl hover:shadow-[#16a34a]/20"
            >
                <div className="relative">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4H6z"/><path d="M3 6h18M16 10a4 4 0 01-8 0"/>
                    </svg>
                    {product.length > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-[1.35rem] h-[1.35rem] px-1 bg-[#D4AF37] text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-lg">
                            {product.length}
                        </span>
                    )}
                </div>
                <div className="hidden md:flex flex-col items-start translate-y-0.5">
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60 leading-none mb-1">Basket</span>
                    <span className="text-sm font-bold leading-none">GHC {totalPrice.toFixed(2)}</span>
                </div>
                <div className="hidden group-hover:block transition-all duration-300 transform translate-x-2">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                </div>
            </button>

            {/* MOBILE MENU TOGGLE */}
            <button
                onClick={() => setNavigationOpen(true)}
              className="lg:hidden w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all bg-white/15 border border-white/20 shadow-[0_6px_18px_rgba(0,0,0,0.2)] hover:bg-white group"
            >
              <span className="w-6 h-0.5 rounded-full bg-white group-hover:bg-[#16a34a]"></span>
              <span className="w-4 h-0.5 rounded-full self-start ml-3 bg-white group-hover:bg-[#16a34a]"></span>
              <span className="w-6 h-0.5 rounded-full bg-white group-hover:bg-[#16a34a]"></span>
            </button>
          </div>
        </div>
      </div>

      {/* EXPANDABLE MOBILE SEARCH BAR */}
      {searchOpen && (
          <div className="lg:hidden absolute top-full left-0 w-full p-4 bg-white shadow-2xl border-t border-gray-100 animate-slide-down">
            <form onSubmit={handleSearchSubmit} className="relative">
                <input
                    ref={searchInputRef}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    value={searchQuery}
                    type="text"
                    placeholder="Search dishes..."
                className="w-full h-16 pl-14 pr-6 rounded-2xl bg-gray-50 border-2 border-[#16a34a] font-bold text-[15px]"
                />
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[#16a34a]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                    </svg>
                </div>
            </form>
        </div>
      )}

      {/* NAVIGATION BAR (Desktop Only) */}
      <div className={`hidden lg:block transition-all duration-500 overflow-hidden ${stickyMenu ? 'max-h-0 opacity-0 pointer-events-none' : 'max-h-24 opacity-100 border-t border-white/10 bg-white/5 backdrop-blur-sm'}`}>
        <div className="max-w-[1400px] mx-auto px-12">
            <nav className="flex items-center justify-center gap-12 py-5">
              {menuData?.map((menuItem, i) =>
                menuItem.submenu ? (
                  <div key={i}>
                    <Dropdown menuItem={menuItem} stickyMenu={stickyMenu} />
                  </div>
                ) : (
                  <Link
                    key={i}
                    href={menuItem.path}
                    className={`text-sm font-black uppercase tracking-[0.2em] transition-all duration-300 relative py-2 group ${
                      pathname === menuItem.path || (menuItem.path === "/shop-with-sidebar" && pathname?.startsWith("/shop")) ? "text-[#D4AF37]" : "text-white hover:text-[#D4AF37]"
                    }`}
                  >
                    {menuItem.title}
                    <span className={`absolute bottom-0 left-0 h-0.5 bg-[#D4AF37] transition-all duration-300 ${pathname === menuItem.path ? 'w-full' : 'w-0 group-hover:w-full'}`}></span>
                  </Link>
                )
              )}
              {/* Extra links common in premium restaurants */}
              <Link href="/wishlist" className="text-sm font-black uppercase tracking-[0.2em] text-white hover:text-[#D4AF37] transition-colors">Wishlist</Link>
            </nav>
        </div>
      </div>
    </header>

    {/* MOBILE SIDENAV OVERLAY */}
    <div 
        className={`fixed inset-0 z-[1000] transition-all duration-500 bg-[#16a34a]/40 backdrop-blur-sm ${navigationOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setNavigationOpen(false)}
    ></div>

    {/* MOBILE SIDENAV CONTENT */}
    <div className={`fixed top-0 right-0 h-full w-[320px] z-[1001] bg-white shadow-[-20px_0_60px_rgba(0,0,0,0.1)] transition-transform duration-500 ease-out ${navigationOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
            <div className="p-8 border-b border-gray-100 flex items-center justify-between">
                <Image src="/images/Logo-Silver-Lobster-150x150.png" alt="Logo" width={100} height={100} className="h-10 w-auto" />
                <button onClick={() => setNavigationOpen(false)} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-[#16a34a]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                </button>
            </div>
            
            <nav className="flex-1 overflow-y-auto pt-4">
                <ul className="flex flex-col">
                    {menuData?.map((menuItem, i) => (
                        menuItem.submenu ? (
                            <MobileDropdown key={i} menuItem={menuItem} onClose={() => setNavigationOpen(false)} />
                        ) : (
                            <li key={i}>
                                <Link 
                                    href={menuItem.path} 
                                    onClick={() => setNavigationOpen(false)}
                                    className={`block px-8 py-5 text-xl font-black text-[#16a34a] border-b border-gray-50 transition-all ${pathname === menuItem.path ? 'bg-gray-50 text-[#D4AF37]' : 'hover:bg-gray-50'}`}
                                    style={{ fontFamily: 'var(--fontFamily-forum)' }}
                                >
                                    {menuItem.title}
                                </Link>
                            </li>
                        )
                    ))}
                    <li>
                        <Link 
                            href="/wishlist" 
                            onClick={() => setNavigationOpen(false)}
                            className="block px-8 py-5 text-xl font-black text-[#16a34a] border-b border-gray-50 hover:bg-gray-50 transition-all"
                            style={{ fontFamily: 'var(--fontFamily-forum)' }}
                        >
                            My Wishlist
                        </Link>
                    </li>
                </ul>
            </nav>

            <div className="p-8 bg-gray-50">
                <Link 
                    href="/shop-with-sidebar" 
                    onClick={() => setNavigationOpen(false)}
                    className="block w-full py-5 rounded-2xl bg-[#D4AF37] text-white text-center font-black uppercase tracking-widest text-xs shadow-xl shadow-[#D4AF37]/20"
                >
                    Order Now
                </Link>
            </div>
        </div>
    </div>
    </>
  );
};

export default Header;
