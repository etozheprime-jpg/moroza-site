import type { NextConfig } from "next";

// Static export for GitHub Pages while there is no backend.
// When we move to Vercel + Supabase, remove `output: "export"` to get SSR/ISR.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
