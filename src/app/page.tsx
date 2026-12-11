import BlogSection from "@/components/BlogSection";
import BrandSpotlight from "@/components/BrandSpotlight";
import DailyDeals from "@/components/DailyDeals";
import Hero from "@/components/Hero";
import NewCollection from "@/components/NewCollection";
import PopularCategories from "@/components/PopularCategories";
import RoutineCombos from "@/components/RoutineCombos";
import ShopByConcern from "@/components/ShopByConcern";
import TrustStrip from "@/components/TrustStrip";
import { fetchHomeFeed } from "@/lib/api";

export default async function Home() {
  const homeData = await fetchHomeFeed();

  const hot = homeData?.hot_products ?? [];
  const featured = homeData?.featured_products ?? [];
  const arrivals = homeData?.new_arrivals ?? [];

  const mergeUnique = (primary: typeof hot, secondary: typeof featured, minCount = 6) => {
    if (primary.length === 0) return secondary.length > 0 ? secondary : undefined;
    if (primary.length >= minCount) return primary;
    const seen = new Set(primary.map((p) => p.id));
    return [...primary, ...secondary.filter((p) => !seen.has(p.id))];
  };

  const dealProducts = mergeUnique(hot, featured);
  const newArrivals = mergeUnique(arrivals, featured);

  return (
    <div className="flex flex-1 flex-col bg-white font-sans">
      <Hero banners={homeData?.banners} categories={homeData?.categories} />
      <PopularCategories categories={homeData?.categories} />
      <ShopByConcern concerns={homeData?.skin_concerns} />
      <DailyDeals dealProducts={dealProducts} />
      <NewCollection newArrivals={newArrivals} />
      <RoutineCombos campaigns={homeData?.active_campaigns} />
      <BrandSpotlight brands={homeData?.brands} />
      <BlogSection blogs={homeData?.recent_blogs} />
      <TrustStrip />
    </div>
  );
}
