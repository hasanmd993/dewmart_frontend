"use client";

import { useRouter } from "next/navigation";

export default function PriceFilterSelect({
  pathname,
  value,
  sort,
  brand,
}: {
  pathname: string;
  value: string;
  sort: string;
  brand?: string;
}) {
  const router = useRouter();

  return (
    <select
      aria-label="Filter by price"
      defaultValue={value}
      onChange={(e) => {
        const params = new URLSearchParams();
        if (sort !== "featured") params.set("sort", sort);
        if (brand) params.set("brand", brand);
        if (e.target.value !== "all") params.set("price", e.target.value);
        const qs = params.toString();
        router.push(qs ? `${pathname}?${qs}` : pathname);
      }}
      className="rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-bold text-zinc-700"
    >
      <option value="all">All prices</option>
      <option value="under1000">Under ৳1,000</option>
      <option value="1000-2000">৳1,000 – 2,000</option>
      <option value="over2000">৳2,000+</option>
    </select>
  );
}
