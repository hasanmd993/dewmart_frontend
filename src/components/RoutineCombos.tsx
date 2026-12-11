import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { ApiCampaign } from "@/lib/api";

const accents = [
  "from-[#0f766e] to-[#0d9488]",
  "from-[#1e293b] to-[#334155]",
  "from-[#0e7490] to-[#0284c7]",
];

export default function RoutineCombos({ campaigns }: { campaigns?: ApiCampaign[] } = {}) {
  const items =
    campaigns && campaigns.length > 0
      ? campaigns.slice(0, 3).map((c, idx) => ({
          badge: "Active Campaign",
          title: c.title,
          steps: c.description || "Curated skincare & beauty savings available now",
          cta: "Shop Campaign",
          href: `/best-deals`,
          accent: accents[idx % accents.length],
        }))
      : [];

  if (items.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl">
            Curated Beauty Routines
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 sm:text-sm">
            Step-by-step pairings built for humid Bangladesh weather
          </p>
        </div>
        <Link
          href="/best-deals"
          className="flex items-center gap-1 text-xs font-bold text-[#0d9488] hover:underline sm:text-sm"
        >
          View Combos &amp; Deals
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {items.map((r) => (
          <Link
            key={r.title}
            href={r.href}
            className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br ${r.accent} p-6 text-white shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md`}
          >
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                <Sparkles className="h-3 w-3" />
                {r.badge}
              </span>
              <h3 className="mt-3 text-lg font-black leading-snug">
                {r.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                {r.steps}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-white group-hover:underline">
              {r.cta}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
