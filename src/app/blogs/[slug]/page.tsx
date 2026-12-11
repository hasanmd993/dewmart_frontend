import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import DOMPurify from "isomorphic-dompurify";
import { FALLBACK_PRODUCT_IMAGE, OG_HERO_IMAGE, fetchBlogDetailApi, resolveMediaUrl } from "@/lib/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchBlogDetailApi(slug);
  const title = post ? `${post.title} — Dew Mart BD` : "Beauty Journal — Dew Mart BD";
  const description =
    post?.excerpt ||
    "Skincare routines, makeup tips, and authenticity guides from Dew Mart BD.";
  const coverUrl = post?.cover_image
    ? resolveMediaUrl(post.cover_image) || FALLBACK_PRODUCT_IMAGE
    : undefined;
  return {
    title,
    description,
    openGraph: {
      type: "article",
      siteName: "Dew Mart BD",
      title,
      description,
      publishedTime: post?.published_at || undefined,
      images: coverUrl ? [{ url: coverUrl, alt: post?.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: coverUrl ? [coverUrl] : undefined,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await fetchBlogDetailApi(slug);

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://dewmartbd.com"
  ).replace(/\/$/, "");
  const coverAbs = post?.cover_image
    ? resolveMediaUrl(post.cover_image) || FALLBACK_PRODUCT_IMAGE
    : "";
  const blogJsonLd = post
    ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.excerpt || post.title,
        image: [
          coverAbs.startsWith("http") ? coverAbs : `${siteUrl}${coverAbs}`,
        ],
        datePublished: post.published_at || undefined,
        author: {
          "@type": "Organization",
          name: post.author || "Dew Mart BD",
        },
        publisher: {
          "@type": "Organization",
          name: "Dew Mart BD",
          logo: OG_HERO_IMAGE,
        },
        mainEntityOfPage: `${siteUrl}/blogs/${slug}`,
      }
    : null;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
      {blogJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
        />
      )}
      <Link
        href="/blogs"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0d9488] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Beauty Journal
      </Link>

      {post ? (
        <article className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
          {post.cover_image && (
            <div className="relative aspect-[16/8] w-full bg-zinc-100">
              <Image
                src={resolveMediaUrl(post.cover_image) || FALLBACK_PRODUCT_IMAGE}
                alt={post.title}
                fill
                className="object-cover"
              />
            </div>
          )}
          <div className="p-6 sm:p-10">
            <div className="mb-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-zinc-500">
              {post.category && (
                <span className="rounded-full bg-[#f0fdfa] px-3 py-1 text-[#0f766e]">
                  {post.category}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#0d9488]" />
                {post.reading_time || "4 min read"}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-3 text-base leading-relaxed text-zinc-600">
                {post.excerpt}
              </p>
            )}
            <div
              className="prose prose-zinc mt-6 max-w-none text-sm leading-relaxed sm:text-base"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(post.content || `<p>${post.excerpt || ""}</p>`),
              }}
            />
          </div>
        </article>
      ) : (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center">
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Beauty Guide Coming Soon
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            This editorial article is being prepared by the Dew Mart BD team.
          </p>
          <Link
            href="/search"
            className="mt-5 inline-block rounded-lg bg-[#0d9488] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#0f766e]"
          >
            Browse Products
          </Link>
        </div>
      )}

      {post?.related_posts && post.related_posts.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl">
            Related articles
          </h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {post.related_posts.map((rel) => {
              const imgSrc =
                resolveMediaUrl(rel.cover_image) || FALLBACK_PRODUCT_IMAGE;
              return (
                <Link
                  key={rel.id}
                  href={`/blogs/${rel.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all hover:border-[#0d9488] hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] bg-zinc-100">
                    <Image
                      src={imgSrc}
                      alt={rel.title}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {rel.category && (
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0f766e]">
                        {rel.category}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-zinc-900 group-hover:text-[#0d9488]">
                        {rel.title}
                      </h3>
                      {rel.excerpt && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-600">
                          {rel.excerpt}
                        </p>
                      )}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs font-semibold text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#0d9488]" />
                        {rel.reading_time ||
                          (rel.read_time_minutes
                            ? `${rel.read_time_minutes} min read`
                            : "4 min read")}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#0d9488]">
                        Read More
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
