"use client";

import { categoryHref, categoryHasProducts } from "@/lib/categories";
import { buildInfiniteTrack } from "@/lib/carousel";
import Image from "next/image";
import Link from "next/link";
import type { ApiCategory } from "@/lib/api";
import { FALLBACK_CATEGORY_IMAGE, resolveMediaUrl } from "@/lib/api";

type CategoryItem = { label: string; src: string; href?: string };

export default function PopularCategories({
  categories,
}: {
  categories?: ApiCategory[];
} = {}) {
  const visibleCategories = (categories ?? []).filter(categoryHasProducts);
  const activeCategories: CategoryItem[] =
    visibleCategories.length > 0
      ? visibleCategories.map((c) => ({
          label: c.name,
          src: (c.image && resolveMediaUrl(c.image)) || FALLBACK_CATEGORY_IMAGE,
          href: `/category/${c.slug}`,
        }))
      : [];

  if (activeCategories.length === 0) return null;

  const loopCategories = buildInfiniteTrack(activeCategories, 18);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-2.5">
      <div className="mb-2.5 flex items-center justify-center">
        <h2 className="text-center text-lg font-extrabold tracking-tight text-zinc-900 sm:text-xl">
          Popular Categories
        </h2>
      </div>

      <div className="marquee-container overflow-hidden pb-1">
        <div
          className="animate-marquee gap-4 pr-4"
          style={{ animation: "marquee-scroll 45s linear infinite" }}
        >
            {loopCategories.map((category, idx) => (
              <Link
                key={`${category.label}-${idx}`}
                href={category.href || categoryHref(category.label)}
                className="group/item flex w-20 shrink-0 flex-col items-center gap-1.5 sm:w-24"
              >
                <span className="relative block h-14 w-14 overflow-hidden rounded-full border border-teal-100 bg-[#e6f7f5] p-1 shadow-2xs transition-colors group-hover/item:border-[#0d9488] sm:h-16 sm:w-16">
                  <Image
                    src={category.src}
                    alt={category.label}
                    fill
                    sizes="64px"
                    className="rounded-full object-cover transition-transform duration-300 group-hover/item:scale-105"
                  />
                </span>
                <span className="line-clamp-1 text-center text-xs font-bold text-zinc-800 group-hover/item:text-[#0d9488]">
                  {category.label}
                </span>
              </Link>
            ))}
        </div>
      </div>
    </section>
  );
}
