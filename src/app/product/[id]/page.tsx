import ProductDetail from "@/components/ProductDetail";
import { fetchProduct, fetchProducts, mapApiProductToCatalog } from "@/lib/api";
import { notFound } from "next/navigation";

async function resolveProduct(id: string) {
  const cleanId = decodeURIComponent(id).trim();
  const apiItem = await fetchProduct(cleanId);
  return apiItem ? mapApiProductToCatalog(apiItem) : undefined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await resolveProduct(id);

  if (!product) {
    return { title: "Product Not Found — Dew Mart BD" };
  }

  const description = `Buy ${product.name} at Dew Mart BD. ${product.brand} • ৳${product.price}`;
  return {
    title: `${product.name} — Dew Mart BD`,
    description,
    openGraph: {
      type: "website",
      siteName: "Dew Mart BD",
      title: `${product.name} — Dew Mart BD`,
      description,
      images: [{ url: product.src, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — Dew Mart BD`,
      description,
      images: [product.src],
    },
  };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;

  const product = await resolveProduct(id);
  if (!product) notFound();

  const price =
    typeof sp.price === "string" && !Number.isNaN(Number(sp.price))
      ? Number(sp.price)
      : undefined;
  const oldPrice =
    typeof sp.old === "string" && !Number.isNaN(Number(sp.old))
      ? Number(sp.old)
      : undefined;

  const apiRelated = await fetchProducts({
    category: product.categorySlug,
    per_page: 8,
  });
  const relatedFromApi = apiRelated
    .map(mapApiProductToCatalog)
    .filter((item) => item.id !== product.id);

  const related = relatedFromApi.slice(0, 6);

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://dewmartbd.com"
  ).replace(/\/$/, "");
  const absoluteImage = product.src.startsWith("http")
    ? product.src
    : `${siteUrl}${product.src}`;
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: [absoluteImage],
    description: product.description || product.name,
    sku: product.sku,
    brand: product.brand
      ? { "@type": "Brand", name: product.brand }
      : undefined,
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/product/${product.id}`,
      priceCurrency: "BDT",
      price: product.price,
      availability:
        product.stockQuantity === 0
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
    },
    ...(product.ratingAvg && product.ratingCount
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.ratingAvg,
            reviewCount: product.ratingCount,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetail
        product={product}
        related={related}
        price={price}
        oldPrice={oldPrice}
      />
    </>
  );
}
