import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ChevronRight,
  Droplets,
  Leaf,
  PackageSearch,
  Palette,
  Sparkles,
} from "lucide-react";
import { fetchProducts, mapApiProductToCatalog } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import CategorySortSelect from "@/components/CategorySortSelect";
import PriceFilterSelect from "@/components/PriceFilterSelect";
import { categorySlug } from "@/lib/categories";

export const revalidate = 30;

type Theme = {
  title: string;
  eyebrow: string;
  copy: string;
  from: string;
  to: string;
  accent: string;
  soft: string;
  editorialTitle: string;
  editorialCopy: string;
  Icon: typeof Sparkles;
};

const THEMES: Record<string, Theme> = {
  skincare: {
    title: "Skincare",
    eyebrow: "Glow starts here",
    copy: "Cleansers, serums & sunscreens — 100% authentic, delivered across Bangladesh.",
    from: "#0d9488",
    to: "#2dd4bf",
    accent: "#0d9488",
    soft: "#f0fdfa",
    editorialTitle: "Build your morning routine",
    editorialCopy: "Cleanse, treat, moisturize, protect — step-by-step guides from our Beauty Journal, written for Bangladeshi weather and skin.",
    Icon: Droplets,
  },
  makeup: {
    title: "Makeup",
    eyebrow: "Your look, your rules",
    copy: "Long-wear lip tints, foundations & everyday essentials from authentic brands.",
    from: "#e11d48",
    to: "#fb7185",
    accent: "#e11d48",
    soft: "#fff1f2",
    editorialTitle: "Looks we're loving right now",
    editorialCopy: "Fresh tutorials and product pairings from the Beauty Journal — from no-makeup makeup to full glam.",
    Icon: Palette,
  },
  haircare: {
    title: "Haircare",
    eyebrow: "Good hair days, daily",
    copy: "Shampoos, serums & oils for hair-fall, frizz and dryness — for every hair type.",
    from: "#d97706",
    to: "#f59e0b",
    accent: "#d97706",
    soft: "#fffbeb",
    editorialTitle: "Your hair-health routine",
    editorialCopy: "Wash-day rituals, scalp care and ingredient guides from our Beauty Journal editors.",
    Icon: Leaf,
  },
};

