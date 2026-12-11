/**
 * Storefront REST API Client for Dew Mart BD / Next.js
 * Connects directly to Laravel 13 Backend (/api/v1)
 */
import type { CatalogProduct } from "@/components/CatalogPageLayout";

export type ApiNavItem = {
  label: string;
  href: string;
  highlight?: boolean;
};

export type ApiStoreLocation = {
  id: string;
  name: string;
  area: string;
  address: string;
  city: string;
  phone: string;
  hours: string;
  lat?: number;
  lng?: number;
};

export type ApiSkinConcern = {
  title: string;
  subtitle: string;
  href: string;
};

export type ApiSettings = {
  store_name?: string;
  store_tagline?: string;
  store_logo?: string | null;
  store_favicon?: string | null;
  currency_symbol?: string;
  currency_code?: string;
  contact_email?: string;
  contact_phone?: string;
  whatsapp_number?: string;
  bkash_number?: string;
  nagad_number?: string;
  contact_address?: string;
  social_facebook?: string | null;
  social_instagram?: string | null;
  social_twitter?: string | null;
  social_youtube?: string | null;
  free_shipping_threshold?: number;
  default_shipping_fee?: number;
  announcement_bar?: string;
  navigation_menu?: ApiNavItem[];
  store_locations?: ApiStoreLocation[];
  delivery_districts?: string[];
  skin_concerns?: ApiSkinConcern[];
};

export type ApiBanner = {
  id: number;
  title: string;
  subtitle?: string | null;
  badge_text?: string | null;
  image_url: string;
  mobile_image_url?: string | null;
  link_url?: string | null;
  button_text?: string | null;
  placement?: string | null;
};

export type ApiCategory = {
  id: number;
  name: string;
  slug: string;
  parent_id?: number | null;
  image?: string | null;
  icon?: string | null;
  description?: string | null;
  products_count?: number;
  children?: ApiCategory[];
};

export type ApiProduct = {
  id: number | string;
  name: string;
  slug: string;
  price: number;
  compare_price?: number | null;
  primary_image?: string | null;
  rating_avg?: number;
  rating_count?: number;
  badge_label?: string | null;
  stock_quantity?: number;
  low_stock_threshold?: number;
  color?: string;
};

export type ApiCampaignItem = {
  product?: ApiProduct;
};

export type ApiCampaign = {
  id: number;
  title: string;
  slug: string;
  banner_image?: string | null;
  description?: string | null;
  starts_at?: string;
  ends_at?: string;
  items?: ApiCampaignItem[];
};

export type ApiBlogPost = {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  cover_image?: string | null;
  category?: string | null;
  reading_time?: string | null;
  read_time_minutes?: number | null;
  author_name?: string | null;
  published_at?: string | null;
};

export type ApiHomeFeed = {
  banners: ApiBanner[];
  categories: ApiCategory[];
  brands?: ApiBrand[];
  active_campaigns: ApiCampaign[];
  hot_products: ApiProduct[];
  trending_products: ApiProduct[];
  new_arrivals: ApiProduct[];
  featured_products: ApiProduct[];
  recent_blogs: ApiBlogPost[];
  skin_concerns?: ApiSkinConcern[];
};

export function getApiBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
  }
  return "http://localhost:8000/api/v1";
}

function logApiError(context: string, error: unknown): void {
  if (typeof console !== "undefined") {
    console.error(`[API:${context}]`, error);
  }
}

export function resolveMediaUrl(path?: string | null): string {
  if (!path) return "";
  const trimmed = path.trim();

  // If already a full URL
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const parsed = new URL(trimmed);
      const backendOrigin = getApiBaseUrl().replace(/\/api\/v1$/, "");
      // Permit uploaded storage and any path on our own backend origin
      // (single source for /hero, /images, /storage media)
      if (
        parsed.origin === backendOrigin ||
        parsed.pathname.startsWith("/storage/")
      ) {
        return trimmed;
      }
      // Reject external non-upload URLs
      return "";
    } catch {
      return "";
    }
  }

  // Standard Laravel uploaded storage paths (/storage/products/..., storage/categories/...)
  if (trimmed.startsWith("/storage/") || trimmed.startsWith("storage/")) {
    const base = getApiBaseUrl().replace(/\/api\/v1$/, "");
    const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return `${base}${cleanPath}`;
  }

  // Other uploaded relative paths
  if (trimmed.startsWith("/")) {
    const base = getApiBaseUrl().replace(/\/api\/v1$/, "");
    return `${base}${trimmed}`;
  }

  return "";
}

