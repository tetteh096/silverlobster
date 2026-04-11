"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useBranch } from "@/app/context/BranchContext";

const MENU_TILES = [
  {
    label: "Local Foods",
    description: "Authentic Ghanaian home cooking",
    emoji: "🍲",
    color: "#16a34a",
    bg: "rgba(22,163,74,0.08)",
    filter: "Local Foods",
  },
  {
    label: "Fast Food",
    description: "Quick bites, big flavour",
    emoji: "🍟",
    color: "#ea580c",
    bg: "rgba(234,88,12,0.08)",
    filter: "Fast Food",
  },
  {
    label: "Grills",
    description: "Charcoal-grilled to perfection",
    emoji: "🔥",
    color: "#b45309",
    bg: "rgba(180,83,9,0.08)",
    filter: "Grills",
  },
  {
    label: "Drinks",
    description: "Cold drinks & fresh juices",
    emoji: "🥤",
    color: "#0369a1",
    bg: "rgba(3,105,161,0.08)",
    filter: "Drinks",
  },
  {
    label: "Extras",
    description: "Soups, sides & add-ons",
    emoji: "🥗",
    color: "#7c3aed",
    bg: "rgba(124,58,237,0.08)",
    filter: "Extras",
  },
  {
    label: "View Full Menu",
    description: "See everything we offer",
    emoji: "📋",
    color: "#16a34a",
    bg: "rgba(22,163,74,0.12)",
    filter: null,
    isViewAll: true,
  },
];

const OurMenu = () => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const { selectedBranch } = useBranch();

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const menuHref = (filter: string | null) => {
    const base = "/shop-with-sidebar";
    if (!filter) return base;
    return `${base}?category=${encodeURIComponent(filter)}`;
  };

  return (
    <section ref={ref} className="py-12 sm:py-16" style={{ backgroundColor: "#fff" }}>
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* Header */}
        <div className={`text-center mb-10 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <span
            className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full mb-3"
            style={{ color: "#16a34a", backgroundColor: "rgba(22,163,74,0.08)", fontFamily: "'Montserrat', sans-serif" }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" /><rect x="9" y="3" width="6" height="4" rx="1" />
            </svg>
            What We Serve
          </span>
          <h2
            className="font-bold text-3xl sm:text-4xl text-gray-900"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Our Menu
          </h2>
          {selectedBranch && (
            <p className="mt-2 text-sm text-gray-400" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              {selectedBranch.name}
            </p>
          )}
        </div>

        {/* Tiles grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {MENU_TILES.map((tile, i) => (
            <Link
              key={tile.label}
              href={menuHref(tile.filter)}
              className={`group flex flex-col items-center text-center rounded-2xl p-5 sm:p-6 transition-all duration-500 border border-transparent hover:border-current hover:shadow-lg hover:-translate-y-1 ${tile.isViewAll ? "col-span-2 sm:col-span-1" : ""}`}
              style={{
                backgroundColor: tile.bg,
                transitionDelay: `${i * 60}ms`,
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(16px)",
              }}
            >
              <span className="text-3xl sm:text-4xl mb-3 group-hover:scale-110 transition-transform duration-300 inline-block">
                {tile.emoji}
              </span>
              <span
                className="font-bold text-sm leading-tight mb-1"
                style={{ color: tile.color, fontFamily: "'Montserrat', sans-serif" }}
              >
                {tile.label}
              </span>
              <span className="text-[11px] text-gray-400 leading-snug hidden sm:block">
                {tile.description}
              </span>
              {tile.isViewAll && (
                <span
                  className="mt-3 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full"
                  style={{ backgroundColor: "#16a34a", color: "#fff", fontFamily: "'Montserrat', sans-serif" }}
                >
                  See All →
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurMenu;
