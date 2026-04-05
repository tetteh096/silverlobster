"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";

const FinalCTA = () => {
  return (
    <section className="py-16 sm:py-20" style={{ backgroundColor: "#fafafa" }}>
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        {/* App promo banner */}
        <div className="relative rounded-3xl overflow-hidden shadow-xl mb-12">
          <Image
            src="/mobile.jpg"
            alt="Download the app and get 20% off"
            width={1170}
            height={400}
            className="w-full h-auto object-cover"
            sizes="(max-width: 1280px) 100vw, 1170px"
          />
        </div>

        {/* Final text CTA */}
        <div className="text-center">
          <h2
            className="font-extrabold text-3xl sm:text-4xl lg:text-5xl text-gray-900 mb-4"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Hungry? Order <span className="text-green-600">Now</span>
          </h2>
          <p className="text-gray-500 max-w-lg mx-auto text-sm sm:text-base mb-8">
            Fresh Ghanaian dishes prepared with love and delivered hot to your door. Browse our menu and satisfy your cravings today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/shop-with-sidebar"
              className="inline-flex items-center justify-center gap-2.5 font-bold text-sm tracking-wide uppercase text-white py-4 px-12 rounded-full transition-all duration-300 hover:shadow-[0_8px_30px_rgba(74,222,128,0.35)] hover:-translate-y-0.5"
              style={{ background: "linear-gradient(135deg, #4ade80, #16a34a)", fontFamily: "'Montserrat', sans-serif" }}
            >
              Browse Menu
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <a
              href="tel:0208206982"
              className="inline-flex items-center justify-center gap-2 font-bold text-sm tracking-wide uppercase text-gray-700 py-4 px-12 rounded-full border-2 border-gray-200 hover:border-green-500 hover:text-green-600 transition-all duration-300"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              Call Us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;
