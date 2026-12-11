import Link from "next/link";
import { Droplets, ShieldCheck, Sparkles, Sun, Wind, Zap } from "lucide-react";
import type { ApiSkinConcern } from "@/lib/api";

const palette = [
  { icon: Zap, bg: "bg-rose-50 border-rose-100 hover:border-rose-300", iconColor: "text-rose-600" },
  { icon: Sparkles, bg: "bg-amber-50 border-amber-100 hover:border-amber-300", iconColor: "text-amber-600" },
  { icon: Droplets, bg: "bg-sky-50 border-sky-100 hover:border-sky-300", iconColor: "text-sky-600" },
  { icon: Sun, bg: "bg-orange-50 border-orange-100 hover:border-orange-300", iconColor: "text-orange-600" },
  { icon: ShieldCheck, bg: "bg-teal-50 border-teal-100 hover:border-teal-300", iconColor: "text-[#0d9488]" },
  { icon: Wind, bg: "bg-emerald-50 border-emerald-100 hover:border-emerald-300", iconColor: "text-emerald-600" },
];

export default function ShopByConcern({ concerns }: { concerns?: ApiSkinConcern[] } = {}) {
  const activeConcerns =
    concerns && concerns.length > 0
      ? concerns.map((c, idx) => ({ ...c, ...palette[idx % palette.length] }))
      : [];

  if (activeConcerns.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl">
          Shop by Skin &amp; Hair Concern
        </h2>
        <Link
          href="/search"
          className="text-xs font-bold text-[#0d9488] hover:underline sm:text-sm"
        >
          Explore All
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {activeConcerns.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              className={`group flex flex-col items-start gap-2 rounded-xl border p-4 transition-all hover:shadow-sm ${item.bg}`}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-lg bg-white shadow-2xs ${item.iconColor}`}>
                <Icon className="h-4.5 w-4.5" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-zinc-900 group-hover:text-[#0d9488]">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-[11px] font-medium text-zinc-600">
                  {item.subtitle}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
