import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ChevronRight, ExternalLink, PackageSearch } from "lucide-react";
import { fetchBrandsApi, fetchProducts, mapApiProductToCatalog, resolveMediaUrl } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import { notFound } from "next/navigation";

export const revalidate = 30;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brands = await fetchBrandsApi();
  const brand = brands.find((b) => b.slug === slug);
  if (!brand) {
    return { title: "Brand Not Found — Dew Mart BD" };
  }
  const description = `Shop authentic ${brand.name} products at Dew Mart BD — 100% genuine, delivered across Bangladesh.`;
  const logoUrl = resolveMediaUrl(brand.logo);
  return {
    title: `${brand.name} — Dew Mart BD`,
    description,
    openGraph: {
      type: "website",
      siteName: "Dew Mart BD",
      title: `${brand.name} — Dew Mart BD`,
      description,
      images: logoUrl ? [{ url: logoUrl, alt: `${brand.name} logo` }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${brand.name} — Dew Mart BD`,
      description,
      images: logoUrl ? [logoUrl] : undefined,
    },
  };
}

export default async function BrandPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brands = await fetchBrandsApi();
  const brand = brands.find((b) => b.slug === slug);
  if (!brand) notFound();

  const apiItems = await fetchProducts({ brand: slug, per_page: 50 });
  const products = apiItems.map(mapApiProductToCatalog);
  const logoUrl = resolveMediaUrl(brand.logo);
  const initials = brand.name
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://dewmartbd.com"
  ).replace(/\/$/, "");
  const brandJsonLd = {
    "@context": "https://schema.org",
    "@type": "Brand",
    name: brand.name,
    url: `${siteUrl}/brands/${slug}`,
    ...(logoUrl
      ? { logo: logoUrl.startsWith("http") ? logoUrl : `${siteUrl}${logoUrl}` }
      : {}),
    ...(brand.website ? { sameAs: [brand.website] } : {}),
  };

  return (
    <div className="w-full bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(brandJsonLd) }}
      />
      <div className="mx-auto w-full max-w-7xl">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 px-4 py-4 text-sm text-zinc-500">
          <Link href="/" className="transition-colors hover:text-[#0d9488]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/brands" className="transition-colors hover:text-[#0d9488]">
            Brands
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-zinc-800">{brand.name}</span>
        </nav>

        {/* ── Minimal brand hero ───────────────────────────────── */}
        <section className="px-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl bg-gradient-to-r from-[#0f766e] to-[#14b8a6] px-5 py-4 text-white shadow-sm sm:px-6 sm:py-5">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-white shadow-sm">
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={`${brand.name} logo`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-teal-50">
                  <span className="text-xl font-black tracking-tight text-[#0f766e]">
                    {initials}
                  </span>
                </div>
              )}
            </div>
            <div className="min-w-48 flex-1">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/75">
                Brand
              </p>
              <h1 className="text-2xl font-black leading-tight tracking-tight sm:text-3xl">
                {brand.name}
              </h1>
              <p className="mt-0.5 line-clamp-2 max-w-xl text-sm text-white/85">
                100% authentic {brand.name} products, sourced directly from
                authorized distributors and delivered across Bangladesh.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                {products.length} product{products.length === 1 ? "" : "s"}
              </span>
              {brand.website && (
                <a
                  href={brand.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm transition-colors hover:bg-white/30"
                >
                  Official site <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </section>

        {/* ── Products ─────────────────────────────────────────── */}
        <section className="px-4 pb-12 pt-6">
          <div className="flex flex-wrap items-center gap-3 border-y border-zinc-200 py-3.5">
            <h2 className="text-lg font-extrabold tracking-tight text-zinc-900">
              {brand.name} products
              <span className="ml-2 text-sm font-semibold text-zinc-400">
                {products.length} item{products.length === 1 ? "" : "s"}
              </span>
            </h2>
          </div>

          {products.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-3xl border-2 border-dashed border-[#0d9488]/50 bg-[#f0fdfa] px-6 py-12 text-center">
              <PackageSearch className="mx-auto h-12 w-12 text-[#0d9488]" />
              <h3 className="mt-4 text-xl font-extrabold text-zinc-900">
                No {brand.name} products yet
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-zinc-600">
                New authentic {brand.name} stock is being added right now.
                Meanwhile, explore other brands or today&apos;s deals.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Link
                  href="/brands"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0d9488] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-transform hover:-translate-y-0.5"
                >
                  All brands <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/best-deals"
                  className="inline-flex items-center rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-800 ring-1 ring-zinc-300 transition-colors hover:ring-zinc-500"
                >
                  View best deals
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
