import CatalogPageLayout, { CatalogProduct } from "@/components/CatalogPageLayout";
import { fetchProducts, mapApiProductToCatalog } from "@/lib/api";

export const revalidate = 30;

export const metadata = {
  title: "New In — Dew Mart BD",
  description:
    "Discover the latest authentic skincare, makeup, and beauty arrivals at Dew Mart BD.",
};

export default async function NewInPage() {
  const apiItems = await fetchProducts({ badge: "new_arrival", per_page: 50 });
  const products: CatalogProduct[] = apiItems.map(mapApiProductToCatalog);

  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
  const brands = Array.from(new Set(products.map((p) => p.brand).filter(Boolean)));

  return (
    <CatalogPageLayout
      title="New In"
      topSubcategories={categories.slice(0, 8)}
      categories={categories}
      brands={brands}
      products={products}
    />
  );
}
