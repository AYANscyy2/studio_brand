import type { MetadataRoute } from "next";
import { studio } from "@/content/site";

// Written once at build time (static export).
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${studio.url}/sitemap.xml`,
  };
}
