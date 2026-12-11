"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import type { CatalogProduct } from "@/components/CatalogPageLayout";
import { fetchProduct, mapApiProductToCatalog } from "@/lib/api";
import { useWishlist } from "@/providers/WishlistProvider";
import { useCart } from "@/providers/CartProvider";
import { Check, HeartOff, ShoppingBag, Trash2 } from "lucide-react";

export default function WishlistPage() {
  const { ids, remove } = useWishlist();
  const { addItem } = useCart();

  const [apiProducts, setApiProducts] = useState<Record<string, CatalogProduct>>({});
  const [loadingMissing, setLoadingMissing] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  const missingIds = useMemo(
    () => ids.filter((id) => !apiProducts[id]),
    [ids, apiProducts]
  );

  // Fetch missing product IDs from backend API
  useEffect(() => {
    if (missingIds.length === 0) return;

    let isMounted = true;
    Promise.resolve()
      .then(() => {
        if (isMounted) setLoadingMissing(true);
        return Promise.allSettled(
          missingIds.map(async (id) => {
            const item = await fetchProduct(id);
            if (item) {
              return { id, product: mapApiProductToCatalog(item) };
            }
            return null;
          })
        );
      })
      .then((results) => {
        if (!isMounted) return;

        const newMap: Record<string, CatalogProduct> = {};
        results.forEach((res) => {
          if (res.status === "fulfilled" && res.value) {
            newMap[res.value.id] = res.value.product;
          }
        });

        if (Object.keys(newMap).length > 0) {
          setApiProducts((prev) => ({ ...prev, ...newMap }));
        }
        setLoadingMissing(false);
      });

    return () => {
      isMounted = false;
    };
  }, [missingIds]);

  // Assemble all resolved products in the order of ids
  const resolvedProducts = useMemo(() => {
    return ids
      .map((id) => apiProducts[id])
      .filter((p): p is CatalogProduct => Boolean(p));
  }, [ids, apiProducts]);

  const handleAddToCart = (product: CatalogProduct) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      oldPrice: product.oldPrice,
      color: product.color,
      colorName: product.colorName,
      src: product.src,
      size: product.sizes?.[0] || "Standard",
      qty: 1,
    });
    setAddedId(product.id);
    setTimeout(() => {
      setAddedId((current) => (current === product.id ? null : current));
    }, 2000);
  };

  return (
    <div className="w-full bg-white">
      <div className="mx-auto w-full max-w-7xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 border-b border-zinc-200 px-4 py-3.5 text-xs text-zinc-500 sm:text-sm">
        <Link href="/" className="transition-colors hover:text-[#0d9488]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-zinc-800">Wishlist</span>
      </nav>

      <div className="px-4 pb-16 pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-zinc-900 sm:text-3xl">
              My Wishlist
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Saved items you want to keep an eye on
            </p>
          </div>
          <p className="text-sm text-zinc-500">
            <b className="font-bold text-zinc-900">{ids.length}</b> {ids.length === 1 ? "item" : "items"} saved
          </p>
        </div>

        {ids.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-zinc-200 bg-[#f7f8fc] p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
              <HeartOff className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-zinc-900">
              Your Wishlist is Empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">
              Explore our latest arrivals and save items you love by tapping the heart icon on any product.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/new-in"
                className="rounded-md bg-[#0d9488] px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Browse New Arrivals
              </Link>
              <Link
                href="/best-deals"
                className="rounded-md border border-[#0d9488] px-6 py-2.5 text-sm font-semibold text-[#0d9488] transition-colors hover:bg-[#0d9488] hover:text-white"
              >
                View Best Deals
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {resolvedProducts.map((product) => {
                const isAdded = addedId === product.id;

                return (
                  <div
                    key={product.id}
                    className="flex flex-col gap-2"
                  >
                    <div className="relative">
                      {/* Standard product card visual */}
                      <ProductCard product={product} />

                      {/* Remove from wishlist button */}
                      <button
                        type="button"
                        onClick={() => remove(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        title="Remove from wishlist"
                        className="absolute right-2.5 top-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-zinc-500 shadow-md backdrop-blur-xs transition-colors hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Quick Move to Cart action */}
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className={`flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold tracking-wide transition-colors ${
                        isAdded
                          ? "bg-emerald-600 text-white"
                          : "bg-[#0d9488] text-white hover:bg-[#0e3f7a]"
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="h-4 w-4" />
                          ADDED TO CART
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-4 w-4" />
                          MOVE TO CART
                        </>
                      )}
                    </button>
                  </div>
                );
              })}

              {/* Skeleton placeholders while fetching any missing API products */}
              {loadingMissing &&
                Array.from({ length: Math.max(1, missingIds.length) }).map((_, idx) => (
                  <div
                    key={`skeleton-${idx}`}
                    className="flex animate-pulse flex-col overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50"
                  >
                    <div className="aspect-[4/5] bg-zinc-200" />
                    <div className="space-y-2 p-4">
                      <div className="h-4 w-24 rounded bg-zinc-200" />
                      <div className="h-3 w-16 rounded bg-zinc-200" />
                      <div className="h-4 w-full rounded bg-zinc-200" />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
