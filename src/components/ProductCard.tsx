"use client";

import type { CatalogProduct } from "@/components/CatalogPageLayout";
import { FALLBACK_PRODUCT_IMAGE } from "@/lib/api";
import { useCart } from "@/providers/CartProvider";
import { useWishlist } from "@/providers/WishlistProvider";
import { Heart, ShoppingBag, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export type EnhancedProduct = CatalogProduct & {
  ratingAvg?: number;
  ratingCount?: number;
};

export function ProductCard({ product }: { product: EnhancedProduct }) {
  const { addItem } = useCart();
  const { has: isWishlisted, toggle: toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product.id);
  const variants = product.variants && product.variants.length > 0 ? product.variants : [];
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const activeVariant = variants[selectedVariantIdx];
  const displayPrice =
    activeVariant?.price && activeVariant.price > 0
      ? Number(activeVariant.price)
      : product.price;
  const effectiveStock = activeVariant?.stock_quantity ?? product.stockQuantity;
  const lowStockThreshold = product.lowStockThreshold ?? 5;
  const isLowStock =
    typeof effectiveStock === "number" &&
    effectiveStock > 0 &&
    effectiveStock <= lowStockThreshold;
  const activeSizeLabel = activeVariant
    ? activeVariant.option_values?.size ||
      activeVariant.option_values?.volume ||
      Object.values(activeVariant.option_values || {})[0] ||
      product.sizes?.[0] ||
      "Standard"
    : product.sizes?.[0] || "Standard";

  const discountPct =
    product.oldPrice && product.oldPrice > displayPrice
      ? Math.round(((product.oldPrice - displayPrice) / product.oldPrice) * 100)
      : 0;

  const handleAddToBag = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: product.id,
      variantId: activeVariant?.id,
      maxStock: activeVariant?.stock_quantity ?? product.stockQuantity,
      name: product.name,
      price: displayPrice,
      oldPrice: product.oldPrice,
      color: product.color || "#0d9488",
      colorName: product.colorName,
      src: product.src || FALLBACK_PRODUCT_IMAGE,
      size: activeSizeLabel,
      qty: 1,
    });
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all hover:border-[#0d9488] hover:shadow-md">
      <Link href={`/product/${product.id}`} className="relative aspect-[4/5] bg-zinc-50">
        <Image
          src={product.src || FALLBACK_PRODUCT_IMAGE}
          alt={product.name}
          fill
          sizes="(min-width: 1280px) 22vw, (min-width: 640px) 32vw, (min-width: 400px) 45vw, 90vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top-left discount or badge pill */}
        {discountPct > 0 ? (
          <span className="absolute left-2 top-2 rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
            -{discountPct}%
          </span>
        ) : product.badge ? (
          <span className="absolute left-2 top-2 rounded-md bg-[#0d9488] px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
            {product.badge}
          </span>
        ) : null}

        {/* Top-right Wishlist Heart */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-xs backdrop-blur-xs transition-colors cursor-pointer ${
            wishlisted ? "text-rose-500" : "text-zinc-500 hover:text-rose-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-2 p-3.5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-[#0f766e]">
              {product.brand || product.category}
            </span>
            {typeof product.ratingAvg === "number" && product.ratingAvg > 0 && (
              <span className="flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-amber-500">
                <Star className="h-3 w-3 fill-current" />
                {product.ratingAvg.toFixed(1)}
                {product.ratingCount ? (
                  <span className="text-zinc-400">({product.ratingCount})</span>
                ) : null}
              </span>
            )}
          </div>

          <Link
            href={`/product/${product.id}`}
            className="line-clamp-2 text-sm font-medium leading-snug text-zinc-800 transition-colors group-hover:text-[#0d9488]"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          {variants.length > 1 && (
            <div className="flex flex-wrap gap-1">
              {variants.slice(0, 3).map((v, i) => {
                const label =
                  v.option_values?.size ||
                  v.option_values?.volume ||
                  Object.values(v.option_values || {})[0] ||
                  `#${i + 1}`;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedVariantIdx(i);
                    }}
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-bold transition-colors cursor-pointer ${
                      i === selectedVariantIdx
                        ? "border-[#0d9488] bg-[#f0fdfa] text-[#0f766e]"
                        : "border-zinc-200 text-zinc-600 hover:border-[#0d9488]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-base font-extrabold text-zinc-900">
              ৳ {displayPrice.toLocaleString()}
            </span>
            {product.oldPrice && product.oldPrice > displayPrice && (
              <span className="text-xs font-medium text-zinc-400 line-through">
                ৳ {product.oldPrice.toLocaleString()}
              </span>
            )}
          </div>
          {isLowStock && (
            <p className="text-[11px] font-bold text-amber-600">
              Only {effectiveStock} left in stock
            </p>
          )}

          <button
            type="button"
            onClick={handleAddToBag}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#0d9488] bg-[#f0fdfa] py-2 text-xs font-bold text-[#0f766e] transition-colors hover:bg-[#0d9488] hover:text-white cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add to Bag
          </button>
        </div>
      </div>
    </div>
  );
}
