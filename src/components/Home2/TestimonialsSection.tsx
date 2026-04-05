"use client";
import React, { useRef, useCallback } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

const testimonials = [
  {
    review: "The jollof is exactly how I like it — rich and not too spicy. Delivery was quick. I'll order again.",
    name: "Kofi Mensah",
    role: "Customer, Accra",
  },
  {
    review: "Best waakye I've had in a long time. The shito and the rest were perfect. Thank you!",
    name: "Ama Asante",
    role: "Regular customer",
  },
  {
    review: "Banku and okro soup hit the spot. Tastes like home. Will recommend to my friends.",
    name: "Kwame Addo",
    role: "Customer, Tema",
  },
  {
    review: "Food arrived hot and well packed. The portion was generous. Very satisfied.",
    name: "Abena Owusu",
    role: "Customer",
  },
  {
    review: "Finally a place that does proper Ghanaian food for delivery. The fufu was excellent.",
    name: "Yaw Boateng",
    role: "Customer, East Legon",
  },
  {
    review: "Great taste and friendly service. My family loved the order. We'll be back.",
    name: "Akua Serwaa",
    role: "Customer",
  },
];

function getInitials(name: string) {
  const p = name.trim().split(/\s+/);
  return p.length >= 2 ? (p[0][0] + p[p.length - 1][0]).toUpperCase() : p[0].slice(0, 2).toUpperCase();
}

const TestimonialsSection = () => {
  const sliderRef = useRef<any>(null);

  const handlePrev = useCallback(() => sliderRef.current?.swiper?.slidePrev(), []);
  const handleNext = useCallback(() => sliderRef.current?.swiper?.slideNext(), []);

  return (
    <section className="py-16 sm:py-24" style={{ backgroundColor: "#0f1923" }}>
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10 sm:mb-14">
          <div>
            <span
              className="inline-block text-xs font-bold tracking-[0.2em] uppercase text-green-400 mb-2"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Testimonials
            </span>
            <h2
              className="font-extrabold text-3xl sm:text-4xl text-white"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              What Our Customers Say
            </h2>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handlePrev}
              className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center text-white/60 hover:bg-white/10 hover:text-white transition-all"
              aria-label="Previous"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={handleNext}
              className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center text-white/60 hover:bg-white/10 hover:text-white transition-all"
              aria-label="Next"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Carousel */}
        <Swiper
          ref={sliderRef}
          spaceBetween={20}
          slidesPerView={1}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          loop
        >
          {testimonials.map((t, i) => (
            <SwiperSlide key={i}>
              <div
                className="rounded-2xl p-6 sm:p-7 h-full flex flex-col"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
              >
                {/* Stars */}
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <svg key={j} className="w-4 h-4 text-amber-400 fill-amber-400" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                </div>

                <p className="text-white/70 text-sm leading-relaxed flex-1 mb-5">&ldquo;{t.review}&rdquo;</p>

                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, #4ade80, #16a34a)" }}
                  >
                    {getInitials(t.name)}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm" style={{ fontFamily: "'Montserrat', sans-serif" }}>{t.name}</p>
                    <p className="text-white/40 text-xs">{t.role}</p>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

export default TestimonialsSection;
