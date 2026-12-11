"use client";

import { resolveMediaUrl, type ApiBrand } from "@/lib/api";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function BrandSpotlight({ brands }: { brands?: ApiBrand[] }) {
  const items = brands ? brands.slice(0, 8) : [];
  if (items.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl">
          Top Brands at Dew Mart BD
        </h2>
        <Link
          href="/brands"
          className="flex items-center gap-1 text-xs font-bold text-[#0d9488] hover:underline sm:text-sm"
        >
          View All Brands
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {items.map((brand) => {
          const logoUrl = resolveMediaUrl(brand.logo);
          const initials = brand.name
            .split(/\s+/)
            .map((w) => w.charAt(0))
            .slice(0, 2)
            .join("")
            .toUpperCase();

          return (
            <Link
              key={brand.slug}
              href={`/brands/${brand.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white text-center transition-all hover:-translate-y-0.5 hover:border-[#0d9488] hover:shadow-md"
            >
              <div className="relative aspect-[16/10] w-full bg-zinc-50">
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt={`${brand.name} logo`}
                    fill
                    sizes="(min-width: 1024px) 12vw, (min-width: 640px) 25vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-teal-50">
                    <span className="text-2xl font-black tracking-tight text-[#0f766e]">
                      {initials}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex flex-col items-center px-2 py-3">
                <span className="line-clamp-1 text-sm font-black tracking-tight text-zinc-900 group-hover:text-[#0d9488]">
                  {brand.name}
                </span>
                <span className="mt-1.5 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-[#0f766e]">
                  {typeof brand.products_count === "number"
                    ? `${brand.products_count} Product${brand.products_count === 1 ? "" : "s"}`
                    : "Shop Brand"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
