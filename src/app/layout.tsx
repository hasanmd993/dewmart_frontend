import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Analytics from "@/components/Analytics";
import WhatsAppButton from "@/components/WhatsAppButton";
import CartDrawer from "@/components/CartDrawer";
import FlyToCart from "@/components/FlyToCart";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ScrollToTop from "@/components/ScrollToTop";
import { fetchCategories, OG_HERO_IMAGE } from "@/lib/api";
import { CartProvider } from "@/providers/CartProvider";
import { GsapProvider } from "@/providers/GsapProvider";
import { SettingsProvider } from "@/providers/SettingsProvider";
import { SmoothScrollProvider } from "@/providers/SmoothScrollProvider";
import { WishlistProvider } from "@/providers/WishlistProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://dewmartbd.com"
  ),
  title: "Dew Mart BD — Authentic Beauty, Skincare & Personal Care",
  description:
    "Shop 100% authentic skincare, makeup, haircare, fragrance, and personal care products at Dew Mart BD with nationwide delivery.",
  openGraph: {
    type: "website",
    siteName: "Dew Mart BD",
    locale: "en_US",
    url: "/",
    title: "Dew Mart BD — Authentic Beauty, Skincare & Personal Care",
    description:
      "Shop 100% authentic skincare, makeup, haircare, fragrance, and personal care products at Dew Mart BD with nationwide delivery.",
    images: [
      {
        url: OG_HERO_IMAGE,
        width: 1170,
        height: 780,
        alt: "Dew Mart BD — Authentic Beauty & Skincare",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dew Mart BD — Authentic Beauty, Skincare & Personal Care",
    description:
      "Shop 100% authentic skincare, makeup, haircare, fragrance, and personal care products at Dew Mart BD with nationwide delivery.",
    images: [OG_HERO_IMAGE],
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const categories = await fetchCategories();
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        <SmoothScrollProvider>
          <GsapProvider>
            <SettingsProvider>
              <CartProvider>
                <WishlistProvider>
                  <ScrollToTop />
                  <Navbar categories={categories} />
                  <CartDrawer />
                  <FlyToCart />
                  {children}
                  <Footer />
                  <WhatsAppButton />
                  <Analytics />
                </WishlistProvider>
              </CartProvider>
            </SettingsProvider>
          </GsapProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
