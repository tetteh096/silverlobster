"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";

const steps = [
  {
    step: 1,
    title: "Choose Your Food",
    description: "Browse our menu and choose your favorites—local or continental dishes, freshly prepared for you.",
    image: "/images/image-40-1.jpg",
  },
  {
    step: 2,
    title: "Make your Payment",
    description: "Securely pay online with ease, and your order will be confirmed instantly.",
    image: "/images/image-40-2.jpg",
  },
  {
    step: 3,
    title: "Receive Your Food",
    description: "Sit back and relax! We'll deliver your meal straight to your doorstep, hot and delicious.",
    image: "/images/image-40-3.jpg",
  },
];

const HowItWorks = () => {
  return (
    <section className="overflow-hidden py-16 sm:py-24 bg-white">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="text-center mb-10 sm:mb-14">
          <h2 className="font-extrabold text-2xl sm:text-3xl xl:text-4xl text-gray-900 mb-3" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            How It Works
          </h2>
          <p className="text-gray-500 text-sm sm:text-base max-w-xl mx-auto">
            Order in three simple steps and enjoy delicious food at your doorstep.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {steps.map((item) => (
            <div key={item.step} className="text-center group">
              <div className="relative rounded-2xl overflow-hidden mb-5 aspect-[4/3] bg-gray-100 mx-auto shadow-sm">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div
                  className="absolute top-4 left-4 w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm shadow-md"
                  style={{ background: 'linear-gradient(135deg, #4ade80, #16a34a)', fontFamily: "'Montserrat', sans-serif" }}
                >
                  {item.step}
                </div>
              </div>
              <h3 className="font-bold text-lg sm:text-xl text-gray-900 mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>{item.title}</h3>
              <p className="text-gray-500 text-sm sm:text-base leading-relaxed max-w-xs mx-auto">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-10 sm:mt-12">
          <Link
            href="/shop-with-sidebar"
            className="inline-flex items-center gap-2 font-bold text-sm tracking-wide uppercase text-white py-4 px-10 rounded-full ease-out duration-300 hover:shadow-lg hover:-translate-y-0.5 transition-all"
            style={{ background: 'linear-gradient(135deg, #4ade80, #16a34a)', fontFamily: "'Montserrat', sans-serif" }}
          >
            Start Ordering
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
