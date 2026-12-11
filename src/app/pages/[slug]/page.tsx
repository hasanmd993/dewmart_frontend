import Link from "next/link";
import type { Metadata } from "next";
import DOMPurify from "isomorphic-dompurify";
import { fetchCmsPageApi } from "@/lib/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await fetchCmsPageApi(slug);
  const page = res?.success ? res.data : null;
  const fallbackTitle = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  const title =
    page?.meta_title ||
    (page?.title ? `${page.title} — Dew Mart BD` : `${fallbackTitle} — Dew Mart BD`);
  const description = page?.meta_description || undefined;
  return {
    title,
    description,
    openGraph: {
      type: "website",
      siteName: "Dew Mart BD",
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function CmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await fetchCmsPageApi(slug);
  const page = res?.success ? res.data : null;

  const title =
    page?.title ||
    slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0d9488]">
          Dew Mart BD Information
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900">
          {title}
        </h1>

        {page?.content ? (
          <div
            className="prose prose-zinc mt-6 max-w-none text-sm leading-relaxed sm:text-base"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(page.content) }}
          />
        ) : (
          <p className="mt-5 text-sm leading-relaxed text-zinc-600 sm:text-base">
            This page is being updated. Please contact our support team for
            more information.
          </p>
        )}

        <div className="mt-8 border-t border-zinc-100 pt-5">
          <Link
            href="/contact"
            className="inline-flex items-center rounded-lg bg-[#0d9488] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0f766e]"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </main>
  );
}
