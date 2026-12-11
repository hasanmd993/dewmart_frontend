import { OutletGrid } from "@/components/OutletGrid";
import type { Metadata } from "next";
import { BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Store Locations — Dew Mart BD",
  description:
    "Find Dew Mart BD retail outlets and pickup points — addresses, opening hours, and authentic beauty consultations.",
};

const services = [
  {
    icon: Sparkles,
    title: "Skin & Shade Consultation",
    desc: "Get in-store guidance to pick the right cleanser, SPF, or foundation shade for your skin type.",
  },
  {
    icon: ShieldCheck,
    title: "100% Authentic Guarantee",
    desc: "Every outlet carries batch-verified skincare and cosmetics from authorized distributors.",
  },
  {
    icon: BadgeCheck,
    title: "Easy Exchange & Pickup",
    desc: "Pick up online orders or exchange sealed, unopened items within 7 days with your invoice.",
  },
];

export default function StoresPage() {
  return (
    <div className="mx-auto w-full max-w-7xl bg-white">
      <nav className="flex items-center gap-1.5 px-4 py-4 text-sm text-zinc-500">
        <Link href="/" className="transition-colors hover:text-[#0d9488]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-zinc-800">Store Locations</span>
      </nav>

      <div className="px-4 pb-12">
        <div className="rounded-2xl border border-zinc-200 bg-[#f0fdfa] px-6 py-8 sm:px-10 sm:py-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0d9488]">
            Store Locator
          </p>
          <h1 className="mt-2 text-3xl font-black text-zinc-900 sm:text-4xl">
            Store Locations
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
            Visit Dew Mart BD outlets for authentic skincare, makeup, and same-price online pickup.
          </p>
        </div>

        <div className="mt-8">
          <OutletGrid />
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {services.map((service) => (
            <div
              key={service.title}
              className="rounded-xl border border-zinc-200 bg-white p-5"
            >
              <service.icon className="h-6 w-6 text-[#0d9488]" />
              <h2 className="mt-3 text-sm font-bold text-zinc-900">
                {service.title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                {service.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
