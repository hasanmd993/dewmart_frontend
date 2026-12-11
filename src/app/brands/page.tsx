import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Award, ArrowRight } from "lucide-react";
import { fetchBrandsApi, OG_HERO_IMAGE, resolveMediaUrl } from "@/lib/api";

export const metadata: Metadata = {
  title: "All Brands — Dew Mart BD",
  description:
    "Explore 100% authentic Korean, international, and local beauty brands at Dew Mart BD.",
  openGraph: {
    type: "website",
    siteName: "Dew Mart BD",
    title: "All Brands — Dew Mart BD",
    description:
      "Explore 100% authentic Korean, international, and local beauty brands at Dew Mart BD.",
    images: [{ url: OG_HERO_IMAGE, width: 1170, height: 780, alt: "Dew Mart BD Brands" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "All Brands — Dew Mart BD",
    description:
      "Explore 100% authentic Korean, international, and local beauty brands at Dew Mart BD.",
    images: [OG_HERO_IMAGE],
  },
};

export default async function BrandsPage() {
  const brands = await fetchBrandsApi();

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
      <div className="mb-8 border-b border-zinc-200 pb-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0d9488]">
          <Award className="h-4 w-4" />
          100% Authorized Sourcing
        </div>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
          Shop by Brand
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-600">
          Browse authentic skincare, makeup, and personal care brands available at Dew Mart BD.
        </p>
      </div>

      {brands.length === 0 ? (
        <p className="text-sm text-zinc-500">
          No brands available yet. Please check back soon.
        </p>
      ) : (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {brands.map((brand) => {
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
              className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-all hover:-translate-y-0.5 hover:border-[#0d9488] hover:shadow-md"
            >
              <div className="relative aspect-[16/10] bg-zinc-50">
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt={`${brand.name} logo`}
                    fill
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-teal-50">
                    <span className="text-4xl font-black tracking-tight text-[#0f766e]">
                      {initials}
                    </span>
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0f766e] shadow-xs backdrop-blur-sm">
                  {typeof brand.products_count === "number"
                    ? `${brand.products_count} Product${brand.products_count === 1 ? "" : "s"}`
                    : "Authorized Brand"}
                </span>
              </div>
              <div className="flex flex-1 items-center justify-between gap-2 p-4">
                <h2 className="text-lg font-black leading-snug text-zinc-900 group-hover:text-[#0d9488]">
                  {brand.name}
                </h2>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#0d9488]">
                  Shop
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
      )}
    </main>
  );
}
