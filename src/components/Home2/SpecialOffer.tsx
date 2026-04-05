"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const SpecialOffer = () => {
  // Countdown to next Sunday
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    const getNextSunday = () => {
      const now = new Date();
      const dayOfWeek = now.getDay();
      const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
      const nextSunday = new Date(now);
      nextSunday.setDate(now.getDate() + daysUntilSunday);
      nextSunday.setHours(23, 59, 59, 999);
      return nextSunday;
    };

    const tick = () => {
      const now = new Date();
      const target = getNextSunday();
      const diff = target.getTime() - now.getTime();
      if (diff <= 0) return setTimeLeft({ days: 0, hours: 0, mins: 0, secs: 0 });
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
        secs: Math.floor((diff % 60000) / 1000),
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section className="py-4 sm:py-8">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        <div
          className="relative overflow-hidden rounded-[2rem] min-h-[420px] sm:min-h-[480px] flex items-center"
          style={{ background: "linear-gradient(135deg, #0a1628 0%, #132237 50%, #0f1923 100%)" }}
        >
          {/* Decorative circles */}
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-[0.04]" style={{ background: "radial-gradient(circle, #4ade80, transparent)" }} />
          <div className="absolute -bottom-32 -left-16 w-96 h-96 rounded-full opacity-[0.03]" style={{ background: "radial-gradient(circle, #F8D7A1, transparent)" }} />

          {/* Background image */}
          <div className="absolute right-0 bottom-0 w-[45%] h-full hidden lg:block">
            <Image
              src="/images/categories/drinks.jpg"
              alt="Special drinks"
              fill
              className="object-cover object-center"
              style={{ maskImage: "linear-gradient(to right, transparent, black 30%)" }}
              sizes="45vw"
            />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to right, #0f1923, transparent 60%)" }} />
          </div>

          {/* Content */}
          <div className="relative z-10 w-full p-8 sm:p-12 lg:p-16 max-w-[600px]">
            {/* Tag */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
              style={{ background: "rgba(74,222,128,0.12)", border: "1px solid rgba(74,222,128,0.2)" }}>
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-xs font-bold tracking-widest uppercase" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Sunday Special
              </span>
            </div>

            <h2
              className="font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white mb-4 leading-[1.15]"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Up to <span className="text-green-400">20% Off</span> Premium Drinks
            </h2>

            <p className="text-white/60 text-sm sm:text-base leading-relaxed mb-8 max-w-md">
              Discover our refreshing selection of premium beverages and drinks. Perfect for your weekend enjoyment — this offer ends Sunday.
            </p>

            {/* Countdown */}
            <div className="flex gap-3 sm:gap-4 mb-8">
              {[
                { val: pad(timeLeft.days), label: "Days" },
                { val: pad(timeLeft.hours), label: "Hrs" },
                { val: pad(timeLeft.mins), label: "Min" },
                { val: pad(timeLeft.secs), label: "Sec" },
              ].map((t, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center justify-center w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}
                >
                  <span className="font-extrabold text-lg sm:text-xl text-white leading-none" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    {t.val}
                  </span>
                  <span className="text-white/40 text-[10px] uppercase tracking-wider mt-0.5">{t.label}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <Link
              href="/shop-with-sidebar"
              className="inline-flex items-center gap-2.5 font-bold text-sm tracking-wide uppercase text-gray-900 py-4 px-10 rounded-full transition-all duration-300 hover:shadow-[0_8px_30px_rgba(74,222,128,0.4)] hover:-translate-y-0.5"
              style={{ background: "linear-gradient(135deg, #4ade80, #22c55e)", fontFamily: "'Montserrat', sans-serif" }}
            >
              Grab the Deal
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SpecialOffer;
