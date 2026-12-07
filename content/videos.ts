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
  /**
   * Home "The problem": a "DM for price" shutter rolls up on a stocked shop.
   * Tall cut only: its box always uses it (the wide cut's shop hugs the edge).
   */
  dukaan: { wide: files("dukaan-mobile"), tall: files("dukaan-mobile") },
  /** Final CTA: a little d2a printer prints order slips. */
  receipt: set("receipt"),
} satisfies Record<string, LoopVideoSet>;
