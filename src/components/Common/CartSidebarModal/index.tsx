"use client";
import Image from "next/image";
import React, { useEffect } from "react";
import { useCartModalContext } from "@/app/context/CartSidebarModalContext";
import { removeItemFromCart, selectTotalPrice } from "@/redux/features/cart-slice";
import { useAppSelector } from "@/redux/store";
import { useSelector } from "react-redux";
import SingleItem from "./SingleItem";
import { useRouter } from "next/navigation";
import EmptyCart from "./EmptyCart";

const CartSidebarModal = () => {
  const modalRef = React.useRef<HTMLDivElement>(null);
  const { isCartModalOpen, closeCartModal } = useCartModalContext();
  const cartItems = useAppSelector((state) => state.cartReducer.items);
  const totalPrice = useSelector(selectTotalPrice);
  const router = useRouter();

  const handleCheckout = (e: React.MouseEvent) => {
    e.preventDefault();
    closeCartModal(); // Always close before navigating
    router.push("/checkout"); // Use router.push for smoother SPA navigation
  };

  const handleViewCart = (e: React.MouseEvent) => {
    e.preventDefault();
    closeCartModal(); // Always close before navigating
    router.push("/cart"); // Use router.push for smoother SPA navigation
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      
      // If modal is not open or we clicked something already removed from DOM, ignore
      if (!isCartModalOpen || !document.contains(target)) {
        return;
      }

      // If click was inside the modal, ignore
      if (modalRef.current && modalRef.current.contains(target)) {
        return;
      }
      
      closeCartModal();
    }

    if (isCartModalOpen) {
        document.addEventListener("mousedown", handleClickOutside);
        document.body.style.overflow = "hidden"; // Prevent background scrolling
    } else {
        document.body.style.overflow = "unset";
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "unset";
    };
  }, [isCartModalOpen, closeCartModal]);

  return (
    <div
      className={`fixed top-0 left-0 z-[100000] w-full h-screen transition-all duration-700 ease-[cubic-bezier(0.85,0,0.15,1)] backdrop-blur-md ${
        isCartModalOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
      style={{ background: "rgba(28, 39, 76, 0.4)" }} // Navy transparent background
    >
      <div 
        ref={modalRef}
        className={`fixed top-0 right-0 h-full w-full max-w-[520px] shadow-[-20px_0_60px_rgba(0,0,0,0.2)] transition-transform duration-700 ease-[cubic-bezier(0.85,0,0.15,1)] modal-content flex flex-col bg-white overflow-hidden ${
          isCartModalOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* TOP BRANDING BAR */}
        <div className="h-1 bg-[#1C274C]"></div>

        {/* HEADER */}
        <div 
          className="p-8 sm:p-10 flex items-center justify-between border-b"
          style={{ borderColor: "#F1F5F9" }}
        >
          <div>
            <h2 className="text-3xl font-black text-[#1C274C] tracking-tight uppercase" style={{ fontFamily: 'var(--fontFamily-forum)' }}>My Basket</h2>
            <div className="flex items-center gap-2 mt-2">
                <div className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-500 text-[10px] font-black uppercase tracking-[0.1em]">
                    {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
                </div>
            </div>
          </div>
          <button
            onClick={() => closeCartModal()}
            className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 hover:rotate-90 hover:bg-gray-100 group"
            style={{ border: "2px solid #F1F5F9" }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1C274C" strokeWidth="3">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        {/* ITEMS LIST */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-6 sm:px-10 py-8">
          <div className="flex flex-col gap-10">
            {cartItems.length > 0 ? (
              cartItems.map((item, key) => (
                <div key={key} className="relative">
                    <SingleItem
                        item={item}
                        removeItemFromCart={removeItemFromCart}
                    />
                </div>
              ))
            ) : (
              <EmptyCart />
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div 
          className="p-8 sm:p-10 border-t bg-white"
          style={{ borderColor: "#F1F5F9", boxShadow: "0 -20px 40px rgba(0,0,0,0.03)" }}
        >
          {cartItems.length > 0 ? (
            <>
              <div className="flex items-center justify-between mb-10 px-2">
                <span className="text-sm font-black uppercase tracking-[0.3em] text-gray-400">Total payable</span>
                <span className="text-4xl font-black text-[#1C274C]">GHC {totalPrice.toFixed(2)}</span>
              </div>

              <div className="flex flex-col gap-4">
                <button
                  onClick={handleCheckout}
                  className="group relative w-full h-18 py-5 rounded-2xl bg-[#D4AF37] text-white font-black text-lg uppercase tracking-widest transition-all duration-300 hover:shadow-2xl hover:shadow-[#D4AF37]/30 hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-4"
                >
                  Checkout Now
                  <svg className="transition-transform duration-300 group-hover:translate-x-2" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5">
                    <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                
                <button
                  onClick={handleViewCart}
                  className="w-full py-5 rounded-2xl bg-white text-[#16a34a] font-black text-sm uppercase tracking-widest border-2 border-[#16a34a] transition-all hover:bg-[#16a34a] hover:text-white"
                >
                  View Full Summary
                </button>
              </div>
            </>
          ) : (
            <button
               onClick={() => closeCartModal()}
               className="w-full py-5 rounded-2xl bg-[#16a34a] text-white font-black text-sm uppercase tracking-widest transition-all hover:opacity-90"
            >
               Order Some Food
            </button>
          )}

          <div className="flex items-center justify-center gap-4 mt-8 opacity-30 grayscale saturate-0">
            {/* Paystack */}
            <svg height="20" viewBox="0 0 120 30" fill="currentColor" className="h-4 w-auto text-gray-600"><text y="22" fontSize="20" fontWeight="800" fontFamily="sans-serif">Paystack</text></svg>
            {/* Visa */}
            <svg height="20" viewBox="0 0 60 30" fill="none" className="h-4 w-auto"><rect width="60" height="30" rx="4" fill="#1A1F71"/><text x="8" y="22" fontSize="18" fontWeight="800" fill="white" fontFamily="sans-serif" fontStyle="italic">VISA</text></svg>
            {/* Mastercard */}
            <svg height="20" viewBox="0 0 50 30" className="h-5 w-auto"><circle cx="18" cy="15" r="13" fill="#EB001B"/><circle cx="32" cy="15" r="13" fill="#F79E1B"/><path d="M25 6.8a13 13 0 0 1 0 16.4A13 13 0 0 1 25 6.8z" fill="#FF5F00"/></svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartSidebarModal;
