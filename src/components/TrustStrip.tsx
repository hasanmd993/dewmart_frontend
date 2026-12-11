"use client";

import { RotateCcw, ShieldCheck, Truck, Wallet } from "lucide-react";

const trustItems = [
  {
    icon: ShieldCheck,
    title: "100% Authentic",
    subtitle: "Sourced directly from authorized brands",
    accent: "from-teal-500 to-emerald-600",
  },
  {
    icon: Truck,
    title: "Nationwide Delivery",
    subtitle: "Fast shipping across all 64 districts",
    accent: "from-sky-500 to-teal-600",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    subtitle: "7-day hassle-free return policy",
    accent: "from-amber-500 to-orange-500",
  },
  {
    icon: Wallet,
    title: "bKash, Nagad & COD",
    subtitle: "Flexible & secure local payments",
    accent: "from-rose-500 to-pink-600",
  },
];

export default function TrustStrip() {
  return (
    <section className="w-full border-y border-teal-100/80 bg-gradient-to-r from-[#f0fdfa] via-white to-[#f0fdfa] px-4 py-8 sm:py-10">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 lg:gap-5">
        {trustItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="group flex items-center gap-4 rounded-2xl bg-white p-4 sm:p-5 shadow-xs ring-1 ring-teal-100/90 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-[#0d9488]/40"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} text-white shadow-sm transition-transform duration-200 group-hover:scale-105`}
              >
                <Icon className="h-5 w-5" strokeWidth={2.2} />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold tracking-tight text-zinc-900">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs leading-snug text-zinc-500">
                  {item.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
