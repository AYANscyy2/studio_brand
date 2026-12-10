/**
 * A client case study: a card on / and /work, and a page at /work/[slug].
 * The data lives in content/site.ts (`clients`). Empty arrays are hidden.
 */

/**
 * A screenshot in /public. width and height are the image's real pixel size,
 * so the case-study page can show it uncropped (desktop or phone).
 */
export type Screenshot = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** A tighter crop for narrow project cards. */
  mobileCard?: { src: string; width: number; height: number };
};

export type CaseStudy = {
  /** URL segment: /work/[slug]. */
  slug: string;
  name: string;
  /** The live site. */
  url: string;
  /** A few words: what the client is ("Ice-cream brand"). */
  kind: string;
  /** One line: what the brand is and what the site does. */
  summary: string;
  /** The lead case study gets the wide card. */
  lead: boolean;
  /** Paragraphs: the brand and what they needed. */
  overview: string[];
  /** What we built, one item per line. */
  built: string[];
  /** Results, one per line. Real numbers only. */
  results: string[];
  /** The first one is the card image and the big shot under the hero. */
  screenshots: Screenshot[];
};
