"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useBranch } from "@/app/context/BranchContext";

type PromoItem = {
  id: string;
  name: string;
  price: number;
  originalPrice: number | null;
  discountPercent: number | null;
  image: string | null;
  description: string;
  originalCategory?: string;
};

const cleanText = (value: string | undefined, fallback: string) => {
  if (!value) return fallback;

  const normalized = value
    .replace(/[\uFFFD]/g, "")
    .replace(/^\s*\"+|\"+\s*$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return normalized || fallback;
};

/** Short blurbs for dense promo cards — full copy lives on the product page. */
const previewDescription = (value: string | undefined, fallback: string, maxChars: number) => {
  const text = cleanText(value, fallback);
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars).trim()}…`;
};

const PromoImage = ({
  src,
  alt,
  className,
  sizes,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes: string;
}) => {
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [src]);

  if (broken) {
    return (
      <div
        className={`absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 ${className ?? ""}`}
        aria-hidden
      >
        <span
          className="text-[10px] font-bold uppercase tracking-[0.2em] px-2 text-center leading-tight"
          style={{ color: "#fafafa" }}
        >
          {alt.slice(0, 24)}
          {alt.length > 24 ? "…" : ""}
        </span>
      </div>
    );
  }

  return <Image src={src} alt={alt} fill className={className} sizes={sizes} onError={() => setBroken(true)} />;
};

/** Small red discount badge — replaces category chips (e.g. Local Foods / Fast Food). */
const DiscountFlag = ({ percent }: { percent: number | null | undefined }) => {
  const label = percent != null && percent > 0 ? `${percent}% OFF` : "DISCOUNT";
  return (
    <span
      className="inline-flex items-center rounded px-1.5 py-[3px] text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.06em] leading-none text-white shrink-0"
      style={{
        backgroundColor: "#dc2626",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.25)",
        fontFamily: "'Montserrat', sans-serif",
      }}
    >
      {label}
    </span>
  );
};

const PromoBanner = () => {
  const { selectedBranch } = useBranch();
  const [items, setItems] = useState<PromoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [featuredIndex, setFeaturedIndex] = useState(0);

  useEffect(() => {
    const fetchPromos = async () => {
      if (!selectedBranch) {
        setItems([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const response = await fetch(`/api/promos?storeID=${selectedBranch.id}`);
        const data = await response.json();

        if (!data.success || !data.hasPromos || !Array.isArray(data.items)) {
          setItems([]);
          return;
        }

        const promoItems = data.items
          .filter((item: PromoItem) => item.image && item.price > 0);

        setItems(promoItems);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPromos();
  }, [selectedBranch]);

  useEffect(() => {
    setFeaturedIndex(0);
  }, [selectedBranch?.id]);

  useEffect(() => {
    setFeaturedIndex((i) => (items.length === 0 ? 0 : Math.min(i, items.length - 1)));
  }, [items.length]);

  if (!selectedBranch || loading || items.length === 0) {
    return null;
  }

  const safeIndex = Math.min(featuredIndex, items.length - 1);
  const featured = items[safeIndex];
  const others = items.filter((_, i) => i !== safeIndex);
  const secondary = others.slice(0, 3);
  const moreItems = others.slice(3);
  const descFallback = "Fresh pick from the menu — tap for details.";
  const canCarousel = items.length > 1;

  const goPrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFeaturedIndex((i) => (i - 1 + items.length) % items.length);
  };
  const goNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFeaturedIndex((i) => (i + 1) % items.length);
  };

  return (
    <section className="overflow-hidden py-12 sm:py-16" style={{ background: "linear-gradient(180deg, #081018 0%, #0f1923 100%)" }}>
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <h2
              className="font-extrabold text-2xl sm:text-3xl"
              style={{ fontFamily: "'Montserrat', sans-serif", color: "#ffffff" }}
            >
              Featured Promo
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 justify-end">
            {canCarousel ? (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full border-2 border-white flex items-center justify-center text-white hover:bg-white hover:text-gray-900 transition-all shadow-[0_4px_14px_rgba(0,0,0,0.35)]"
                  aria-label="Previous promo"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full border-2 border-white flex items-center justify-center text-white hover:bg-white hover:text-gray-900 transition-all shadow-[0_4px_14px_rgba(0,0,0,0.35)]"
                  aria-label="Next promo"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            ) : null}
            <Link
              href="/shop-with-sidebar"
              className="inline-flex items-center gap-2 text-sm font-bold transition-colors hover:opacity-90"
              style={{ fontFamily: "'Montserrat', sans-serif", color: "#86efac" }}
            >
              Explore Menu
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`relative ${secondary.length > 0 ? "lg:col-span-7" : "lg:col-span-12"}`}>
            <Link
              href={`/shop-details?id=${featured.id}`}
              className="absolute inset-0 z-[1] rounded-[30px]"
              aria-label={`View ${featured.name}`}
            />
            <div className="relative min-h-[380px] sm:min-h-[440px] rounded-[30px] overflow-hidden bg-slate-900 border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.35)] isolate group">
              <div className="pointer-events-none relative z-[2] h-full min-h-[380px] sm:min-h-[440px]">
                <PromoImage
                  src={featured.image as string}
                  alt={featured.name}
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes={secondary.length > 0 ? "(max-width: 1024px) 100vw, 58vw" : "(max-width: 1024px) 100vw, 1170px"}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-black/20" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />
                <div className="absolute right-5 top-5 flex flex-wrap items-center gap-2 justify-end max-w-[70%]">
                  <DiscountFlag percent={featured.discountPercent} />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <span
                    className="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-gray-900 mb-4 shadow-lg shadow-black/30"
                    style={{
                      background: "linear-gradient(135deg, #4ade80, #22c55e)",
                      fontFamily: "'Montserrat', sans-serif",
                    }}
                  >
                    Featured
                  </span>
                  <h3
                    className="font-extrabold text-2xl sm:text-3xl mb-2 max-w-[420px] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]"
                    style={{ fontFamily: "'Montserrat', sans-serif", color: "#ffffff" }}
                  >
                    {featured.name}
                  </h3>
                  <div className="max-w-[560px] rounded-2xl bg-black/55 backdrop-blur-md border border-white/10 px-4 py-3 mb-4 shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
                    <p
                      className="text-sm sm:text-base leading-relaxed line-clamp-4"
                      style={{ color: "#f4f4f5" }}
                    >
                      {previewDescription(featured.description, descFallback, 220)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 rounded-xl bg-black/50 px-4 py-3 border border-white/10 w-fit max-w-full">
                    <span
                      className="text-xl sm:text-2xl font-extrabold"
                      style={{ fontFamily: "'Montserrat', sans-serif", color: "#86efac" }}
                    >
                      GHC {featured.price.toFixed(0)}
                    </span>
                    {featured.originalPrice ? (
                      <>
                        <span className="text-base sm:text-lg line-through" style={{ color: "#d4d4d8" }}>
                          GHC {featured.originalPrice.toFixed(0)}
                        </span>
                        <span
                          className="text-sm font-bold uppercase tracking-[0.18em]"
                          style={{ color: "#fcd34d" }}
                        >
                          Save GHC {(featured.originalPrice - featured.price).toFixed(0)}
                        </span>
                      </>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {secondary.length > 0 ? (
          <div className="lg:col-span-5 grid grid-cols-1 gap-5">
            {secondary.map((item) => (
              <Link key={item.id} href={`/shop-details?id=${item.id}`} className="group block">
                <div
                  className="rounded-3xl border border-white/10 bg-white/[0.06] p-4 sm:p-5 hover:bg-white/[0.09] transition-colors shadow-[0_12px_36px_rgba(0,0,0,0.18)]"
                  style={{ color: "#fafafa" }}
                >
                  <div className="flex items-stretch gap-4">
                    <div className="relative h-24 w-24 sm:h-28 sm:w-28 rounded-2xl overflow-hidden flex-shrink-0 bg-slate-800 ring-1 ring-white/10">
                      <PromoImage
                        src={item.image as string}
                        alt={item.name}
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="112px"
                      />
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-3 mb-1.5">
                        <p
                          className="text-[11px] uppercase tracking-[0.18em] font-bold"
                          style={{ color: "#86efac" }}
                        >
                          Limited Pick
                        </p>
                        <DiscountFlag percent={item.discountPercent} />
                      </div>
                      <h3
                        className="font-bold text-base sm:text-lg mb-1.5 line-clamp-2 leading-snug"
                        style={{ fontFamily: "'Montserrat', sans-serif", color: "#ffffff" }}
                      >
                        {item.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span
                          className="text-base font-extrabold"
                          style={{ fontFamily: "'Montserrat', sans-serif", color: "#86efac" }}
                        >
                          GHC {item.price.toFixed(0)}
                        </span>
                        {item.originalPrice ? (
                          <>
                            <span className="text-sm line-through" style={{ color: "#a1a1aa" }}>
                              GHC {item.originalPrice.toFixed(0)}
                            </span>
                            <span
                              className="rounded px-1.5 py-[3px] text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.06em] leading-none text-white"
                              style={{ backgroundColor: "#dc2626" }}
                            >
                              {item.discountPercent}% OFF
                            </span>
                          </>
                        ) : null}
                      </div>
                      <div className="mt-auto rounded-lg bg-black/30 px-3 py-2.5 border border-white/10">
                        <p
                          className="text-[13px] sm:text-sm leading-relaxed line-clamp-3"
                          style={{ color: "#f4f4f5" }}
                        >
                          {previewDescription(item.description, descFallback, 130)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          ) : null}
        </div>

        {moreItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-6">
            {moreItems.map((item) => (
              <Link key={item.id} href={`/shop-details?id=${item.id}`} className="group block">
                <div className="h-full rounded-3xl border border-white/10 bg-white/[0.05] overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.18)] hover:bg-white/[0.08] transition-colors">
                  <div className="relative aspect-[16/10] bg-slate-900">
                    <PromoImage
                      src={item.image as string}
                      alt={item.name}
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      <DiscountFlag percent={item.discountPercent} />
                    </div>
                  </div>
                  <div className="p-5 sm:p-6" style={{ color: "#fafafa" }}>
                    <h3
                      className="font-bold text-lg mb-2"
                      style={{ fontFamily: "'Montserrat', sans-serif", color: "#ffffff" }}
                    >
                      {item.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <span
                        className="text-lg font-extrabold"
                        style={{ fontFamily: "'Montserrat', sans-serif", color: "#86efac" }}
                      >
                        GHC {item.price.toFixed(0)}
                      </span>
                      {item.originalPrice ? (
                        <span className="text-sm line-through" style={{ color: "#a1a1aa" }}>
                          GHC {item.originalPrice.toFixed(0)}
                        </span>
                      ) : null}
                    </div>
                    <div className="rounded-2xl bg-black/35 border border-white/10 px-4 py-3">
                      <p className="text-sm leading-relaxed line-clamp-4" style={{ color: "#f4f4f5" }}>
                        {previewDescription(item.description, descFallback, 160)}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default PromoBanner;