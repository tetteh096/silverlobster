"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import AnimatedWrapper from "@/components/Common/AnimatedWrapper";

// Lucide-style icons (inline SVGs)
const BikeIcon = ({ className = "w-7 h-7" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <circle cx="5.5" cy="17.5" r="3.5" />
    <circle cx="18.5" cy="17.5" r="3.5" />
    <circle cx="15" cy="5.5" r="2.5" />
    <path d="M12 17.5V14l-3-3 4-3 2 3h3" />
  </svg>
);
const MapPinIcon = ({ className = "w-7 h-7" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);
const UtensilsCrossedIcon = ({ className = "w-7 h-7" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="m16 2-2 20" />
    <path d="M20 22H4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2h2a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2Z" />
    <path d="M6 22v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" />
    <path d="M6 6v2a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6" />
    <path d="M6 6V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
  </svg>
);

const features = [
  {
    title: "Order from Anywhere",
    description: "Place your order online from Accra and beyond. We deliver to your door.",
    icon: BikeIcon,
  },
  {
    title: "Delivery to Your Door",
    description: "We bring your order straight to you. Sit back and we'll handle the rest.",
    icon: MapPinIcon,
  },
  {
    title: "Taste of Ghana",
    description: "Authentic recipes and fresh ingredients. Quality and flavour you can trust.",
    icon: UtensilsCrossedIcon,
  },
];

const WhyWeAreBest = () => {
  return (
    <section className="overflow-hidden py-16 sm:py-24" style={{ backgroundColor: '#f8f9fa' }}>
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12 items-center">
          {/* Left: image */}
          <div className="lg:col-span-3 relative flex justify-center">
            <AnimatedWrapper animation="fade-in-up" delay={0}>
              <div className="relative w-full rounded-3xl overflow-hidden bg-gray-100 shadow-lg min-h-[320px] flex items-center justify-center">
                <Image
                  src="/images/Healthy-Burgers-1.png"
                  alt="Ghanaian food — jollof, waakye, banku and more"
                  width={600}
                  height={500}
                  className="w-full h-auto object-contain"
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  priority
                />
                <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 rounded-full bg-white/95 text-gray-800 font-semibold shadow-sm text-sm" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  <svg className="w-4 h-4 text-amber-500 fill-amber-500" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                  4.9 — Loved in Ghana
                </div>
              </div>
            </AnimatedWrapper>
          </div>

          {/* Right: content */}
          <div className="lg:col-span-2">
            <AnimatedWrapper animation="fade-in-up" delay={100}>
              <h2 className="font-extrabold text-3xl sm:text-4xl xl:text-5xl text-gray-900 mb-5 sm:mb-7 leading-tight" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Authentic Ghanaian Food in Town
              </h2>
              <p className="text-gray-500 text-base sm:text-lg mb-8 sm:mb-10 leading-relaxed">
                Real taste of Ghana — jollof, waakye, banku, and more. We&apos;re proud to serve our community and bring the best of African flavours to your door.
              </p>
            </AnimatedWrapper>

            <ul className="space-y-6 sm:space-y-8 mb-8 sm:mb-10">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <li key={index}>
                    <AnimatedWrapper animation="fade-in-up" delay={100 + index * 150}>
                      <div className="flex gap-4 sm:gap-5 items-start">
                        <div className="flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex-shrink-0 text-white"
                          style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}>
                          <Icon className="w-7 h-7 sm:w-8 sm:h-8" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg sm:text-xl text-gray-900 mb-1" style={{ fontFamily: "'Montserrat', sans-serif" }}>{feature.title}</h3>
                          <p className="text-gray-500 text-sm sm:text-base leading-relaxed">{feature.description}</p>
                        </div>
                      </div>
                    </AnimatedWrapper>
                  </li>
                );
              })}
            </ul>

            <AnimatedWrapper animation="fade-in-up" delay={550}>
              <Link
                href="/shop-with-sidebar"
                className="inline-flex items-center gap-2 font-bold text-sm tracking-wide uppercase text-white py-4 px-10 rounded-full ease-out duration-300 hover:shadow-lg hover:-translate-y-0.5 transition-all"
                style={{ background: 'linear-gradient(135deg, #4ade80, #16a34a)', fontFamily: "'Montserrat', sans-serif" }}
              >
                Order Now
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
              </Link>
            </AnimatedWrapper>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyWeAreBest;
