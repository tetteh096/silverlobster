"use client";
import React from "react";

const stats = [
  { value: "50+", label: "Dishes Daily" },
  { value: "2K+", label: "Happy Customers" },
  { value: "30min", label: "Avg Delivery" },
  { value: "4.9", label: "Rating", icon: true },
];

const TrustBar = () => {
  return (
    <section className="relative z-10 -mt-6 sm:-mt-8 px-4 sm:px-8">
      <div className="max-w-[1040px] mx-auto">
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-0 rounded-2xl sm:rounded-full px-6 py-5 sm:py-4 shadow-xl border border-white/80"
          style={{
            background: "rgba(255,255,255,0.95)",
            backdropFilter: "blur(16px)",
          }}
        >
          {stats.map((stat, i) => (
            <div
              key={i}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                i < stats.length - 1 ? "sm:border-r sm:border-gray-200" : ""
              }`}
            >
              <span
                className="font-extrabold text-xl sm:text-2xl text-gray-900 flex items-center gap-1"
                style={{ fontFamily: "'Montserrat', sans-serif" }}
              >
                {stat.icon && (
                  <svg className="w-5 h-5 text-amber-400 fill-amber-400 -mt-0.5" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                )}
                {stat.value}
              </span>
              <span className="text-gray-500 text-xs sm:text-sm font-medium" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustBar;
