import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  allowedDevOrigins: ["192.168.0.161", "localhost", "127.0.0.1"],
  images: {
    // Laravel API images are served from localhost:8000 (private IP) in dev;
    // Next 16 blocks optimizer fetches to local IPs by default (400).
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      { protocol: "http", hostname: "ecom.test" },
      { protocol: "http", hostname: "localhost" },
      { protocol: "http", hostname: "127.0.0.1" },
      { protocol: "https", hostname: "**" },
    ],
  },
  async redirects() {
    return [
      { source: "/men", destination: "/category/skincare", permanent: false },
      { source: "/women", destination: "/category/makeup", permanent: false },
      { source: "/kids", destination: "/category/mom-baby", permanent: false },
      { source: "/festival-26", destination: "/best-deals", permanent: false },
      { source: "/puja-2026", destination: "/best-deals", permanent: false },
      { source: "/aspire", destination: "/new-in", permanent: false },
      { source: "/accessories", destination: "/category/body-bath", permanent: false },
    ];
  },
};

export default nextConfig;
