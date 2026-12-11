"use client";

import MobileMenu from "@/components/MobileMenu";
import { navLinks } from "@/lib/navigation";
import { categoryHasProducts } from "@/lib/categories";
import { useCart } from "@/providers/CartProvider";
import { useWishlist } from "@/providers/WishlistProvider";
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FolderTree,
  Heart,
  Search,
  ShoppingBag,
  TrendingUp,
  Truck,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CatalogProduct } from "@/components/CatalogPageLayout";
import {
  FALLBACK_PRODUCT_IMAGE,
  fetchBrandsApi,
  fetchProducts,
  mapApiProductToCatalog,
  resolveMediaUrl,
  type ApiBrand,
  type ApiCategory,
} from "@/lib/api";

const POPULAR_SEARCHES = ["serum", "sunscreen", "niacinamide", "ceramide", "lipstick"];
const RECENT_SEARCHES_KEY = "dewmart-recent-searches";

function SearchForm({
  className = "",
  inputId,
  categories = [],
}: {
  className?: string;
  inputId?: string;
  categories?: ApiCategory[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [apiMatches, setApiMatches] = useState<CatalogProduct[]>([]);
  const [brands, setBrands] = useState<ApiBrand[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((t) => typeof t === "string") : [];
    } catch {
      return [];
    }
  });
  const containerRef = useRef<HTMLDivElement>(null);

  const trimmed = query.trim().toLowerCase();

  useEffect(() => {
    fetchBrandsApi()
      .then(setBrands)
      .catch(() => undefined);
  }, []);

  // Debounced API search to fetch latest DB products
  useEffect(() => {
    if (!trimmed) return;

    const timer = setTimeout(() => {
      fetchProducts({ search: trimmed, per_page: 6 })
        .then((items) => {
          if (Array.isArray(items)) {
            setApiMatches(items.map(mapApiProductToCatalog));
          }
        })
        .catch(() => undefined);
    }, 250);

    return () => clearTimeout(timer);
  }, [trimmed]);

  const matches = useMemo(
    () => (trimmed ? apiMatches.slice(0, 6) : []),
    [trimmed, apiMatches]
  );

  const categoryMatches = useMemo(
    () =>
      trimmed
        ? categories.filter((c) => c.name.toLowerCase().includes(trimmed)).slice(0, 3)
        : [],
    [trimmed, categories]
  );

  const brandMatches = useMemo(
    () =>
      trimmed
        ? brands.filter((b) => b.name.toLowerCase().includes(trimmed)).slice(0, 3)
        : [],
    [trimmed, brands]
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (searchTerm: string) => {
    const term = searchTerm.trim();
    if (!term) return;
    try {
      const next = [
        term,
        ...recentSearches.filter((t) => t.toLowerCase() !== term.toLowerCase()),
      ].slice(0, 5);
      setRecentSearches(next);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    } catch {
      // storage blocked/full — search still works
    }
    setIsOpen(false);
    router.push(`/search?q=${encodeURIComponent(term)}`);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="flex w-full items-center">
        <div className="relative flex-1">
          <input
            type="text"
            name="q"
            id={inputId}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Search skincare, makeup, brands..."
            className="h-9 w-full rounded-l-md border-2 border-[#0d9488] px-3 pr-8 text-sm text-zinc-800 outline-none placeholder:text-zinc-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setIsOpen(false);
              }}
              aria-label="Clear search query"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          aria-label="Search"
          className="flex h-9 w-10 shrink-0 items-center justify-center rounded-r-md bg-[#0d9488] text-white transition-opacity hover:opacity-90 cursor-pointer"
        >
          <Search className="h-4 w-4" />
        </button>
      </form>

      {/* Live search suggestions dropdown */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-96 overflow-y-auto rounded-lg border border-zinc-200 bg-white p-2 shadow-xl">
          {trimmed ? (
            <div className="flex flex-col gap-1">
              {matches.length > 0 ? (
                <>
                  <span className="px-2 py-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Products ({matches.length})
                  </span>
                  {matches.map((product) => (
                    <Link
                      key={product.id}
                      href={`/product/${product.id}`}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-zinc-50"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-zinc-100">
                        <Image
                          src={product.src}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-sm font-semibold text-zinc-900">
                          {product.name}
                        </span>
                        <span className="text-xs text-zinc-500">{product.category}</span>
                      </div>
                      <span className="text-sm font-extrabold text-[#0d9488]">
                        ৳ {product.price}
                      </span>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleSearch(query)}
                    className="mt-1 flex w-full items-center justify-center rounded-md bg-[#0d9488]/10 py-2 text-xs font-bold text-[#0d9488] transition-colors hover:bg-[#0d9488] hover:text-white"
                  >
                    View all results for &quot;{query}&quot;
                  </button>
                </>
              ) : (
                <div className="p-4 text-center">
                  <p className="text-sm font-medium text-zinc-700">
                    No products found for &quot;{query}&quot;
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSearch(query)}
                    className="mt-2 text-xs font-semibold text-[#0d9488] underline"
                  >
                    Search all catalog anyway
                  </button>
                </div>
              )}

              {categoryMatches.length > 0 && (
                <>
                  <span className="mt-2 px-2 py-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Categories
                  </span>
                  {categoryMatches.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-zinc-50"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f0fdfa] text-[#0d9488]">
                        <FolderTree className="h-4.5 w-4.5" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-zinc-900">
                        {cat.name}
                      </span>
                      <span className="text-[11px] font-bold text-zinc-400">Category</span>
                    </Link>
                  ))}
                </>
              )}

              {brandMatches.length > 0 && (
                <>
                  <span className="mt-2 flex items-center gap-1.5 px-2 py-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <Award className="h-3.5 w-3.5" /> Brands
                  </span>
                  {brandMatches.map((brand) => {
                    const logoUrl = resolveMediaUrl(brand.logo);
                    return (
                      <Link
                        key={brand.slug}
                        href={`/brands/${brand.slug}`}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-zinc-50"
                      >
                        <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                          {logoUrl ? (
                            <Image
                              src={logoUrl}
                              alt={`${brand.name} logo`}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex h-full items-center justify-center bg-teal-50 text-[10px] font-black text-[#0f766e]">
                              {brand.name.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-zinc-900">
                          {brand.name}
                        </span>
                        {typeof brand.products_count === "number" && (
                          <span className="text-[11px] font-bold text-zinc-400">
                            {brand.products_count} product{brand.products_count === 1 ? "" : "s"}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </>
              )}
            </div>
          ) : (
            <div className="p-2">
              {recentSearches.length > 0 && (
                <div className="mb-2">
                  <div className="flex items-center justify-between px-2 py-1">
                    <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      <Clock className="h-3.5 w-3.5" /> Recent searches
                    </span>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="text-[11px] font-bold text-zinc-400 hover:text-red-600"
                    >
                      Clear
                    </button>
                  </div>
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleSearch(term)}
                      className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm text-zinc-800 transition-colors hover:bg-zinc-50"
                    >
                      <Clock className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      <span className="min-w-0 flex-1 truncate">{term}</span>
                    </button>
                  ))}
                </div>
              )}
              <div>
                <span className="flex items-center gap-1.5 px-2 py-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <TrendingUp className="h-3.5 w-3.5" /> Popular right now
                </span>
                <div className="flex flex-wrap gap-1.5 px-2 pb-1 pt-1">
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleSearch(term)}
                      className="rounded-full bg-[#f0fdfa] px-3 py-1 text-xs font-bold text-[#0f766e] ring-1 ring-teal-100 transition-all hover:ring-[#0d9488]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function IconBadge({ count, pulse = false }: { count: number; pulse?: boolean }) {
  return (
    <span
      className={`absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0d9488] px-1 text-[10px] font-bold text-white transition-transform ${
        pulse ? "animate-cart-badge-pop ring-2 ring-emerald-300" : ""
      }`}
    >
      {count}
    </span>
  );
}

import { useSettings } from "@/providers/SettingsProvider";
import { fetchCategories } from "@/lib/api";

export default function Navbar({
  categories: propCategories,
}: {
  categories?: ApiCategory[];
} = {}) {
  const [fetchedCategories, setFetchedCategories] = useState<ApiCategory[]>([]);
  const categories = (
    propCategories && propCategories.length > 0 ? propCategories : fetchedCategories
  ).filter(categoryHasProducts);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const { count, openDrawer, lastAdded } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { settings } = useSettings();
  const pathname = usePathname();
  const catNavRef = useRef<HTMLElement>(null);
  const [navOffset, setNavOffset] = useState(0);
  const [cartShaking, setCartShaking] = useState(false);

  useEffect(() => {
    if (!lastAdded?.timestamp) return;
    setCartShaking(true);
    const timer = setTimeout(() => setCartShaking(false), 680);
    return () => clearTimeout(timer);
  }, [lastAdded?.timestamp]);

  const barItems = useMemo(() => {
    const promoItems = (
      settings.navigation_menu && settings.navigation_menu.length > 0
        ? settings.navigation_menu
        : navLinks.slice(0, 5)
    ).map((link) => ({
      key: `nav-${link.href}`,
      label: link.label,
      href: link.href,
      highlight: Boolean(link.highlight),
    }));

    const catList = (
      categories.length > 0 ? categories : []
    ).map((cat) => ({
      key: `cat-${cat.slug}`,
      label: cat.name,
      href: `/category/${cat.slug}`,
      highlight: false,
    }));

    const combined = [...promoItems, ...catList];
    if (combined.length === 0) return [];
    const safeOffset = ((navOffset % combined.length) + combined.length) % combined.length;
    return [...combined.slice(safeOffset), ...combined.slice(0, safeOffset)];
  }, [settings.navigation_menu, categories, navOffset]);

  const scrollCategories = (dir: 1 | -1) => {
    const el = catNavRef.current;
    if (!el) return;

    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll > 2) {
      if (dir === 1 && el.scrollLeft >= maxScroll - 2) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else if (dir === -1 && el.scrollLeft <= 2) {
        el.scrollTo({ left: maxScroll, behavior: "smooth" });
      } else {
        el.scrollTo({ left: el.scrollLeft + dir * 220, behavior: "smooth" });
      }
      return;
    }

    if (barItems.length > 1) {
      setNavOffset((prev) => (prev + dir + barItems.length) % barItems.length);
    }
  };

  useEffect(() => {
    if (propCategories && propCategories.length > 0) return;
    fetchCategories().then((cats) => {
      if (cats && cats.length > 0) setFetchedCategories(cats);
    });
  }, [propCategories]);

  return (
    <header className="sticky top-0 z-50 w-full bg-white shadow-xs">
      {showAnnouncement && settings.announcement_bar && (
        <div className="relative flex items-center justify-center bg-[#0f766e] px-8 py-1 text-center text-[11px] font-semibold tracking-wide text-white">
          <span>{settings.announcement_bar}</span>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      <div className="mx-auto flex h-12 w-full max-w-7xl items-center gap-3 px-4 sm:h-14 md:gap-8">
        <Link
          href="/"
          aria-label={settings.store_name || "Dew Mart BD"}
          className="flex shrink-0 flex-col leading-none"
        >
          <span className="inline-flex items-baseline text-xl font-extrabold tracking-tight sm:text-2xl">
            <span className="text-[#1e293b]">Dew</span>
            <span className="ml-1 text-[#0d9488]">Mart BD</span>
          </span>
          <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
            {settings.store_tagline || "authentic beauty & skincare"}
          </span>
        </Link>

        <SearchForm className="mx-auto hidden md:flex md:max-w-[28rem] md:flex-1" categories={categories} />

        <div className="ml-auto flex items-center gap-3.5 sm:gap-4 md:gap-5">
          <button
            type="button"
            aria-label="Search"
            onClick={() => {
              const input = document.getElementById("mobile-search");
              input?.scrollIntoView({ block: "center", behavior: "smooth" });
              input?.focus();
            }}
            className="text-[#0d9488] md:hidden cursor-pointer"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link href="/wishlist" aria-label="Wishlist" className="relative text-[#0d9488]">
            <Heart className="h-5 w-5 sm:h-6 sm:w-6" />
            <IconBadge count={wishlistCount} />
          </Link>

          <div className="relative">
            <button
              id="navbar-cart-button"
              type="button"
              onClick={openDrawer}
              aria-label="Open Shopping Bag"
              className={`relative flex items-center gap-1.5 text-[#0d9488] cursor-pointer ${
                cartShaking ? "animate-cart-shake" : ""
              }`}
            >
              <span className="relative">
                {cartShaking && (
                  <span className="pointer-events-none absolute -inset-1.5 rounded-full bg-emerald-400/35 animate-ping" />
                )}
                <ShoppingBag className="h-5 w-5 sm:h-6 sm:w-6" />
                <IconBadge count={count} pulse={cartShaking} />
              </span>
            </button>

            {lastAdded && (
              <div className="animate-added-toast pointer-events-auto absolute right-0 top-full z-[70] mt-3 w-64 rounded-2xl border border-teal-100 bg-white p-3 shadow-xl ring-1 ring-black/5">
                <div className="flex items-center gap-2.5">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
                    <Image
                      src={resolveMediaUrl(lastAdded.src) || FALLBACK_PRODUCT_IMAGE}
                      alt={lastAdded.name}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                      <Check className="h-3.5 w-3.5 shrink-0" />
                      Added to Bag
                    </p>
                    <p className="truncate text-xs font-semibold text-zinc-900">
                      {lastAdded.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openDrawer}
                    className="shrink-0 rounded-lg bg-[#f0fdfa] px-2.5 py-1.5 text-[11px] font-bold text-[#0d9488] hover:bg-[#0d9488] hover:text-white transition-colors cursor-pointer"
                  >
                    View
                  </button>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/account"
            aria-label="Login or register"
            className="flex items-center gap-2 text-[#0d9488] transition-opacity hover:opacity-80"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-300 sm:h-9 sm:w-9">
              <User className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <span className="hidden flex-col text-xs font-semibold leading-tight sm:flex">
         
            </span>
          </Link>
        </div>
      </div>

      <div className="px-4 pb-3 md:hidden">
        <SearchForm inputId="mobile-search" categories={categories} />
      </div>

      <div className="border-y border-zinc-200 bg-white">
        <div className="mx-auto flex h-10 w-full max-w-7xl items-center gap-3 px-4 sm:gap-4">
          <button
            type="button"
            aria-label="Scroll categories left"
            onClick={() => scrollCategories(-1)}
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-[#0d9488] hover:text-[#0d9488] lg:flex cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <nav
            ref={catNavRef}
            onWheel={(e) => {
              if (
                Math.abs(e.deltaY) > Math.abs(e.deltaX) &&
                e.currentTarget.scrollWidth > e.currentTarget.clientWidth
              ) {
                e.preventDefault();
                e.currentTarget.scrollLeft += e.deltaY;
              }
            }}
            className="flex min-w-0 flex-1 items-center justify-start gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden xl:gap-5"
          >
            {barItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`shrink-0 whitespace-nowrap text-[13px] transition-colors hover:text-[#0d9488] xl:text-sm ${
                    item.key.startsWith("cat-") ? "max-lg:order-first" : ""
                  } ${
                    active
                      ? "font-bold text-[#0d9488] underline underline-offset-4"
                      : item.highlight
                        ? "rounded-md border border-teal-200 bg-[#f0fdfa] px-2.5 py-1 font-bold text-[#0f766e]"
                        : "font-medium text-zinc-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            aria-label="Scroll categories right"
            onClick={() => scrollCategories(1)}
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-[#0d9488] hover:text-[#0d9488] lg:flex cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="ml-auto hidden shrink-0 items-center gap-5 border-l border-zinc-200 pl-4 text-xs font-semibold text-[#0d9488] sm:text-sm lg:flex">
            <Link href="/order-tracking" className="flex items-center gap-1.5">
              <Truck className="h-4 w-4" />
              Order Tracking
            </Link>
          </div>

          <MobileMenu
            categories={categories}
            navItems={settings.navigation_menu && settings.navigation_menu.length > 0 ? settings.navigation_menu : undefined}
          />
        </div>
      </div>
    </header>
  );
}
