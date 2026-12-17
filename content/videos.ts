import type { ProcessStep } from "./site";

/**
 * Looping background videos (sources: assets/d2a-animated video). Each one
 * has a wide 1920×1080 cut and a tall 1080×1920 phone cut; files are in
 * public/video as webm (VP9), mp4 (H.264, for older iPhones) and a webp
 * poster of the first frame, so the switch from poster to video doesn't show.
 */
export type LoopVideoFile = { webm: string; mp4: string; poster: string };
export type LoopVideoSet = { wide: LoopVideoFile; tall: LoopVideoFile };

function files(name: string): LoopVideoFile {
  return {
    webm: `/video/${name}.webm`,
    mp4: `/video/${name}.mp4`,
    poster: `/video/${name}.webp`,
  };
}

function set(name: string): LoopVideoSet {
  return { wide: files(name), tall: files(`${name}-mobile`) };
}

export const videos = {
  /** Home hero: particles form your feed, a bag, ₹, a tick. */
  spark: set("spark"),
  /** /work hero: an ice-cream cone, a mountain, a shield, then "yours, next". */
  work: set("work"),
  /** /pricing hero: the three price tags, then 30 / 40 / 30. */
  pricing: set("pricing"),
  /** /about hero: a moon (the dream), an arrow (the action), then the d2a symbol. */
  about: set("about"),
  /** /contact hero: WhatsApp, email, Instagram, then a paper plane for the form. */
  contact: set("contact"),
  /** /creators hero: your audience, your own site, brand deals, then ₹ paid to your account. */
  creators: set("creators"),
  /** /concept hero: a swirl of light particles gathers into a glowing orb. */
  concept: set("concept"),
  /**
   * Home "The problem": a "DM for price" shutter rolls up on a stocked shop.
   * One 720×868 cut for every size, cropped around the shop from the wide
   * source (hero-bg-dukaan), whose shop sits against the right edge.
   */
  dukaan: { wide: files("dukaan"), tall: files("dukaan") },
  /** Final CTA: a little d2a printer prints order slips. */
  receipt: set("receipt"),
  /** /concept form box (square, on ink, one cut): a 3×3 Instagram feed; three posts fly into an empty store page, which fills in. */
  conceptPreview: { wide: files("concept-preview"), tall: files("concept-preview") },
  /** /creators form box (square, on ink, one cut): followers drift into a link-in-bio site on its own domain; deals, a sale, a subscriber arrive. */
  creatorsPreview: { wide: files("creators-preview"), tall: files("creators-preview") },
  /**
   * Offer popup (on ink, 8 s): an empty store sketch filling in. wide = the
   * dialog's 4:5 box (864×1080); tall = the phone sheet's short wide strip
   * (1280×600, popup-preview-phone), so "tall" here only means "phone".
   */
  popupPreview: { wide: files("popup-preview"), tall: files("popup-preview-phone") },
} satisfies Record<string, LoopVideoSet>;

/**
 * "How it works" step videos (sources: assets/how-it-works-videos). Square,
 * 3.6 s, played once and held on the last frame; the webp poster is that
 * final frame. Background flat #EEE7DC (--color-ivory-deep). No text inside:
 * number, title and progress sit over them in HTML.
 */
export type StepVideoFile = {
  webm: string;
  mp4: string;
  poster: string;
  width: 1440;
  height: 1440;
};

function step(name: string): StepVideoFile {
  return {
    webm: `/video/steps/${name}.webm`,
    mp4: `/video/steps/${name}.mp4`,
    poster: `/video/steps/${name}.webp`,
    width: 1440,
    height: 1440,
  };
}

export const stepVideos: Record<ProcessStep["id"], StepVideoFile> = {
  /** Feed grid → d2a → a homepage on a phone. */
  concept: step("step-01-free-concept"),
  /** A voice wave between two people, then one package is picked. */
  call: step("step-02-short-call"),
  /** The quote writes itself, then a wine seal. */
  quote: step("step-03-written-quote"),
  /** First payment part, the sheet fills, the delivery clock starts. */
  advance: step("step-04-advance-content"),
  /** Scroll the design on a phone, tap, approved, second part. */
  approval: step("step-05-design-approval"),
  /** Last part, switch on, live dot, orders rising, keys handed over. */
  launch: step("step-06-go-live"),
};
