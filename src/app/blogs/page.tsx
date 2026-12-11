import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { FALLBACK_PRODUCT_IMAGE, fetchBlogsPageApi, OG_HERO_IMAGE, resolveMediaUrl } from "@/lib/api";

export const metadata: Metadata = {
  title: "Beauty Journal & Guides — Dew Mart BD",
  description:
    "Skincare routines, makeup tutorials, and authenticity guides curated by Dew Mart BD.",
  openGraph: {
    type: "website",
    siteName: "Dew Mart BD",
    title: "Beauty Journal & Guides — Dew Mart BD",
    description:
      "Skincare routines, makeup tutorials, and authenticity guides curated by Dew Mart BD.",
    images: [{ url: OG_HERO_IMAGE, width: 1170, height: 780, alt: "Dew Mart BD Beauty Journal" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Beauty Journal & Guides — Dew Mart BD",
    description:
      "Skincare routines, makeup tutorials, and authenticity guides curated by Dew Mart BD.",
    images: [OG_HERO_IMAGE],
  },
};

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const { posts, categories } = await fetchBlogsPageApi(category);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
      <div className="mb-8 flex flex-col gap-2 border-b border-zinc-200 pb-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0d9488]">
          <BookOpen className="h-4 w-4" />
          Dew Mart BD Editorial
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
          Beauty Journal &amp; Skincare Guides
        </h1>
        <p className="max-w-2xl text-sm text-zinc-600">
          Expert routines, ingredient breakdowns, and product guides tailored for
          Bangladeshi skin &amp; climate.
        </p>
      </div>

      {categories.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          <Link
            href="/blogs"
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
              !category
                ? "bg-[#0d9488] text-white shadow-sm"
                : "bg-white text-zinc-700 ring-1 ring-zinc-300 hover:ring-[#0d9488]"
            }`}
          >
            All articles
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/blogs?category=${encodeURIComponent(cat)}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                category === cat
                  ? "bg-[#0d9488] text-white shadow-sm"
                  : "bg-white text-zinc-700 ring-1 ring-zinc-300 hover:ring-[#0d9488]"
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>
      )}

      {posts.length === 0 ? (
        <p className="text-sm text-zinc-500">
          {category
            ? `No articles in ${category} yet. Please check back soon.`
            : "No articles published yet. Please check back soon."}
        </p>
      ) : (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => {
          const imgSrc =
            resolveMediaUrl(post.cover_image) || FALLBACK_PRODUCT_IMAGE;

          return (
            <Link
              key={post.id}
              href={`/blogs/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all hover:border-[#0d9488] hover:shadow-md"
            >
              <div className="relative aspect-[16/10] bg-zinc-100">
                <Image
                  src={imgSrc}
                  alt={post.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {post.category && (
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0f766e]">
                    {post.category}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="line-clamp-2 text-lg font-extrabold leading-snug text-zinc-900 group-hover:text-[#0d9488]">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600">
                      {post.excerpt}
                    </p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs font-semibold text-zinc-500">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#0d9488]" />
                    {post.reading_time || "4 min read"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#0d9488]">
                    Read Article
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      )}
    </main>
  );
}