function titleize(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function themeForSlug(slug: string): Theme {
  const themed = THEMES[slug];
  if (themed) return themed;
  const title = titleize(slug);
  return {
    title,
    eyebrow: "Shop the collection",
    copy: `Shop authentic ${title.toLowerCase()} essentials at Dew Mart BD — delivered across Bangladesh.`,
    from: "#0d9488",
    to: "#2dd4bf",
    accent: "#0d9488",
    soft: "#f0fdfa",
    editorialTitle: `More from ${title}`,
    editorialCopy: "Guides and inspiration from our Beauty Journal to help you choose with confidence.",
    Icon: Sparkles,
  };
}

const SORT_VALUES = ["featured", "price_asc", "price_desc", "rating"] as const;

const PRICE_RANGES: Record<string, { min?: number; max?: number }> = {
  under1000: { max: 1000 },
  "1000-2000": { min: 1000, max: 2000 },
  over2000: { min: 2000 },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const theme = themeForSlug(slug);
  return {
    title: `${theme.title} — Dew Mart BD`,
    description: theme.copy,
    openGraph: {
      type: "website",
      siteName: "Dew Mart BD",
      title: `${theme.title} — Dew Mart BD`,
      description: theme.copy,
    },
    twitter: {
      card: "summary_large_image",
      title: `${theme.title} — Dew Mart BD`,
      description: theme.copy,
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string; brand?: string; price?: string }>;
}) {
  const { slug } = await params;
  const { sort: rawSort, brand: rawBrand, price: rawPrice } = await searchParams;
  const theme = themeForSlug(slug);
  const { Icon } = theme;
  const sort = (SORT_VALUES as readonly string[]).includes(rawSort ?? "")
    ? (rawSort as string)
    : "featured";
  const brandParam = rawBrand?.trim() ? rawBrand.trim() : null;
  const priceKey =
    rawPrice && rawPrice in PRICE_RANGES ? rawPrice : "all";
  const priceRange = PRICE_RANGES[priceKey];
  const hasFilters = Boolean(brandParam || priceKey !== "all");

  const [apiItems, allItems] = await Promise.all([
    fetchProducts({
      category: slug,
      ...(sort !== "featured" ? { sort } : {}),
      ...(brandParam ? { brand: brandParam } : {}),
      ...(priceRange?.min !== undefined ? { min_price: priceRange.min } : {}),
      ...(priceRange?.max !== undefined ? { max_price: priceRange.max } : {}),
      per_page: 50,
    }),
    fetchProducts({ category: slug, per_page: 50 }),
  ]);
  const products = apiItems.map(mapApiProductToCatalog);
  const allProducts = allItems.map(mapApiProductToCatalog);

  const trending =
    products.length === 0
      ? (await fetchProducts({ per_page: 4 })).map(mapApiProductToCatalog)
      : [];

  const brands = Array.from(
    new Set(allProducts.map((p) => p.brand).filter(Boolean))
  );

  const buildFilterHref = (next: { brand?: string | null; price?: string | null }) => {
    const params = new URLSearchParams();
    if (sort !== "featured") params.set("sort", sort);
    const b = next.brand !== undefined ? next.brand : brandParam;
    if (b) params.set("brand", b);
    const pr = next.price !== undefined ? next.price : priceKey;
    if (pr && pr !== "all") params.set("price", pr);
    const qs = params.toString();
    return qs ? `/category/${slug}?${qs}` : `/category/${slug}`;
  };
  const preserveParams = (() => {
    const p = new URLSearchParams();
    if (brandParam) p.set("brand", brandParam);
    if (priceKey !== "all") p.set("price", priceKey);
    return p.toString();
  })();
  const minPrice = products.length
    ? Math.min(...products.map((p) => p.price))
    : null;

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://dewmartbd.com"
  ).replace(/\/$/, "");
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${theme.title} — Dew Mart BD`,
    description: theme.copy,
    url: `${siteUrl}/category/${slug}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.slice(0, 10).map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
        url: `${siteUrl}/product/${p.id}`,
      })),
    },
  };

  return (
    <div className="w-full bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <div className="mx-auto w-full max-w-7xl">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 px-4 py-4 text-sm text-zinc-500">
          <Link href="/" className="transition-colors hover:text-[#0d9488]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>Category</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-zinc-800">{theme.title}</span>
        </nav>

        {/* ── Minimal hero ─────────────────────────────────────── */}
        <section className="px-4">
          <div
            className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl px-5 py-4 text-white shadow-sm sm:px-6 sm:py-5"
            style={{
              backgroundImage: `linear-gradient(118deg, ${theme.from} 0%, ${theme.to} 130%)`,
            }}
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
              <Icon className="h-6 w-6" />
            </span>
            <div className="min-w-48 flex-1">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/75">
                {theme.eyebrow}
              </p>
              <h1 className="text-2xl font-black leading-tight tracking-tight sm:text-3xl">
                {theme.title}
              </h1>
              <p className="mt-0.5 line-clamp-2 max-w-xl text-sm text-white/85">
                {theme.copy}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                {products.length} product{products.length === 1 ? "" : "s"}
              </span>
              {brands.length > 0 && (
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                  {brands.length} brand{brands.length === 1 ? "" : "s"}
                </span>
              )}
              {minPrice !== null && (
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                  From ৳{minPrice.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </section>

        {/* ── Toolbar ──────────────────────────────────────────── */}
        <section id="products" className="scroll-mt-24 px-4 pt-6">
          <div className="flex flex-wrap items-center gap-3 border-y border-zinc-200 py-3.5">
            <h2 className="text-lg font-extrabold tracking-tight text-zinc-900">
              {theme.title} products
              <span className="ml-2 text-sm font-semibold text-zinc-400">
                {products.length} item{products.length === 1 ? "" : "s"}
              </span>
            </h2>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {brands.slice(0, 4).map((b) => {
                const bSlug = categorySlug(b);
                const active = brandParam === bSlug;
                return (
                  <Link
                    key={b}
                    href={buildFilterHref({ brand: active ? null : bSlug })}
                    className={
                      active
                        ? "rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white"
                        : "rounded-full bg-white px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-zinc-700 ring-1 ring-zinc-300 transition-all hover:ring-zinc-500"
                    }
                    style={active ? { backgroundColor: theme.accent } : undefined}
                  >
                    {b}
                  </Link>
                );
              })}
              <PriceFilterSelect
                pathname={`/category/${slug}`}
                value={priceKey}
                sort={sort}
                brand={brandParam ?? undefined}
              />
              <CategorySortSelect
                pathname={`/category/${slug}`}
                defaultValue={sort}
                preserveParams={preserveParams}
              />
              {hasFilters && (
                <Link
                  href={buildFilterHref({ brand: null, price: null })}
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  Clear filters
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* ── Grid / empty state ───────────────────────────────── */}
        <section className="px-4 pb-4 pt-6">
          {products.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div
              className="rounded-3xl border-2 border-dashed px-6 py-12 text-center"
              style={{ borderColor: theme.accent, backgroundColor: theme.soft }}
            >
              <PackageSearch
                className="mx-auto h-12 w-12"
                style={{ color: theme.accent }}
              />
              <h3 className="mt-4 text-xl font-extrabold text-zinc-900">
                {hasFilters
                  ? "No products match these filters"
                  : `${theme.title} products are on the way`}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-zinc-600">
                {hasFilters ? (
                  "Try a different brand or price range, or clear the filters to see everything."
                ) : (
                  <>
                    New authentic {theme.title.toLowerCase()} stock is being added
                    right now. Meanwhile, explore what&apos;s trending below.
                  </>
                )}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                {hasFilters ? (
                  <Link
                    href={buildFilterHref({ brand: null, price: null })}
                    className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-transform hover:-translate-y-0.5"
                    style={{ backgroundColor: theme.accent }}
                  >
                    Clear filters
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/best-deals"
                      className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-transform hover:-translate-y-0.5"
                      style={{ backgroundColor: theme.accent }}
                    >
                      View best deals <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/new-in"
                      className="inline-flex items-center rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-800 ring-1 ring-zinc-300 transition-colors hover:ring-zinc-500"
                    >
                      New arrivals
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </section>

        {/* ── Trending rail (empty categories only) ────────────── */}
        {products.length === 0 && trending.length > 0 && (
          <section className="px-4 pb-4 pt-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold tracking-tight text-zinc-900">
                Trending right now
              </h2>
              <Link
                href="/best-deals"
                className="inline-flex items-center gap-1 text-sm font-bold hover:underline"
                style={{ color: theme.accent }}
              >
                See all deals <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {trending.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* ── Editorial banner ─────────────────────────────────── */}
        <section className="px-4 pb-12 pt-4">
          <div
            className="relative overflow-hidden rounded-3xl px-5 py-8 text-white sm:px-8"
            style={{
              backgroundImage: `linear-gradient(115deg, ${theme.from} 0%, ${theme.to} 130%)`,
            }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -left-10 -top-20 h-56 w-56 rounded-full bg-white/15 blur-3xl"
            />
            <div className="relative flex flex-wrap items-center gap-5">
              <span className="hidden h-14 w-14 items-center justify-center rounded-2xl bg-white/20 sm:flex">
                <Icon className="h-7 w-7" />
              </span>
              <div className="min-w-56 flex-1">
                <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  {theme.editorialTitle}
                </h2>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-white/85">
                  {theme.editorialCopy}
                </p>
              </div>
              <Link
                href="/blogs"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-zinc-900 shadow-sm transition-transform hover:-translate-y-0.5"
              >
                Read the Beauty Journal <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
