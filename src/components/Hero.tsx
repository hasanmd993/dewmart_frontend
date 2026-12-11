"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ApiBanner, ApiCategory } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/api";

type Slide = {
  src: string;
  title: string;
  href: string;
  kicker?: string;
  caption?: string;
  buttonText?: string;
};

const tileBgs = ["bg-[#e6f7f5]", "bg-[#e0f2fe]", "bg-[#fce7f3]"];

export default function Hero({
  banners,
  categories,
}: {
  banners?: ApiBanner[];
  categories?: ApiCategory[];
} = {}) {
  const heroSliderBanners = banners?.filter(
    (b) => b.placement === "hero_slider" || !b.placement
  );
  const slidesSource =
    heroSliderBanners && heroSliderBanners.length > 0
      ? heroSliderBanners
      : banners;

  const activeSlides: Slide[] =
    slidesSource && slidesSource.length > 0
      ? slidesSource.map((b) => ({
          src: resolveMediaUrl(b.image_url),
          kicker: b.badge_text || "Dew Mart BD • Authentic Beauty",
          title: b.title,
          caption: b.subtitle || undefined,
          href: b.link_url || "/new-in",
          buttonText: b.button_text || "Shop Skincare",
        })).filter((s) => Boolean(s.src))
      : [];

  const promoBanners = banners?.filter((b) => b.placement === "category_banner");
  const promoTiles = (promoBanners ?? [])
    .map((b, idx) => ({
      src: resolveMediaUrl(b.image_url),
      label: b.title,
      href: b.link_url || "/new-in",
      bg: tileBgs[idx % tileBgs.length],
    }))
    .filter((t) => Boolean(t.src && t.label));
  // Right-hand 3 tiles: admin-set category_banner promos first,
  // remaining slots filled from live categories (API order) to always
  // show up to 3 category tiles when categories exist.
  const categoryTiles = (categories ?? [])
    .map((c, idx) => ({
      src: resolveMediaUrl(c.image),
      label: c.name,
      href: `/category/${c.slug}`,
      bg: tileBgs[idx % tileBgs.length],
    }))
    .filter((t) => Boolean(t.src && t.label));
  const activeTiles = [...promoTiles].slice(0, 3);
  for (const tile of categoryTiles) {
    if (activeTiles.length >= 3) break;
    if (!activeTiles.some((t) => t.href === tile.href)) activeTiles.push(tile);
  }

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % activeSlides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [paused, activeSlides.length]);

  return (
    <section className={`mx-auto grid w-full max-w-7xl gap-3 px-4 py-2.5 ${activeTiles.length > 0 ? "lg:grid-cols-[1.85fr_1fr]" : ""}`}>
      {/* Option A Soft Mint-Teal Hero Banner (Compact Height) */}
      <div
        className="relative h-[190px] overflow-hidden rounded-2xl bg-gradient-to-br from-[#d5f3ee] via-[#e9faf7] to-[#c4ede6] sm:h-[220px] lg:h-[246px]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {activeSlides.map((slide, slideIndex) => (
          <div
            key={`${slide.title}-${slideIndex}`}
            aria-hidden={slideIndex !== index}
            className={`absolute inset-0 transition-opacity duration-700 ${
              slideIndex === index ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <Image
              src={slide.src}
              alt={slide.title}
              fill
              loading={slideIndex === 0 ? "eager" : "lazy"}
              fetchPriority={slideIndex === 0 ? "high" : undefined}
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover opacity-30 mix-blend-multiply"
            />
            <div className="relative z-10 flex h-full max-w-lg flex-col justify-center px-6 py-4 sm:px-9">
              {slide.kicker && (
                <span className="mb-1.5 inline-block w-fit rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0f766e]">
                  {slide.kicker}
                </span>
              )}
              <h1 className="text-2xl font-black leading-[1.1] tracking-tight text-zinc-900 sm:text-4xl">
                {slide.title}
              </h1>
              {slide.caption && (
                <p className="mt-2 line-clamp-2 text-xs font-medium text-zinc-700 sm:text-sm">
                  {slide.caption}
                </p>
              )}
              <Link
                href={slide.href}
                className="mt-4 inline-flex h-9 w-fit items-center rounded-xl bg-[#0d9488] px-5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0f766e] sm:h-10 sm:text-sm"
              >
                {slide.buttonText || "Shop Skincare"}
              </Link>
            </div>
          </div>
        ))}

        {activeSlides.length > 1 && (
          <div className="absolute bottom-3 left-6 z-10 flex items-center gap-1.5 rounded-full bg-white/75 px-2 py-1 backdrop-blur-xs">
            {activeSlides.map((slide, slideIndex) => (
              <button
                key={`${slide.title}-dot-${slideIndex}`}
                type="button"
                onClick={() => setIndex(slideIndex)}
                aria-label={`Go to slide ${slideIndex + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  slideIndex === index ? "w-5 bg-[#0d9488]" : "w-1.5 bg-zinc-400"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Option A Right 3 Compact Pastel Tiles */}
      {activeTiles.length > 0 && (
      <div className={`grid gap-2.5 lg:h-[246px] lg:grid-cols-1 ${activeTiles.length === 1 ? "grid-cols-1" : "grid-cols-3"}`}>
        {activeTiles.map((tile) => (
          <Link
            key={tile.href + tile.label}
            href={tile.href}
            className={`group flex items-center justify-between overflow-hidden rounded-2xl ${tile.bg} px-3.5 py-2.5 transition-all hover:shadow-sm sm:px-5`}
          >
            <span className="line-clamp-2 pr-1 text-[11px] font-extrabold leading-snug text-zinc-900 group-hover:text-[#0f766e] sm:pr-2 sm:text-sm lg:text-base">
              {tile.label}
            </span>
            <div className="relative hidden h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white/75 shadow-2xs sm:block">
              <Image
                src={tile.src}
                alt={tile.label}
                fill
                sizes="56px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </Link>
        ))}
      </div>
      )}
    </section>
  );
}
