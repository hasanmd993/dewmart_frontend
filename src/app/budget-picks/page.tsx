import CatalogPageLayout, { CatalogProduct } from "@/components/CatalogPageLayout";
import { fetchProducts, mapApiProductToCatalog } from "@/lib/api";

export const revalidate = 30;

export const metadata = {
  title: "Budget Picks — Beauty Under ৳1000 | Dew Mart BD",
  description:
    "Budget Picks at Dew Mart BD — 100% authentic cleansers, sheet masks, lip care, and everyday skincare under ৳1000.",
};

export default async function BudgetPicksPage() {
  const apiItems = await fetchProducts({ max_price: 1000, per_page: 50 });
  const products: CatalogProduct[] = apiItems.map(mapApiProductToCatalog);
  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
  const brands = Array.from(new Set(products.map((p) => p.brand).filter(Boolean)));

  return (
    <CatalogPageLayout
      title="Budget Picks (Under ৳1000)"
      topSubcategories={categories.slice(0, 8)}
      categories={categories}
      brands={brands}
      products={products}
    />
  );
}
