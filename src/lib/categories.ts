import type { ApiCategory } from "@/lib/api";

/** True when the category (or any child) has at least one published product. */
export function categoryHasProducts(cat: ApiCategory): boolean {
  if ((cat.products_count ?? 0) > 0) return true;
  return (cat.children ?? []).some((c) => (c.products_count ?? 0) > 0);
}

export function categorySlug(label: string) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function categoryHref(label: string) {
  return `/category/${categorySlug(label)}`;
}
