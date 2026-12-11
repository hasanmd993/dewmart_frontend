"use client";

import { ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiProduct } from "@/lib/api";
import { FALLBACK_PRODUCT_IMAGE, resolveMediaUrl } from "@/lib/api";
import { useCart } from "@/providers/CartProvider";

type Product = {
  id: string;
  src: string;
  name: string;
  price: number;
  color: string;
};

export default function NewCollection({
  newArrivals,
}: {
  newArrivals?: ApiProduct[];
} = {}) {
  const { addItem } = useCart();

  const activeProducts: Product[] =
    newArrivals && newArrivals.length > 0
      ? newArrivals.map((p) => ({
          id: String(p.slug || p.id),
          src:
            (p.primary_image && resolveMediaUrl(p.primary_image)) ||
            FALLBACK_PRODUCT_IMAGE,
          name: p.name,
          price: Math.round(Number(p.price)),
          color: p.color || "#0d9488",
        }))
      : [];

  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const total = activeProducts.length;
  // 3x track so 1-by-1 stepping forward/backward wraps seamlessly without jumping
  const trackProducts = total > 1 ? [...activeProducts, ...activeProducts, ...activeProducts] : activeProducts;
  const [index, setIndex] = useState(total > 1 ? total : 0);
  const [animate, setAnimate] = useState(true);
  const [stepPx, setStepPx] = useState(240);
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
    <section className="w-full bg-[#f0fdfa] px-4 py-8">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
            New Arrivals
          </h2>
          <Link
            href="/new-in"
            className="flex items-center gap-2 text-sm font-semibold text-[#0d9488] transition-opacity hover:opacity-80 sm:text-base"
          >
            See More
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="relative overflow-hidden">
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
                {trackProducts.map((product, idx) => (
                <div
                  key={`${product.id}-${idx}`}
                  data-arrival-card
                  className="group flex w-52 shrink-0 flex-col justify-between overflow-hidden rounded-xl bg-white shadow-sm transition-shadow hover:shadow-md sm:w-56"
                >
                  <Link href={`/product/${product.id}`} className="relative block">
                    <span className="absolute left-0 top-0 z-10 rounded-br-lg bg-[#0d9488] px-2.5 py-1 text-xs font-semibold text-white">
                      New
                    </span>
                    <div className="relative aspect-[3/4] bg-[#f5f5f2]">
                      <Image
                        src={product.src}
                        alt={product.name}
                        fill
                        sizes="(min-width: 640px) 224px, 208px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
                    <div>
                      <Link
                        href={`/product/${product.id}`}
                        className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-zinc-800 group-hover:text-[#0d9488]"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1.5 text-base font-extrabold text-zinc-900">
                        ৳ {product.price.toLocaleString()}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        addItem({
                          id: product.id,
                          name: product.name,
                          price: product.price,
                          color: product.color,
                          src: product.src,
                          size: "FREE SIZE",
                          qty: 1,
                        });
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#0d9488] bg-[#f0fdfa] py-2 text-xs font-bold text-[#0f766e] transition-colors hover:bg-[#0d9488] hover:text-white cursor-pointer"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add to Bag
                    </button>
                  </div>
                </div>
              ))}
          </div>

          <button
            type="button"
            aria-label="Previous products"
            onClick={() => stepBy(-1, true)}
            className="absolute left-1 top-[42%] z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md bg-white/95 text-zinc-600 shadow-md transition-colors hover:bg-white hover:text-[#0d9488] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next products"
            onClick={() => stepBy(1, true)}
            className="absolute right-1 top-[42%] z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md bg-white/95 text-zinc-600 shadow-md transition-colors hover:bg-white hover:text-[#0d9488] cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
