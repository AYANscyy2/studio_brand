import type { Metadata } from "next";
import { studio } from "@/content/site";

/**
 * Shared Open Graph / X fields. Next merges metadata shallowly: a page that
 * sets `openGraph` replaces the root's whole `openGraph`, so pages spread
 * these instead of relying on the root's.
 */
export const openGraphBase = {
  type: "website",
  locale: "en_IN",
  siteName: studio.name,
} as const;

/**
 * `app/opengraph-image.png` (made by scripts/brand-images.mjs). Next adds the
 * file only where no page sets `openGraph`, so pageMetadata() names it.
 */
const ogImage = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: `${studio.name}: Your Instagram, turned into a store.`,
};

export const twitterBase = {
  card: "summary_large_image",
} as const;

type PageMetadata = {
  /** Page title; the layout's template adds " · d2a Studio". */
  title: string;
  description: string;
  /** Path from the site root, e.g. "/pricing". */
  path: string;
};

/** title, description, canonical URL and per-page OG / X tags for one page. */
export function pageMetadata({ title, description, path }: PageMetadata): Metadata {
  const fullTitle = `${title} · ${studio.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...openGraphBase, url: path, title: fullTitle, description, images: [ogImage] },
    twitter: { ...twitterBase, title: fullTitle, description },
  };
}
