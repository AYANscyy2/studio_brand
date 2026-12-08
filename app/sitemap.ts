import type { MetadataRoute } from "next";
import { clients, nav, studio } from "@/content/site";

// Written once at build time (static export).
export const dynamic = "force-static";

/** Every page, from the same content the nav and the work pages use. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...nav.links.map((link) => link.href),
    nav.cta.href,
    ...nav.secondary.map((link) => link.href),
    ...nav.legal.map((link) => link.href),
    ...clients.map((client) => `/work/${client.slug}`),
  ];

  return [...new Set(paths)].map((path) => ({
    url: path === "/" ? studio.url : `${studio.url}${path}`,
  }));
}
