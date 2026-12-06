import type { NextConfig } from "next";

// Static export for Cloudflare Pages. No server: no route handlers,
// no server actions, and every dynamic route needs generateStaticParams.
const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
