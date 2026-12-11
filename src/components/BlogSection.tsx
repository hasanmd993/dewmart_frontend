"use client";

import type { ApiBlogPost } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/api";
import { ArrowRight, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function BlogSection({ blogs }: { blogs?: ApiBlogPost[] }) {
  const items = blogs && blogs.length > 0 ? blogs.slice(0, 3) : [];
  if (items.length === 0) return null;

  return (
    <section className="w-full bg-zinc-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl">
            Dew Mart Beauty Journal &amp; Guides
          </h2>
          <Link
            href="/blogs"
            className="flex items-center gap-1 text-xs font-bold text-[#0d9488] hover:underline sm:text-sm"
          >
            More Guides
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {items.map((post) => {
            const imgSrc = resolveMediaUrl(post.cover_image);

            return (
              <article
                key={post.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all hover:border-[#0d9488] hover:shadow-md"
              >
                <div className="relative aspect-[16/10] bg-zinc-100">
                  <Image
                    src={imgSrc}
                    alt={post.title}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {post.category && (
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0f766e] shadow-xs">
                      {post.category}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-zinc-900 group-hover:text-[#0d9488]">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-600">
                        {post.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-[11px] font-semibold text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#0d9488]" />
                      {post.reading_time ||
                        (post.read_time_minutes
                          ? `${post.read_time_minutes} min read`
                          : "4 min read")}
                    </span>
                    <Link
                      href={`/blogs/${post.slug}`}
                      className="inline-flex items-center gap-1 font-bold text-[#0d9488] hover:underline"
                    >
                      Read More
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
