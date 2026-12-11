"use client";

import { navLinks } from "@/lib/navigation";
import { useSmoothScroll } from "@/providers/SmoothScrollProvider";
import { ChevronDown, MapPin, Menu, ShoppingCart, SlidersHorizontal, Truck, User, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import type { ApiCategory } from "@/lib/api";

export default function MobileMenu({
  categories,
  navItems,
}: {
  categories?: ApiCategory[];
  navItems?: Array<{ label: string; href: string }>;
} = {}) {
  const [open, setOpen] = useState(false);
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
  const lenisRef = useSmoothScroll();

  const close = useCallback(() => setOpen(false), []);

  const toggleCategory = (slug: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setExpandedCats((prev) => ({
      ...prev,
      [slug]: !prev[slug],
    }));
  };

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const lenis = lenisRef?.current;
    lenis?.stop();

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      lenis?.start();
    };
  }, [open, close, lenisRef]);

  const promoItems = navItems && navItems.length > 0 ? navItems : navLinks.slice(0, 5);

  const categoryItems =
    categories && categories.length > 0
      ? categories
      : [
          { id: 1, name: "Skincare", slug: "skincare" },
          { id: 2, name: "Makeup", slug: "makeup" },
          { id: 3, name: "Haircare", slug: "haircare" },
          { id: 4, name: "Sunscreen & SPF", slug: "sunscreen-spf" },
        ];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="ml-auto flex h-9 w-9 items-center justify-center text-[#0d9488] lg:hidden cursor-pointer"
      >
        <Menu className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-[70]">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={close}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 px-4">
              <span className="text-lg font-extrabold text-[#0d9488]">Dew Mart BD</span>
              <button
                type="button"
                onClick={close}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center text-zinc-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-2" data-lenis-prevent>
              {/* Promo navigation items */}
              {promoItems.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  className="block px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-[#0d9488]"
                >
                  {link.label}
                </Link>
              ))}

              <hr className="my-2 border-zinc-200" />

              {/* Department categories with dynamic subcategories */}
              <div className="px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Departments
              </div>

              {categoryItems.map((cat) => {
                const hasSubs = cat.children && cat.children.length > 0;
                const isExpanded = !!expandedCats[cat.slug];

                return (
                  <div key={cat.slug} className="border-b border-zinc-100 last:border-none">
                    <div className="flex items-center justify-between hover:bg-zinc-50">
                      <Link
                        href={`/${cat.slug}`}
                        onClick={close}
                        className="flex-1 px-4 py-2.5 text-sm font-bold text-zinc-800 transition-colors hover:text-[#0d9488]"
                      >
                        {cat.name}
                      </Link>

                      {hasSubs && (
                        <button
                          type="button"
                          onClick={(e) => toggleCategory(cat.slug, e)}
                          className="px-4 py-2.5 text-zinc-400 hover:text-zinc-700 transition-colors"
                          aria-label={`Toggle ${cat.name} subcategories`}
                        >
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${
                              isExpanded ? "rotate-180 text-[#0d9488]" : ""
                            }`}
                          />
                        </button>
                      )}
                    </div>

                    {/* Subcategories list */}
                    {hasSubs && isExpanded && (
                      <div className="bg-zinc-50/70 py-1.5 pl-6 pr-4 space-y-1">
                        {cat.children!.map((child) => (
                          <Link
                            key={child.slug}
                            href={`/category/${child.slug}`}
                            onClick={close}
                            className="block py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:text-[#0d9488]"
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <hr className="my-2 border-zinc-200" />

              <Link
                href="/order-tracking"
                onClick={close}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-[#0d9488]"
              >
                <Truck className="h-4 w-4" />
                Order Tracking
              </Link>
              <Link
                href="/outlets"
                onClick={close}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-[#0d9488]"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Outlets
              </Link>
              <Link
                href="/stores"
                onClick={close}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-[#0d9488]"
              >
                <MapPin className="h-4 w-4" />
                Store Locations
              </Link>
            </nav>

            <div className="shrink-0 border-t border-zinc-200 p-4">
              <Link
                href="/account"
                onClick={close}
                className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#0d9488] text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                <User className="h-4 w-4" />
                Login / Register
              </Link>
              <Link
                href="/cart"
                onClick={close}
                className="mt-2 flex h-10 items-center justify-center gap-2 rounded-md border border-[#0d9488] text-sm font-semibold text-[#0d9488] transition-colors hover:bg-[#0d9488] hover:text-white"
              >
                <ShoppingCart className="h-4 w-4" />
                View Cart
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
