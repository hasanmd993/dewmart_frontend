"use client";

import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag, Star, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCart } from "@/providers/CartProvider";

type Deal = {
  id: string;
  src: string;
  name: string;
  price: number;
  oldPrice: number;
  color: string;
  available: number;
  ratingAvg: number;
  ratingCount: number;
  lowStockThreshold: number;
};

function msUntilMidnight() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  return end.getTime() - now.getTime();
}

function formatParts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [
    String(Math.floor(total / 3600)).padStart(2, "0"),
    String(Math.floor((total % 3600) / 60)).padStart(2, "0"),
    String(total % 60).padStart(2, "0"),
  ];
}

function Countdown() {
  const [parts, setParts] = useState(() => ["00", "00", "00"]);

  useEffect(() => {
    const update = () => setParts(formatParts(msUntilMidnight()));
    const timer = setInterval(update, 1000);
    const frame = requestAnimationFrame(update);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-bold tracking-wider text-white/90">
        ENDS IN
      </span>
      {parts.map((part, index) => (
        <span key={index} className="flex items-center gap-1.5">
          {index > 0 && (
            <span className="text-lg font-bold text-white">:</span>
          )}
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white text-base font-bold text-[#0f766e] sm:h-10 sm:w-10">
            {part}
          </span>
        </span>
      ))}
    </div>
  );
}

import type { ApiProduct } from "@/lib/api";
import { FALLBACK_PRODUCT_IMAGE, resolveMediaUrl } from "@/lib/api";

export default function DailyDeals({
  dealProducts,
}: {
  dealProducts?: ApiProduct[];
} = {}) {
  const activeDeals: Deal[] =
    dealProducts && dealProducts.length > 0
      ? dealProducts.map((p) => ({
          id: String(p.slug || p.id),
          src: p.primary_image ? resolveMediaUrl(p.primary_image) : FALLBACK_PRODUCT_IMAGE,
          name: p.name,
          price: Math.round(Number(p.price)),
          oldPrice: Math.round(Number(p.compare_price || p.price * 1.25)),
          color: p.color || "#0d9488",
          available: p.stock_quantity ?? 0,
          ratingAvg: Number(p.rating_avg ?? 0),
          ratingCount: Number(p.rating_count ?? 0),
          lowStockThreshold: Number(p.low_stock_threshold ?? 5),
        }))
      : [];
  const { addItem } = useCart();
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const total = activeDeals.length;
  // 3x track so 1-by-1 stepping forward/backward wraps seamlessly without jumping
  const trackDeals = total > 1 ? [...activeDeals, ...activeDeals, ...activeDeals] : activeDeals;
  const [index, setIndex] = useState(total > 1 ? total : 0);
  const [animate, setAnimate] = useState(true);
  const [stepPx, setStepPx] = useState(272);
  const [manualTick, setManualTick] = useState(0);

  useEffect(() => {
    const measure = () => {
      const firstCard = trackRef.current?.firstElementChild as HTMLElement | null;
      if (firstCard) {
        setStepPx(firstCard.offsetWidth + 16);
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [total]);

  const stepBy = useCallback(
    (dir: 1 | -1, manual = false) => {
      if (total <= 1) return;
      if (manual) {
        setManualTick((t) => t + 1);
      }
      setAnimate(true);
      setIndex((curr) => {
        const next = curr + dir;
        if (next < 0) return total * 2 - 1;
        if (next >= total * 3) return total;
        return next;
      });
    },
    [total]
  );

  const handleTransitionEnd = () => {
    if (total <= 1) return;
    if (index >= total * 2) {
      setAnimate(false);
      setIndex((curr) => curr - total);
      requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
    } else if (index < total) {
      setAnimate(false);
      setIndex((curr) => curr + total);
      requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
    }
  };

  useEffect(() => {
    if (total <= 1) return;
    const id = setInterval(() => {
      if (!pausedRef.current) {
        stepBy(1);
      }
    }, 2800);
    return () => clearInterval(id);
  }, [total, stepBy, manualTick]);

  if (total === 0) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-5 pt-1">
      <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(115deg,#0f766e_0%,#0d9488_55%,#14b8a6_100%)] px-4 pb-4 pt-3.5 sm:px-5 sm:pb-5 sm:pt-4">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(115deg,transparent_0px,transparent_70px,rgba(255,255,255,0.05)_70px,rgba(255,255,255,0.05)_130px)]"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <h2 className="flex items-center gap-1.5 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              Daily Flash Deals
              <Zap className="h-5 w-5 fill-amber-300 text-amber-300" />
            </h2>
            <Countdown />
          </div>

          <Link
            href="/best-deals"
            className="flex items-center gap-1.5 text-xs font-bold text-white transition-opacity hover:opacity-85 sm:text-sm"
          >
            See More
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="relative mt-3.5 overflow-hidden">
          <div
            ref={trackRef}
            onMouseEnter={() => {
              pausedRef.current = true;
            }}
            onMouseLeave={() => {
              pausedRef.current = false;
            }}
            onTransitionEnd={handleTransitionEnd}
            className={`flex w-max gap-4 ${animate ? "transition-transform duration-500 ease-out" : ""}`}
            style={{ transform: `translate3d(-${index * stepPx}px, 0, 0)` }}
          >
            {trackDeals.map((deal, idx) => {
              const discountPct =
                deal.oldPrice > deal.price
                  ? Math.round(((deal.oldPrice - deal.price) / deal.oldPrice) * 100)
                  : 0;
              return (
                <div
                  key={`${deal.id}-${idx}`}
                  data-deal-card
                  className="group flex w-56 shrink-0 flex-col justify-between overflow-hidden rounded-xl bg-white text-left shadow-sm transition-shadow hover:shadow-md sm:w-64"
                >
                  <Link href={`/product/${deal.id}`} className="block">
                    <div className="relative aspect-[4/3] bg-zinc-50">
                      {discountPct > 0 && (
                        <span className="absolute left-2.5 top-2.5 z-10 rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                          -{discountPct}%
                        </span>
                      )}
                      <Image
                        src={deal.src}
                        alt={deal.name}
                        fill
                        sizes="(min-width: 640px) 256px, 224px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
                    <div>
                      <Link
                        href={`/product/${deal.id}`}
                        className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-zinc-900 group-hover:text-[#0d9488]"
                      >
                        {deal.name}
                      </Link>
                      {deal.ratingAvg > 0 && (
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="flex items-center gap-0.5">
                            {[0, 1, 2, 3, 4].map((star) => (
                              <Star
                                key={star}
                                className={`h-3.5 w-3.5 fill-current ${
                                  star < Math.round(deal.ratingAvg)
                                    ? "text-amber-400"
                                    : "text-zinc-300"
                                }`}
                              />
                            ))}
                          </span>
                          <span className="text-[11px] font-bold text-zinc-600">
                            {deal.ratingAvg.toFixed(1)}
                            {deal.ratingCount > 0 ? ` (${deal.ratingCount})` : ""}
                          </span>
                        </div>
                      )}
                      <div className="mt-1.5 flex items-baseline gap-2">
                        <span className="text-lg font-extrabold text-zinc-900">
                          ৳{deal.price.toLocaleString()}
                        </span>
                        {deal.oldPrice > deal.price && (
                          <span className="text-xs font-medium text-zinc-400 line-through">
                            ৳{deal.oldPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                      {deal.available > 0 &&
                        deal.available <= deal.lowStockThreshold && (
                          <p className="mt-1 text-[11px] font-bold text-amber-600">
                            Only {deal.available} left in stock
                          </p>
                        )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        addItem({
                          id: deal.id,
                          name: deal.name,
                          price: deal.price,
                          oldPrice: deal.oldPrice,
                          color: deal.color,
                          src: deal.src,
                          size: "FREE SIZE",
                          qty: 1,
                        });
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0d9488] py-2 text-xs font-bold text-white transition-colors hover:bg-[#0f766e] cursor-pointer"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add to Bag
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Previous deals"
            onClick={() => stepBy(-1, true)}
            className="absolute left-1 top-[38%] z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md bg-white/95 text-zinc-700 shadow-md transition-colors hover:bg-white cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next deals"
            onClick={() => stepBy(1, true)}
            className="absolute right-1 top-[38%] z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md bg-white/95 text-zinc-700 shadow-md transition-colors hover:bg-white cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
