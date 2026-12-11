"use client";

import { useRouter } from "next/navigation";

export default function CategorySortSelect({
  pathname,
  defaultValue,
  preserveParams,
}: {
  pathname: string;
  defaultValue: string;
  preserveParams?: string;
}) {
  const router = useRouter();

  return (
    <select
      aria-label="Sort products"
      defaultValue={defaultValue}
      onChange={(e) => {
        const params = new URLSearchParams(preserveParams ?? "");
        if (e.target.value === "featured") params.delete("sort");
        else params.set("sort", e.target.value);
        const qs = params.toString();
        router.push(qs ? `${pathname}?${qs}` : pathname);
      }}
      className="rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-bold text-zinc-700"
    >
      <option value="featured">Featured</option>
      <option value="price_asc">Price: Low to High</option>
      <option value="price_desc">Price: High to Low</option>
      <option value="rating">Top Rated</option>
    </select>
  );
}
