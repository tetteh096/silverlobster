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
    <section className="overflow-hidden py-16 sm:py-20 bg-white">
      <div className="max-w-[1024px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="text-center mb-12 sm:mb-14">
          <h2 className="font-semibold text-2xl sm:text-3xl xl:text-4xl text-dark mb-3">
            How It Works
          </h2>
          <p className="text-dark-4 text-base sm:text-lg max-w-2xl mx-auto">
            Order in three simple steps and enjoy delicious food at your doorstep.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {steps.map((item) => (
            <div key={item.step} className="text-center group">
              <div className="relative rounded-xl overflow-hidden mb-3 aspect-[4/3] max-h-[140px] sm:max-h-[160px] md:max-h-[180px] bg-gray-2 mx-auto max-w-[240px] md:max-w-[260px]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 768px) 240px, 260px"
                />
                <div
                  className="absolute top-4 left-4 w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-lg"
                  style={{ backgroundColor: "var(--gold-crayola)" }}
                >
                  {item.step}
                </div>
              </div>
              <h3 className="font-semibold text-xl sm:text-2xl text-dark mb-3">{item.title}</h3>
              <p className="text-dark-4 text-base sm:text-lg leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            href="/shop-with-sidebar"
            className="inline-flex font-medium text-lg py-3.5 px-10 rounded-lg ease-out duration-200 hover:shadow-lg"
            style={{
              backgroundColor: "var(--gold-crayola)",
              color: "var(--black)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "var(--gold-crayola)";
              e.currentTarget.style.filter = "brightness(1.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "var(--gold-crayola)";
              e.currentTarget.style.filter = "none";
            }}
          >
            Start ordering
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
