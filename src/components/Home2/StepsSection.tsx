"use client";
import React from "react";
import Image from "next/image";

const steps = [
  {
    num: "01",
    title: "Choose Your Meal",
    desc: "Browse our menu and pick your favourites — local or continental, all freshly made.",
    img: "/images/image-40-1.jpg",
  },
  {
    num: "02",
    title: "Pay Securely",
    desc: "Checkout online in seconds. Your order is confirmed and preparation begins immediately.",
    img: "/images/image-40-2.jpg",
  },
  {
    num: "03",
    title: "Enjoy Your Food",
    desc: "Sit back and relax — we deliver hot, delicious food straight to your doorstep.",
    img: "/images/image-40-3.jpg",
  },
];

const StepsSection = () => {
  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <span
            className="inline-block text-xs font-bold tracking-[0.2em] uppercase text-green-600 mb-2"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            How It Works
          </span>
          <h2
            className="font-extrabold text-3xl sm:text-4xl text-gray-900"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Three Easy Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10">
          {steps.map((step, i) => (
            <div key={i} className="group text-center">
              {/* Image with step number overlay */}
              <div className="relative rounded-3xl overflow-hidden aspect-[4/3] bg-gray-100 mb-6 shadow-sm group-hover:shadow-xl transition-shadow duration-500">
                <Image
                  src={step.img}
                  alt={step.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                {/* Step number */}
                <div
                  className="absolute top-4 left-4 w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-sm text-white shadow-lg"
                  style={{ background: "linear-gradient(135deg, #4ade80, #16a34a)", fontFamily: "'Montserrat', sans-serif" }}
                >
                  {step.num}
                </div>
              </div>
              <h3 className="font-bold text-lg sm:text-xl text-gray-900 mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                {step.title}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">{step.desc}</p>

              {/* Connector line for desktop */}
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute" aria-hidden />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StepsSection;
