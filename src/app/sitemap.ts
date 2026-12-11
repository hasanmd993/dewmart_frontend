import type { MetadataRoute } from "next";
import {
  fetchBlogsApi,
  fetchBrandsApi,
  fetchCategories,
  fetchCmsPagesApi,
  fetchProducts,
} from "@/lib/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://dewmartbd.com").replace(/\/$/, "");
  const now = new Date();

  const staticRoutes = [
    "",
    "/best-deals",
    "/new-in",
    "/brands",
    "/blogs",
    "/about",
    "/contact",
    "/order-tracking",
    "/outlets",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const [categories, blogs, brands, cmsPages] = await Promise.all([
    fetchCategories(),
    fetchBlogsApi(),
    fetchBrandsApi(),
    fetchCmsPagesApi(),
  ]);

  const products: Awaited<ReturnType<typeof fetchProducts>> = [];
  for (let page = 1; page <= 20; page++) {
    const batch = await fetchProducts({ per_page: 100, page });
    products.push(...batch);
    if (batch.length < 100) break;
  }

  const categoryRoutes = categories.map((cat) => ({
    url: `${siteUrl}/category/${cat.slug}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  const productRoutes = products.map((prod) => ({
    url: `${siteUrl}/product/${prod.slug || prod.id}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const blogRoutes = blogs.map((post) => ({
    url: `${siteUrl}/blogs/${post.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const brandRoutes = brands.map((brand) => ({
    url: `${siteUrl}/brands/${brand.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const cmsRoutes = cmsPages.map((page) => ({
    url: `${siteUrl}/pages/${page.slug}`,
    lastModified: page.updated_at ? new Date(page.updated_at) : now,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...productRoutes,
    ...blogRoutes,
    ...brandRoutes,
    ...cmsRoutes,
  ];
}
