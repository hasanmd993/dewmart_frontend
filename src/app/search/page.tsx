import type { CatalogProduct } from "@/components/CatalogPageLayout";
import { ProductCard } from "@/components/ProductCard";
import { fetchProducts, mapApiProductToCatalog } from "@/lib/api";
import { Search, SearchX } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Search — Dew Mart BD",
  description:
    "Search Dew Mart BD for authentic skincare, serum, sunscreen, cleanser, makeup, fragrance and personal care.",
};

const suggestions = ["Serum", "Sunscreen", "Cleanser", "Moisturizer", "Lipstick", "Toner", "Face Wash", "Perfume"];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();

  // 1. Live database search API (or browse latest when query is empty)
  const apiItems = query
    ? await fetchProducts({ search: query, per_page: 50 })
    : await fetchProducts({ per_page: 40 });
  const apiProducts = apiItems.map(mapApiProductToCatalog);

  const results: CatalogProduct[] = apiProducts;

  return (
    <div className="w-full bg-white">
      <div className="mx-auto w-full max-w-7xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 px-4 py-4 text-sm text-zinc-500">
        <Link href="/" className="transition-colors hover:text-[#0d9488]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-zinc-800">Search</span>
      </nav>

      <div className="px-4 pb-10">
        {/* Search box */}
        <form action="/search" method="GET" className="flex max-w-xl items-center">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="I'm shopping for ..."
            className="h-11 w-full min-w-0 rounded-l-md border-2 border-[#0d9488] px-4 text-sm text-zinc-800 outline-none placeholder:text-zinc-400"
          />
          <button
            type="submit"
            aria-label="Search"
            className="flex h-11 w-12 shrink-0 items-center justify-center rounded-r-md bg-[#0d9488] text-white transition-opacity hover:opacity-90 cursor-pointer"
          >
            <Search className="h-5 w-5" />
          </button>
        </form>

        {/* Quick Concern / Routine Filter Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            Concerns:
          </span>
          {[
            { label: "Acne & Pores", q: "acne" },
            { label: "Brightening", q: "niacinamide" },
            { label: "Hydration", q: "hydrating" },
            { label: "Sun Protection", q: "sunscreen" },
            { label: "Barrier Repair", q: "ceramide" },
            { label: "Hair Care", q: "hair" },
          ].map((chip) => {
            const isSelected = query.toLowerCase() === chip.q;
            return (
              <Link
                key={chip.q}
                href={`/search?q=${encodeURIComponent(chip.q)}`}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  isSelected
                    ? "border-[#0d9488] bg-[#0d9488] text-white"
                    : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-[#0d9488] hover:text-[#0d9488]"
                }`}
              >
                {chip.label}
              </Link>
            );
          })}
        </div>

        {query ? (
          <p className="mt-5 text-sm text-zinc-500">
            <b className="text-zinc-900">{results.length}</b> result
            {results.length === 1 ? "" : "s"} for{" "}
            <b className="text-zinc-900">&quot;{query}&quot;</b>
          </p>
        ) : (
          <p className="mt-5 text-sm text-zinc-500">
            Search for skincare, makeup, brands, or categories —{" "}
            <b className="text-zinc-900">{results.length}</b> products available.
          </p>
        )}

        {/* Results */}
        {results.length > 0 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {query && results.length === 0 && (
          <div className="mt-6 rounded-2xl border border-zinc-200 bg-[#f7f8fc] p-8 text-center">
            <SearchX className="mx-auto h-10 w-10 text-zinc-400" />
            <h1 className="mt-4 text-lg font-bold text-zinc-900">
              No products found for &quot;{query}&quot;
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Check spelling or try these popular categories:
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {suggestions.map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-[#0d9488]/30 bg-white px-4 py-1.5 text-sm font-semibold text-[#0d9488] transition-colors hover:bg-[#0d9488] hover:text-white"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Browse all (no query) */}
        {!query && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
