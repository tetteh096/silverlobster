"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";

const categories = [
  { title: "Main Dishes", img: "/images/categories/main course.jpg", desc: "Jollof, Waakye, Rice & more" },
  { title: "Grilled", img: "/images/categories/grilled.jpg", desc: "Tilapia, Chicken, Kebabs" },
  { title: "Chicken", img: "/images/categories/chicken.jpg", desc: "Fried, Roasted, Grilled" },
  { title: "Beverages", img: "/images/categories/coffee.jpg", desc: "Fresh juices & hot drinks" },
  { title: "Drinks", img: "/images/categories/drinks.jpg", desc: "Soft drinks & smoothies" },
];

const MenuCategories = () => {
  return (
    <section className="py-16 sm:py-24" style={{ backgroundColor: "#fafafa" }}>
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <span
            className="inline-block text-xs font-bold tracking-[0.2em] uppercase text-green-600 mb-2"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Browse
          </span>
          <h2
            className="font-extrabold text-3xl sm:text-4xl text-gray-900"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Explore Our Categories
          </h2>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {categories.map((cat, i) => (
            <Link
              key={i}
              href="/shop-with-sidebar"
              className="group relative rounded-2xl overflow-hidden aspect-[3/4] bg-gray-200"
            >
              <Image
                src={cat.img}
                alt={cat.title}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-700"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3
                  className="font-bold text-base sm:text-lg text-white mb-0.5"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  {cat.title}
                </h3>
                <p className="text-white/60 text-xs sm:text-sm">{cat.desc}</p>
              </div>
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-green-600/0 group-hover:bg-green-600/20 transition-colors duration-300 flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white text-green-700 font-bold text-xs px-4 py-2 rounded-full shadow-lg"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  View Menu
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MenuCategories;