/**
 * Single-source media constants. All /hero, /images and /storage assets are
 * served by the Laravel backend (see resolveMediaUrl); the Next.js app does
 * not ship its own copies under public/.
 */
export const BACKEND_MEDIA_ORIGIN = getApiBaseUrl().replace(/\/api\/v1$/, "");
export const OG_HERO_IMAGE = `${BACKEND_MEDIA_ORIGIN}/hero/he-1.webp`;
export const FALLBACK_PRODUCT_IMAGE = resolveMediaUrl("/images/c-1.png");
export const FALLBACK_CATEGORY_IMAGE = resolveMediaUrl("/images/c-4.png");
export const FALLBACK_MEN_IMAGE = resolveMediaUrl("/images/men/men.avif");
export const BKASH_LOGO = resolveMediaUrl("/hero/bkash.png");
export const NAGAD_LOGO = resolveMediaUrl("/hero/nagad.jpg");

/**
 * Fetch global store settings (branding, currency, contact info, shipping)
 */
export async function fetchSettings(): Promise<ApiSettings | null> {
  try {
    const url = `${getApiBaseUrl()}/settings`;
    const res = await fetch(url, {
      next: { revalidate: 60 },
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      return null;
    }

    const json = await res.json();
    return json?.data ?? null;
  } catch (error) {
    logApiError("api", error);
    return null;
  }
}

/**
 * Fetch aggregated homepage feed (hero banners, categories, campaigns, hot/new products)
 */
export async function fetchHomeFeed(): Promise<ApiHomeFeed | null> {
  try {
    const url = `${getApiBaseUrl()}/home`;
    const res = await fetch(url, {
      next: { revalidate: 60 },
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      return null;
    }

    const json = await res.json();
    return json?.data ?? null;
  } catch (error) {
    logApiError("api", error);
    return null;
  }
}

export type ApiBrand = {
  id: number;
  name: string;
  slug: string;
  logo?: string | null;
  website?: string | null;
  products_count?: number;
};

/**
 * Fetch active brands directory
 */
export async function fetchBrandsApi(): Promise<ApiBrand[]> {
  try {
    const url = `${getApiBaseUrl()}/brands`;
    const res = await fetch(url, {
      next: { revalidate: 120 },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

/**
 * Fetch categories hierarchy
 */
export async function fetchCategories(): Promise<ApiCategory[]> {
  try {
    const url = `${getApiBaseUrl()}/categories`;
    const res = await fetch(url, {
      next: { revalidate: 120 },
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) return [];
    const json = await res.json();
    return json?.data ?? [];
  } catch (error) {
    logApiError("api", error);
    return [];
  }
}

export type ApiCategoryDetail = ApiCategory & {
  children?: ApiCategory[];
  parent?: ApiCategory | null;
};

/**
 * Fetch a single category by slug (includes children subcategories)
 */
export async function fetchCategory(slug: string): Promise<ApiCategoryDetail | null> {
  try {
    const url = `${getApiBaseUrl()}/categories/${slug}`;
    const res = await fetch(url, {
      next: { revalidate: 60 },
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? null;
  } catch (error) {
    logApiError("api", error);
    return null;
  }
}

export type ApiProductItem = {
  id: number | string;
  name: string;
  slug: string;
  sku?: string;
  description?: string;
  short_description?: string;
  price: number;
  compare_price?: number | null;
  primary_image?: string | null;
  badge_label?: string | null;
  stock_quantity?: number;
  low_stock_threshold?: number;
  rating_avg?: number;
  rating_count?: number;
  attributes?: Record<string, string | number | boolean | string[]>;
  has_variants?: boolean;
  is_featured?: boolean;
  is_new_arrival?: boolean;
  is_hot?: boolean;
  is_trending?: boolean;
  category?: {
    id: number;
    name: string;
    slug: string;
  };
  brand?: {
    id: number;
    name: string;
    slug: string;
  };
  variants?: Array<{
    id: number;
    sku?: string;
    price?: number;
    stock_quantity?: number;
    option_values?: Record<string, string>;
  }>;
};

/**
 * Fetch paginated or filtered products
 */
export async function fetchProducts(params?: {
  category?: string;
  search?: string;
  badge?: string;
  brand?: string;
  sort?: string;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean | number;
  per_page?: number;
  page?: number;
}): Promise<ApiProductItem[]> {
  try {
    const query = new URLSearchParams();
    if (params?.category) query.set("category", params.category);
    if (params?.search) query.set("search", params.search);
    if (params?.badge) query.set("badge", params.badge);
    if (params?.brand) query.set("brand", params.brand);
    if (params?.sort) query.set("sort", params.sort);
    if (params?.min_price !== undefined) query.set("min_price", String(params.min_price));
    if (params?.max_price !== undefined) query.set("max_price", String(params.max_price));
    if (params?.in_stock !== undefined) query.set("in_stock", String(params.in_stock ? 1 : 0));
    if (params?.per_page) query.set("per_page", String(params.per_page));
    if (params?.page) query.set("page", String(params.page));

    const url = `${getApiBaseUrl()}/products${query.toString() ? `?${query.toString()}` : ""}`;
    const res = await fetch(url, {
      next: { revalidate: 30 },
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) return [];
    const json = await res.json();
    return json?.data ?? [];
  } catch (error) {
    logApiError("api", error);
    return [];
  }
}

/**
 * Fetch a single product by slug or ID
 */
export async function fetchProduct(idOrSlug: string | number): Promise<ApiProductItem | null> {
  try {
    const url = `${getApiBaseUrl()}/products/${idOrSlug}`;
    const res = await fetch(url, {
      next: { revalidate: 30 },
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) return null;
    const json = await res.json();
    return json?.data?.product ?? json?.data ?? null;
  } catch {
    return null;
  }
}

function strAttr(val: unknown): string | undefined {
  return typeof val === "string" ? val : undefined;
}

function arrAttr(val: unknown): string[] | undefined {
  return Array.isArray(val) ? val.map(String) : undefined;
}

/**
 * Maps dynamic API product to the storefront CatalogProduct shape
 */
export function mapApiProductToCatalog(item: ApiProductItem): CatalogProduct {
  const sizes =
    Array.isArray(item.variants) && item.variants.length > 0
      ? item.variants
          .map((v) => {
            const vals = v.option_values || {};
            return vals.size || vals.volume || Object.values(vals)[0];
          })
          .filter((s): s is string => Boolean(s))
      : Array.isArray(item.attributes?.sizes)
        ? item.attributes.sizes.map(String)
        : ["Standard"];

  const subcat =
    strAttr(item.attributes?.subcategory) ||
    strAttr(item.attributes?.category) ||
    item.category?.name ||
    "Beauty & Care";

  return {
    id: String(item.id),
    name: item.name,
    sku: item.sku,
    category: subcat,
    categorySlug: item.category?.slug,
    brand: item.brand?.name || "Dew Mart BD",
    price: Number(item.price),
    oldPrice: item.compare_price ? Number(item.compare_price) : undefined,
    color: strAttr(item.attributes?.color) || "#0d9488",
    colorName: strAttr(item.attributes?.colorName) || "Natural",
    src: resolveMediaUrl(item.primary_image) || FALLBACK_PRODUCT_IMAGE,
    description: item.description || item.short_description,
    ingredients: strAttr(item.attributes?.ingredients),
    howToUse: strAttr(item.attributes?.how_to_use),
    origin: strAttr(item.attributes?.origin),
    stockQuantity: typeof item.stock_quantity === "number" ? item.stock_quantity : undefined,
    lowStockThreshold:
      typeof item.low_stock_threshold === "number" ? item.low_stock_threshold : undefined,
    ratingAvg: typeof item.rating_avg === "number" ? item.rating_avg : undefined,
    ratingCount: typeof item.rating_count === "number" ? item.rating_count : undefined,
    variants: item.variants,
    badge:
      item.badge_label ||
      (item.is_new_arrival
        ? "New"
        : item.is_trending
          ? "Trending"
          : item.is_hot
            ? "Hot Deal"
            : undefined),
    sizes: sizes.length > 0 ? sizes : ["Standard"],
    fabric: strAttr(item.attributes?.fabric),
    length: strAttr(item.attributes?.length),
    fit: strAttr(item.attributes?.fit),
    sleeve: strAttr(item.attributes?.sleeve),
    neck: strAttr(item.attributes?.neck),
    addition: arrAttr(item.attributes?.addition),
    festive: arrAttr(item.attributes?.festive),
    productType: strAttr(item.attributes?.productType),
    set: strAttr(item.attributes?.set),
  };
}

export type ApiTrackOrderItem = {
  product_name: string;
  sku?: string;
  image?: string | null;
  unit_price: number;
  quantity: number;
  total: number;
};

export type ApiTrackOrderData = {
  order_number: string;
  status: string;
  payment_status: string;
  payment_method?: string;
  courier_provider?: string | null;
  courier_tracking_code?: string | null;
  subtotal: number;
  discount: number;
  shipping_cost: number;
  total: number;
  shipping_address?: {
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
    address_line_1?: string;
    address_line_2?: string;
    city?: string;
    area?: string;
    postal_code?: string;
    country?: string;
  } | null;
  created_at?: string;
  shipped_at?: string | null;
  delivered_at?: string | null;
  items: ApiTrackOrderItem[];
};

export type ApiTrackOrderResponse = {
  success: boolean;
  message?: string;
  data?: ApiTrackOrderData;
};

/**
 * Live Track Order via Laravel API (/api/v1/orders/track/{orderNumber})
 */
export async function trackOrderApi(
  orderNumber: string,
  phone?: string
): Promise<ApiTrackOrderResponse> {
  try {
    const base = getApiBaseUrl();
    const query = phone && phone.trim() ? `?phone=${encodeURIComponent(phone.trim())}` : "";
    const cleanId = orderNumber.trim();
    const url = `${base}/orders/track/${encodeURIComponent(cleanId)}${query}`;

    const res = await fetch(url, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    const data = await res.json();
    return data;
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Network error contacting tracking server.",
    };
  }
}

/**
 * Validate a coupon code via Laravel API (/api/v1/coupons/validate)
 */
export async function validateCouponApi(
  code: string,
  subtotal: number
): Promise<{
  success: boolean;
  message?: string;
  data?: {
    code: string;
    type: string;
    value: number;
    discount: number;
    free_shipping: boolean;
  };
}> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/coupons/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ code, subtotal }),
    });
    return await res.json();
  } catch {
    return { success: false, message: "Unable to validate coupon right now." };
  }
}

/**
 * Place Order via Next.js session proxy (/api/session/orders) so HttpOnly auth cookie is attached when logged in
 */
export async function placeOrderApi(
  orderPayload: Record<string, unknown>
): Promise<{
  success: boolean;
  message?: string;
  data?: {
    order_number: string;
    status: string;
    total: number;
    created_at?: string;
  };
  errors?: Record<string, string[]>;
}> {
  try {
    const res = await fetch("/api/session/orders", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(orderPayload),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to connect to checkout service.",
    };
  }
}

/**
 * Customer Authentication & Profile API
 */
export async function loginCustomerApi(payload: {
  identifier: string;
  password: string;
}): Promise<{
  success: boolean;
  message?: string;
  data?: {
    id: number;
    user_id: number;
    name: string;
    email: string;
    phone?: string;
    address?: string;
  };
}> {
  try {
    const res = await fetch("/api/session/auth/login", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    return await res.json();
  } catch {
    return { success: false, message: "Network error logging in." };
  }
}

export async function registerCustomerApi(payload: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  password_confirmation: string;
}): Promise<{
  success: boolean;
  message?: string;
  data?: {
    id: number;
    user_id: number;
    name: string;
    email: string;
    phone?: string;
  };
  errors?: Record<string, string[]>;
}> {
  try {
    const res = await fetch("/api/session/auth/register", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    return await res.json();
  } catch {
    return { success: false, message: "Network error registering account." };
  }
}

export async function fetchCustomerProfileApi() {
  try {
    const res = await fetch("/api/session/auth/me", {
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });
    return await res.json();
  } catch {
    return { success: false };
  }
}

export async function fetchCustomerOrdersApi() {
  try {
    const res = await fetch("/api/session/auth/orders", {
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });
    return await res.json();
  } catch {
    return { success: false, data: [] };
  }
}

export async function logoutCustomerApi() {
  try {
    const res = await fetch("/api/session/auth/logout", {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    });
    return await res.json();
  } catch {
    return { success: false };
  }
}

/**
 * Customer Cloud Wishlist
 */
export async function fetchCloudWishlistApi(): Promise<string[]> {
  try {
    const res = await fetch("/api/session/wishlist", {
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

export async function toggleCloudWishlistApi(productId: string | number) {
  try {
    const res = await fetch("/api/session/wishlist/toggle", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ product_id: productId }),
    });
    return await res.json();
  } catch {
    return { success: false };
  }
}

export async function syncCloudWishlistApi(productIds: string[]) {
  try {
    const res = await fetch("/api/session/wishlist/sync", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ product_ids: productIds }),
    });
    return await res.json();
  } catch {
    return { success: false };
  }
}

/**
 * Product Customer Reviews
 */
export async function fetchProductReviewsApi(productId: string | number) {
  try {
    const res = await fetch(`${getApiBaseUrl()}/products/${productId}/reviews`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });
    return await res.json();
  } catch {
    return { success: false, data: [] };
  }
}

export async function submitProductReviewApi(
  productId: string | number,
  reviewData: {
    rating: number;
    title?: string;
    comment: string;
    reviewer_name: string;
    reviewer_email: string;
  }
) {
  try {
    const res = await fetch(`${getApiBaseUrl()}/products/${productId}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(reviewData),
    });
    return await res.json();
  } catch {
    return { success: false, message: "Network error submitting review." };
  }
}

/**
 * Blogs & Editorial Articles
 */
export async function fetchBlogsPageApi(
  category?: string
): Promise<{ posts: ApiBlogPost[]; categories: string[] }> {
  try {
    const query = category ? `?category=${encodeURIComponent(category)}` : "";
    const res = await fetch(`${getApiBaseUrl()}/blogs${query}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 120 },
    });
    if (!res.ok) return { posts: [], categories: [] };
    const json = await res.json();
    const items: ApiBlogPost[] = Array.isArray(json?.data) ? json.data : [];
    return {
      posts: items.map((p) => ({
        ...p,
        reading_time:
          p.reading_time ??
          (p.read_time_minutes ? `${p.read_time_minutes} min read` : p.reading_time),
      })),
      categories: Array.isArray(json?.categories)
        ? json.categories.map(String)
        : [],
    };
  } catch {
    return { posts: [], categories: [] };
  }
}

export async function fetchBlogsApi(category?: string): Promise<ApiBlogPost[]> {
  return (await fetchBlogsPageApi(category)).posts;
}

export type ApiBlogDetail = ApiBlogPost & {
  content?: string | null;
  author?: string | null;
  related_posts?: ApiBlogPost[];
};

export async function fetchBlogDetailApi(slug: string): Promise<ApiBlogDetail | null> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/blogs/${slug}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 120 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    // Backend blogDetail wraps the post: { success, data: { post, related_posts } }
    const post: ApiBlogDetail | null = json?.data?.post ?? null;
    if (!post) return null;
    const relatedRaw: ApiBlogPost[] = Array.isArray(json?.data?.related_posts)
      ? json.data.related_posts
      : [];
    return {
      ...post,
      reading_time:
        post.reading_time ??
        (post.read_time_minutes ? `${post.read_time_minutes} min read` : post.reading_time),
      author: post.author ?? post.author_name ?? undefined,
      related_posts: relatedRaw.map((p) => ({
        ...p,
        reading_time:
          p.reading_time ??
          (p.read_time_minutes ? `${p.read_time_minutes} min read` : p.reading_time),
      })),
    };
  } catch (error) {
    logApiError("api", error);
    return null;
  }
}

/**
 * CMS Page Content
 */
export async function fetchCmsPageApi(slug: string) {
  try {
    const res = await fetch(`${getApiBaseUrl()}/pages/${slug}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 120 },
    });
    return await res.json();
  } catch {
    return { success: false, data: null };
  }
}

export async function fetchCmsPagesApi(): Promise<
  Array<{ slug: string; title?: string; updated_at?: string | null }>
> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/pages`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 120 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

/**
 * Customer Inquiry / Contact Submission
 */
export async function submitContactInquiryApi(inquiryData: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}) {
  try {
    const res = await fetch(`${getApiBaseUrl()}/contact`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(inquiryData),
    });
    return await res.json();
  } catch {
    return { success: false, message: "Network error submitting inquiry." };
  }
}


