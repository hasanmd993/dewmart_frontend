"use client";

import { useCart } from "@/providers/CartProvider";
import { useSettings } from "@/providers/SettingsProvider";
import { FALLBACK_PRODUCT_IMAGE, fetchProducts, mapApiProductToCatalog, resolveMediaUrl } from "@/lib/api";
import type { CatalogProduct } from "@/components/CatalogPageLayout";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CartDrawer() {
  const { items, count, subtotal, isDrawerOpen, closeDrawer, addItem, setQty, removeItem } =
    useCart();
  const { settings, currency } = useSettings();
  const [upsells, setUpsells] = useState<CatalogProduct[]>([]);

  useEffect(() => {
    if (!isDrawerOpen || upsells.length > 0) return;
    fetchProducts({ max_price: 700, per_page: 4 }).then((list) => {
      if (Array.isArray(list) && list.length > 0) {
        setUpsells(list.map(mapApiProductToCatalog));
      }
    });
  }, [isDrawerOpen, upsells.length]);

  const freeShippingThreshold = settings.free_shipping_threshold ?? 1000;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(
    100,
    Math.round((subtotal / Math.max(1, freeShippingThreshold)) * 100)
  );

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px] transition-opacity"
        onClick={closeDrawer}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#0d9488]" />
            <h2 className="text-base font-extrabold text-zinc-900">
              Shopping Bag ({count})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close bag"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="border-b border-zinc-100 bg-[#f0fdfa] px-5 py-3">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-zinc-700">
            <Truck className="h-4 w-4 shrink-0 text-[#0d9488]" />
            {remainingForFreeShipping > 0 ? (
              <span>
                Add{" "}
                <strong className="text-[#0f766e]">
                  {currency} {remainingForFreeShipping.toLocaleString()}
                </strong>{" "}
                more for <strong>FREE Delivery</strong>
              </span>
            ) : (
              <span className="text-[#0f766e]">
                Congrats! You unlocked <strong>FREE Nationwide Delivery</strong>
              </span>
            )}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-teal-100">
            <div
              className="h-full rounded-full bg-[#0d9488] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#f0fdfa] text-[#0d9488]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="text-base font-bold text-zinc-900">
                Your Shopping Bag is Empty
              </p>
              <p className="mt-1 max-w-xs text-xs text-zinc-500">
                Explore authentic skincare, makeup, and personal care favorites at{" "}
                {settings.store_name || "Dew Mart BD"}.
              </p>
              <Link
                href="/best-deals"
                onClick={closeDrawer}
                className="mt-5 rounded-lg bg-[#0d9488] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#0f766e]"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-zinc-100">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3.5 py-3.5">
                  <Link
                    href={`/product/${item.id}`}
                    onClick={closeDrawer}
                    className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50"
                  >
                    <Image
                      src={resolveMediaUrl(item.src) || FALLBACK_PRODUCT_IMAGE}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.id}`}
                        onClick={closeDrawer}
                        className="line-clamp-2 text-xs font-semibold leading-snug text-zinc-900 hover:text-[#0d9488]"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-zinc-400 transition-colors hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {item.size && item.size !== "FREE SIZE" && (
                      <span className="text-[11px] text-zinc-500">
                        Variant: {item.size}
                      </span>
                    )}

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-md border border-zinc-200">
                        <button
                          type="button"
                          onClick={() =>
                            item.qty > 1
                              ? setQty(item.key, item.qty - 1)
                              : removeItem(item.key)
                          }
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-zinc-900">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(item.key, item.qty + 1)}
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-extrabold text-zinc-900">
                          {currency} {(item.price * item.qty).toLocaleString()}
                        </span>
                        {item.oldPrice && item.oldPrice > item.price && (
                          <span className="ml-1.5 text-[11px] text-zinc-400 line-through">
                            {currency} {(item.oldPrice * item.qty).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Budget Upsell Picks inside Bag */}
          {items.length > 0 && upsells.length > 0 && (() => {
            const inCartIds = new Set(items.map((i) => i.id));
            const suggestions = upsells.filter((u) => !inCartIds.has(u.id)).slice(0, 2);
            if (suggestions.length === 0) return null;
            return (
              <div className="mt-4 border-t border-zinc-100 pt-4">
                <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  Complete Your Routine
                </p>
                <div className="space-y-2">
                  {suggestions.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-2.5 rounded-lg border border-zinc-200 bg-zinc-50/70 p-2"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-white">
                          <Image src={u.src} alt={u.name} fill sizes="40px" className="object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-zinc-800">{u.name}</p>
                          <p className="text-xs font-bold text-[#0d9488]">
                            {currency} {u.price.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          addItem({
                            id: u.id,
                            name: u.name,
                            price: u.price,
                            oldPrice: u.oldPrice,
                            color: u.color,
                            src: u.src,
                            size: u.sizes?.[0] || "Standard",
                            qty: 1,
                          })
                        }
                        className="shrink-0 rounded-md bg-[#0d9488] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#0f766e] cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-zinc-200 bg-zinc-50 px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-600">Subtotal</span>
              <span className="text-lg font-extrabold text-zinc-900">
                {currency} {subtotal.toLocaleString()}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="flex items-center justify-center rounded-lg border border-[#0d9488] bg-white py-2.5 text-xs font-bold text-[#0d9488] transition-colors hover:bg-[#f0fdfa]"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="flex items-center justify-center rounded-lg bg-[#0d9488] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0f766e]"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
