"use client";
import React from "react";
import { useCartModalContext } from "@/app/context/CartSidebarModalContext";
import { useRouter } from "next/navigation";

const EmptyCart = () => {
  const { closeCartModal } = useCartModalContext();
  const router = useRouter();

  const handleGoToMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    closeCartModal();
    router.push("/shop-with-sidebar");
  };

  return (
    <div className="flex flex-col items-center justify-center py-20 px-8 text-center bg-gray-50 rounded-[40px] border-2 border-white shadow-inner">
      <div className="relative w-56 h-56 mx-auto mb-10 flex items-center justify-center">
        {/* Animated Rings for Luxury Feel */}
        <div className="absolute inset-0 bg-[#16a34a]/5 rounded-full scale-100 animate-[ping_3s_infinite] opacity-20"></div>
        <div className="absolute inset-0 bg-[#D4AF37]/5 rounded-full scale-110 animate-[ping_4s_infinite] opacity-10"></div>
        <div className="relative w-40 h-40 bg-white rounded-full shadow-2xl flex items-center justify-center border border-gray-100">
            <svg
                width="80"
                height="80"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#16a34a"
                strokeWidth="1.5"
            >
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4H6z" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M3 6h18M16 10a4 4 0 01-8 0" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="1.5" fill="#D4AF37" stroke="none" />
            </svg>
        </div>
      </div>

      <h3 className="text-3xl font-black text-[#16a34a] mb-4 uppercase tracking-[0.05em]" style={{ fontFamily: 'var(--fontFamily-forum)' }}>Your Basket is Empty</h3>
      <p className="text-gray-500 font-bold mb-10 max-w-[280px] mx-auto leading-relaxed">
        Experience the authentic flavours of the Silver Lobster. Start your culinary journey by browsing our exquisite menu.
      </p>

      <button
        onClick={handleGoToMenu}
        className="group relative inline-flex items-center justify-center gap-4 py-5 px-12 rounded-2xl bg-[#16a34a] text-white font-black text-xs uppercase tracking-[0.2em] transition-all duration-300 shadow-xl shadow-[#16a34a]/20 hover:bg-[#D4AF37] hover:shadow-[#D4AF37]/20 hover:-translate-y-1 active:scale-95"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Start My Order
        <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      </button>
      
      <p className="mt-8 text-[10px] font-black uppercase tracking-[0.3em] text-gray-300">Fast Delivery & Pickup Available</p>
    </div>
  );
};

export default EmptyCart;
