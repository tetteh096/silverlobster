"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";

const StorySection = () => {
  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Images */}
          <div className="relative">
            <div className="grid grid-cols-12 gap-4">
              {/* Main large image */}
              <div className="col-span-7 relative rounded-3xl overflow-hidden aspect-[3/4] shadow-xl">
                <Image
                  src="/images/products/waakye.jpg"
                  alt="Ghanaian waakye"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 60vw, 35vw"
                />
              </div>
              {/* Stacked smaller images */}
              <div className="col-span-5 flex flex-col gap-4">
                <div className="relative rounded-2xl overflow-hidden aspect-square shadow-lg">
                  <Image
                    src="/images/products/beans.jpg"
                    alt="Beans dish"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 40vw, 20vw"
                  />
                </div>
                <div className="relative rounded-2xl overflow-hidden aspect-square shadow-lg">
                  <Image
                    src="/images/products/banku.webp"
                    alt="Banku dish"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 40vw, 20vw"
                  />
                </div>
              </div>
            </div>

            {/* Floating badge */}
            <div
              className="absolute -bottom-5 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:-right-4 px-5 py-3 rounded-full shadow-xl flex items-center gap-2"
              style={{ background: "white", border: "1px solid #f0f0f0" }}
            >
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="font-bold text-sm text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Trusted by 2,000+ customers
              </span>
            </div>
          </div>

          {/* Content */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="block w-8 h-[2px] bg-amber-400" />
              <span className="text-amber-500 text-xs font-bold tracking-[0.2em] uppercase" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Our Story
              </span>
            </div>

            <h2
              className="font-extrabold text-3xl sm:text-4xl lg:text-[2.75rem] text-gray-900 mb-5 leading-tight"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Every Flavor Tells a Story
            </h2>

            <p className="text-gray-500 text-sm sm:text-base leading-relaxed mb-6">
              We bring you authentic flavors and traditional recipes that have been passed down through generations. 
              Every dish is prepared with love, fresh ingredients, and rich cultural heritage. From our kitchen to 
              your table, we preserve traditional cooking methods to deliver an unforgettable dining experience.
            </p>

            {/* Feature list */}
            <ul className="space-y-4 mb-8">
              {[
                { emoji: "🔥", text: "Fresh ingredients cooked daily" },
                { emoji: "🚀", text: "Fast delivery — average 30 minutes" },
                { emoji: "🇬🇭", text: "Authentic Ghanaian recipes" },
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="text-lg">{item.emoji}</span>
                  <span className="text-gray-700 text-sm font-medium" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>

            {/* Contact + CTA */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <Link
                href="/shop-with-sidebar"
                className="inline-flex items-center gap-2.5 font-bold text-sm tracking-wide uppercase text-white py-4 px-10 rounded-full transition-all duration-300 hover:shadow-[0_8px_30px_rgba(74,222,128,0.35)] hover:-translate-y-0.5"
                style={{ background: "linear-gradient(135deg, #4ade80, #16a34a)", fontFamily: "'Montserrat', sans-serif" }}
              >
                View Menu
              </Link>
              <a
                href="tel:0208206982"
                className="inline-flex items-center gap-2 text-gray-600 hover:text-green-600 transition-colors text-sm font-medium"
                style={{ fontFamily: "'Montserrat', sans-serif" }}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                0208206982
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StorySection;
