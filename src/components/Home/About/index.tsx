"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import AnimatedWrapper from "@/components/Common/AnimatedWrapper";

const About = () => {
  return (
    <AnimatedWrapper animation="fade-in" delay={0}>
      <section className="py-16 sm:py-24" style={{ backgroundColor: '#0f1923' }} id="about">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Left: content */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="block w-8 h-[2px] bg-amber-400"></span>
                <p className="text-amber-400 uppercase tracking-widest text-xs font-semibold" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  Our Story
                </p>
                <span className="block w-8 h-[2px] bg-amber-400"></span>
              </div>

              <h2 className="font-extrabold text-3xl sm:text-4xl xl:text-5xl text-white mb-6 leading-tight" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Every Flavor Tells a Story
              </h2>

              <p className="text-gray-400 text-sm sm:text-base leading-relaxed mb-8">
                We bring you authentic flavors and traditional recipes that have been passed down through generations. Every dish is prepared 
                with love, fresh ingredients, and rich cultural heritage. From our kitchen to your table, we preserve traditional cooking methods 
                to deliver an unforgettable dining experience.
              </p>

              <div className="flex items-center gap-4 mb-8 p-4 rounded-2xl border border-white/10 bg-white/5">
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-green-500/20 text-green-400 flex-shrink-0">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4.7177 3.09215C5.94388 1.80121 7.9721 2.04307 8.98569 3.47665L10.2467 5.26014C11.0574 6.4068 10.9889 8.00097 10.0214 9.01965L9.7765 9.27743C9.77582 9.27921 9.7751 9.28115 9.77436 9.28323C9.76142 9.31959 9.7287 9.43538 9.7609 9.65513C9.82765 10.1107 10.1793 11.0364 11.607 12.5394C13.0391 14.0472 13.9078 14.4025 14.3103 14.4679C14.484 14.4961 14.5748 14.4716 14.6038 14.4614L15.0124 14.0312C15.8862 13.1113 17.2485 12.9301 18.347 13.5623L20.2575 14.662C21.8904 15.6019 22.2705 17.9011 20.9655 19.275L19.545 20.7705C19.1016 21.2373 18.497 21.6358 17.75 21.7095C15.9261 21.8895 11.701 21.655 7.27161 16.9917C3.13844 12.6403 2.35326 8.85538 2.25401 7.00615L2.92011 6.9704L2.25401 7.00615C2.20497 6.09248 2.61224 5.30879 3.1481 4.74464L4.7177 3.09215Z" 
                      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  </svg>
                </div>
                <div>
                  <div className="text-gray-400 text-xs uppercase tracking-wider mb-1" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    Order Through Call
                  </div>
                  <a href="tel:0208206982" className="text-white font-semibold text-base hover:text-green-400 transition-colors" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    0208206982 / 0244256552
                  </a>
                </div>
              </div>

              <Link
                href="/shop-with-sidebar"
                className="inline-flex items-center gap-2 font-bold text-sm tracking-wide uppercase text-white py-4 px-10 rounded-full ease-out duration-300 hover:shadow-lg hover:-translate-y-0.5 transition-all"
                style={{ background: 'linear-gradient(135deg, #4ade80, #16a34a)', fontFamily: "'Montserrat', sans-serif" }}
              >
                View Menu
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
              </Link>
            </div>

            {/* Right: images */}
            <div className="relative flex justify-center">
              <div className="relative w-full max-w-[420px]">
                {/* Main image */}
                <div className="rounded-3xl overflow-hidden shadow-2xl aspect-[4/5] relative">
                  <Image 
                    src="/images/products/waakye.jpg" 
                    loading="lazy" 
                    alt="waakye with beans"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 420px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                </div>

                {/* Floating image 1 */}
                <div className="absolute -bottom-4 -left-6 sm:-left-10 w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden shadow-xl border-4 border-[#0f1923]">
                  <Image 
                    src="/images/products/beans.jpg" 
                    loading="lazy" 
                    alt="beans and sides"
                    fill
                    className="object-cover"
                    sizes="144px"
                  />
                </div>

                {/* Floating image 2 */}
                <div className="absolute -top-4 -right-4 sm:-right-8 w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden shadow-xl border-4 border-[#0f1923]">
                  <Image 
                    src="/images/products/banku.webp" 
                    loading="lazy" 
                    alt="banku dish"
                    fill
                    className="object-cover"
                    sizes="128px"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </AnimatedWrapper>
  );
};

export default About;

