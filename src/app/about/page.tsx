import type { Metadata } from "next";
import { Heart, Leaf, RefreshCcw, Truck } from "lucide-react";
import Link from "next/link";
import DOMPurify from "isomorphic-dompurify";
import { fetchCmsPageApi } from "@/lib/api";

export async function generateMetadata(): Promise<Metadata> {
  const res = await fetchCmsPageApi("about-us");
  const page = res?.data;
  return {
    title: page?.meta_title || "About Us — Dew Mart BD",
    description:
      page?.meta_description ||
      "Dew Mart BD — quality fashion for men, women and kids at honest prices, delivered across Bangladesh since 2020.",
  };
}

const stats = [
  { value: "500K+", label: "Happy Customers" },
  { value: "32+", label: "Curated Styles" },
  { value: "6", label: "Retail Outlets" },
  { value: "64", label: "Districts Delivered" },
];

const values = [
  {
    icon: Heart,
    title: "Quality First",
    desc: "Fabric theke stitching — sob kichhu hand-picked, pora pori QC pass na hole product list-e ashe na.",
  },
  {
    icon: Leaf,
    title: "Honest Pricing",
    desc: "Middleman khali. Factory theke directly store/load — tai premium quality accessible daame.",
  },
  {
    icon: Truck,
    title: "Delivery Nationwide",
    desc: "Dhaka te 2–3 din, all over Bangladesh te 5–7 din. Cash on delivery sob jelay available.",
  },
  {
    icon: RefreshCcw,
    title: "Easy Exchange",
    desc: "Size na mile? Bill sahit 7 din er moddhe outlet ba through courier exchange korte parben.",
  },
];

export default async function AboutPage() {
  const cmsRes = await fetchCmsPageApi("about-us");
  const cmsData = cmsRes?.data;

  return (
    <div className="w-full bg-white">
      <nav className="flex items-center gap-1.5 px-4 py-4 text-sm text-zinc-500">
        <Link href="/" className="transition-colors hover:text-[#0d9488]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-zinc-800">About Us</span>
      </nav>

      <div className="px-4 pb-12">
        {/* Hero */}
        <div className="rounded-2xl bg-gradient-to-r from-[#0d9488] via-[#1a5fb4] to-[#0c3a75] px-6 py-10 text-white sm:px-10 sm:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
            Since 2020
          </p>
          <h1 className="mt-2 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
            Authentic skincare &amp; beauty for everyday life — that&apos;s Dew Mart BD.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
            100% genuine Korean, international, and local skincare, makeup, haircare,
            and personal care — sourced directly from authorized distributors and
            delivered across all 64 districts of Bangladesh.
          </p>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-zinc-200 bg-white p-6 text-center"
            >
              <p className="text-3xl font-black text-[#0d9488]">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-600">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Story */}
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-black text-zinc-900">
              {cmsData?.title ? cmsData.title : "Amader Golpo"}
            </h2>
            {cmsData?.content ? (
              <div
                className="mt-3 prose prose-zinc max-w-none text-sm leading-relaxed text-zinc-600 sm:text-base [&>h2]:text-lg [&>h2]:font-bold [&>h2]:text-zinc-900 [&>h3]:text-base [&>h3]:font-semibold [&>h3]:text-zinc-900 [&>ul]:list-disc [&>ul]:pl-5 [&>p]:mb-3"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(cmsData.content) }}
              />
            ) : (
              <div className="mt-3 space-y-4 text-sm leading-relaxed text-zinc-600 sm:text-base">
                <p>
                  Dew Mart BD started with a simple promise: making 100% authentic
                  skincare, makeup, and personal care accessible across Bangladesh
                  at honest prices. From day one, every product is verified before
                  it reaches our shelves.
                </p>
                <p>
                  Today we deliver nationwide across all 64 districts with fast
                  dispatch, batch-verified sourcing, and dedicated beauty support
                  to help you pick the right routine for your skin type.
                </p>
                <p>
                  Whether you are shopping for a daily cleanser, SPF, serum, or
                  gift set, Dew Mart BD stands behind every order with transparent
                  pricing and responsive after-sales care.
                </p>
              </div>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-black text-zinc-900">
              Amader Values
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {values.map((value) => (
                <div
                  key={value.title}
                  className="rounded-xl border border-zinc-200 bg-[#f7f8fc] p-5"
                >
                  <value.icon className="h-6 w-6 text-[#0d9488]" />
                  <h3 className="mt-3 text-sm font-bold text-zinc-900">
                    {value.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                    {value.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-10 flex flex-col items-center gap-4 rounded-2xl bg-[#f7f8fc] px-6 py-10 text-center">
          <h2 className="text-2xl font-black text-zinc-900">
            Ready to explore?
          </h2>
          <p className="max-w-xl text-sm text-zinc-600">
            Notun collection, campaign offer ar festival deals ek jaygatei
            dekhe nin.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/new-in"
              className="rounded-md bg-[#0d9488] px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Shop New In
            </Link>
            <Link
              href="/outlets"
              className="rounded-md border border-[#0d9488] px-6 py-2.5 text-sm font-semibold text-[#0d9488] transition-colors hover:bg-[#0d9488] hover:text-white"
            >
              Visit an Outlet
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
