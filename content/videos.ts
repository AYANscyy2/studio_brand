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
} satisfies Record<string, LoopVideoSet>;
