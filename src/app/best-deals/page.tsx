import CatalogPageLayout, { CatalogProduct } from "@/components/CatalogPageLayout";
import { fetchProducts, mapApiProductToCatalog } from "@/lib/api";

export const revalidate = 30;

export const metadata = {
  title: "Best Deals — Dew Mart BD",
  description:
    "Grab the best deals at Dew Mart BD — discounted authentic skincare, serums, sunscreens, makeup, and beauty bundles.",
};

export default async function BestDealsPage() {
  const hotItems = await fetchProducts({ badge: "hot", per_page: 50 });
  const sourceItems =
    hotItems.length > 0
      ? hotItems
      : (await fetchProducts({ per_page: 60 })).filter(
          (item) => item.compare_price && Number(item.compare_price) > Number(item.price)
        );

  const products: CatalogProduct[] = sourceItems.map(mapApiProductToCatalog);
  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
  const brands = Array.from(new Set(products.map((p) => p.brand).filter(Boolean)));

  return (
    <CatalogPageLayout
      title="Best Deals & Offers"
      topSubcategories={categories.slice(0, 8)}
      categories={categories}
      brands={brands}
      products={products}
    />
  );
}
