import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    const backend = (process.env.API_BASE_URL || "http://localhost:3002")
      .trim()
      .replace(/\/+$/, "");
    return [
      {
        source: "/api/backend/products/:path*",
        destination: `${backend}/products/:path*`,
      },
    ];
  },
};
export default nextConfig;
