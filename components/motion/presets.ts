/**
 * Shared motion values, copied from the original landing components so every
 * section moves the same way. Change a value here and the whole site follows.
 *
 * Note on eases: the old code passed strings like "cubic-bezier(0.16, 1, 0.3, 1)"
 * to GSAP. GSAP doesn't parse those and silently falls back to its default,
 * "power1.out", so that's what the site has actually been showing. We use
 * "power1.out" explicitly to keep the look identical.
 */

import type { SequenceStep } from "./sequence-context";

/** --ease-kinetic, for framer-motion and CSS (GSAP can't parse cubic-bezier strings). */

export const EASE_KINETIC = [0.7, 0, 0.3, 1] as const;

/** EASE_KINETIC as a GSAP ease (registered with CustomEase in ./gsap). */
export const EASE_KINETIC_GSAP = "kinetic";

export const EASE = {
  /** heading words rising through line masks: a soft start and a long,
      gentle landing (power4.out at 0.7 s read as a snap) */
  rise: "power3.out",
  /** paragraph lines, fades, images */
  out: "power3.out",
  /** what the old "cubic-bezier(...)" strings actually rendered as */
  soft: "power1.out",
} as const;

/** Below this width reveals get shorter (matches the old `innerWidth < 768`). */
export const MOBILE_MAX_WIDTH = 767;
/** Durations on mobile are multiplied by this. */
export const MOBILE_DURATION_SCALE = 0.75;

/**
 * Scroll reveals (near.ts) are built (text split, start state set, trigger
 * made) once they're within this share of a screen below the window, not
 * all at once as the page starts. Anything already on screen then is left
 * as it was painted.
 */
export const NEAR_PRESET = { ahead: 0.5 } as const;

export type TextSplit = "words" | "lines";

export const TEXT_PRESETS = {
  /** Headings: words rise through line masks as they come on screen, on
      every screen size (phones too). */
  words: {
    from: { yPercent: 110, opacity: 0 },
    duration: 0.9,
    stagger: 0.05,
    ease: EASE.rise,
    start: "top 95%",
  },
  /** Paragraph lines rise in: only inside a hero's <RevealSequence>. On
      scroll, paragraphs are simply there (RevealText skips them). */
  lines: {
    from: { yPercent: 105, opacity: 0 },
    duration: 0.85,
    stagger: 0.1,
    ease: EASE.out,
    start: "top 80%",
  },
} as const;

export type ElementVariant = "fade" | "image" | "backdrop";

export const ELEMENT_PRESETS = {
  /** Small things fading up: only inside a hero's <RevealSequence> or on
      mount. On scroll, they are simply there (Reveal skips them). */
  fade: {
    from: { opacity: 0, y: 16 },
    duration: 0.65,
    ease: EASE.out,
    start: "top 88%",
  },
  /** Images rise from below and settle from a slight zoom. */
  image: {
    from: { opacity: 0, y: 40, scale: 1.03 },
    duration: 0.9,
    ease: EASE.out,
    start: "top 95%",
  },
  /** Full-bleed backgrounds (hero videos): fade up from ink, settle from a slow zoom. */
  backdrop: {
    from: { opacity: 0, scale: 1.08 },
    duration: 1.4,
    // The hero heading's ease, so the video comes in at the same pace as the words.
    ease: EASE.rise,
    start: "top 85%",
  },
} as const;

export type StaggerVariant = "fade" | "card";

/**
 * <Stagger>. "fade" lists (list items, rows, links) are simply there: no
 * motion, so nothing on screen waits to appear. Cards lift in quickly as
 * they come on screen (package cards, What you get, contact tiles).
 */
export const STAGGER_PRESETS = {
  card: {
    from: { opacity: 0, y: 24 },
    duration: 0.6,
    stagger: 0.06,
    ease: EASE.out,
    start: "top 95%",
  },
} as const;

/**
 * Page heroes (home Hero and PageHero), on one <RevealSequence>: the label fades in, heading words rise, then the intro lines
 * and the buttons overlap in. The background video starts with the text, at
 * the top of the timeline: it fades up from ink and settles from a slow zoom
 * underneath (`video.layer`), and its pause button follows (`video.control`).
 */
const HERO_FROM = { yPercent: 100, opacity: 0 };

export const HERO_PRESET = {
  // Quick: the hero is the first thing on the page, so it's in place in about a second.
  delay: 0,
  heading: { from: HERO_FROM, duration: 1.0, stagger: 0.07, ease: EASE.rise, position: "-=0.5" },
  intro: { from: HERO_FROM, duration: 0.6, stagger: 0.06, ease: EASE.soft, position: "-=0.6" },
  actions: { position: "-=0.4" },
  video: {
    layer: {
      kind: "element",
      variant: "backdrop",
      // 0 = the timeline's start, with the label, though it sits last in the DOM.
      position: 0,
      // Smaller zoom on phones: the tall cut already fills the screen.
      fromMobile: { opacity: 0, scale: 1.04 },
    },
    // "<0.8" = 0.8s after the layer starts.
    control: { kind: "element", variant: "fade", position: "<0.8" },
  } satisfies Record<"layer" | "control", SequenceStep>,
} as const;

/** Navbar: drops in as the loader opens, hides on scroll down, returns on scroll up. */
export const NAV_PRESET = {
  enter: { from: { yPercent: -100 }, delay: 0.2, duration: 1.0, ease: EASE.soft },
  hide: { duration: 0.55, ease: "power3.inOut" },
  show: { duration: 0.65, ease: EASE.soft },
  /** px of scroll in one step before the nav hides / returns */
  hideAfter: 6,
  showAfter: 4,
} as const;

/**
 * First-visit moon loader (components/motion/Loader.tsx). Seconds on one
 * timeline, the same on phone and desktop.
 */
/**
 * GSAP eases as CSS cubic-béziers (the standard approximations), for the few
 * animations the browser plays by itself, such as the loader's intro.
 */
export const CSS_EASE = {
  /** power3.out */
  out: "cubic-bezier(0.165, 0.84, 0.44, 1)",
  /** power2.inOut */
  inOut: "cubic-bezier(0.645, 0.045, 0.355, 1)",
  /** power2.in */
  in: "cubic-bezier(0.55, 0.055, 0.675, 0.19)",
} as const;

/**
 * First-visit loader. The intro (wordmark, count, moon, labels) is plain CSS,
 * so it starts with the first frame and runs smoothly even while the page's
 * code is still loading. Times in seconds; phones play it at
 * MOBILE_DURATION_SCALE. Once the intro has played and the fonts are in, GSAP
 * fades it and opens the moon onto the page.
 */
export const LOADER_PRESET = {
  /** wordmark rises 10px and fades in */
  wordmark: { at: 0, y: 10, duration: 0.6, ease: CSS_EASE.out },
  /** the moon waxes from new to full: the intro ends here */
  wax: { at: 0.1, duration: 1.3, ease: CSS_EASE.inOut },
  /** stage labels change at these times; GO LIVE stays */
  stages: [0.1, 0.45, 0.8, 1.15],
  stageIn: { duration: 0.2, ease: CSS_EASE.out },
  stageOut: { duration: 0.15, ease: CSS_EASE.in },
  /** once the moon is full, wait at most this long for the fonts */
  fontWait: 0.5,
  /** then: a beat at full before the fade */
  hold: 0,
  /** wordmark and label fade out (times from here on: after the hold) */
  fadeOut: { at: 0, duration: 0.25, ease: EASE.soft },
  /** markLoaderDone(): the hero starts rising under the curtain */
  hero: { at: 0 },
  /** moon → window, then the hole grows to the screen */
  open: { at: 0.15, duration: 0.8, ease: EASE_KINETIC_GSAP },
  /** the wine ring on the hole's edge fades out */
  ring: { at: 0.5, duration: 0.3 },
  /** safety net once the loader has started: finish no matter what */
  safetyMs: 6000,
} as const;

/** Announcement bar: a steady crawl at the same speed on every screen; hover eases it to a stop. */
export const ANNOUNCEMENT_PRESET = {
  pxPerSecond: 45,
  hover: { duration: 0.6, ease: "power2.out" },
} as const;

/** Mobile menu: panel drops, link letters rise, then the CTA and contact row. */
export const MENU_PRESET = {
  open: {
    panel: { duration: 0.75, ease: "expo.out" },
    chars: { from: { yPercent: 110, opacity: 0 }, duration: 0.65, stagger: 0.018, ease: EASE.out, position: "-=0.35" },
    rest: { from: { opacity: 0, y: 20 }, duration: 0.55, stagger: 0.08, ease: EASE.out, position: "-=0.3" },
  },
  close: {
    rest: { duration: 0.25, ease: "power2.in" },
    chars: { to: { yPercent: 60, opacity: 0 }, duration: 0.35, stagger: 0.012, ease: "power2.in", position: "-=0.1" },
    panel: { duration: 0.65, ease: "expo.in", position: "-=0.15" },
  },
} as const;

/**
 * Timeline (from the old landing Process section): the line draws as you
 * scroll; each step's marker pops, its connector draws, then its card rises.
 */
export const TIMELINE_PRESET = {
  line: { start: "top 60%", end: "bottom 80%" },
  item: {
    start: "top 90%",
    /** Steps hide again if you scroll back above them, as before. */
    toggleActions: "play none none reverse",
  },
  marker: { from: { scale: 0, opacity: 0 }, duration: 0.6, ease: "back.out(2)" },
  connector: { duration: 0.4, ease: "power2.out", position: "-=0.2" },
  card: { from: { opacity: 0, y: 40 }, duration: 1.2, ease: EASE.out, position: "-=0.4" },
} as const;

/**
 * Accordion (from the old landing FAQ): answers open and close over 0.4s on
 * the old cubic-bezier(0.16, 1, 0.3, 1), which is expo.out. The plus turns
 * 45° with a CSS transition (see Accordion.tsx), like the old "anticipate".
 */
export const ACCORDION_PRESET = {
  panel: { duration: 0.4, ease: "expo.out" },
} as const;

/** Live text that changes as someone types (concept preview): a short fade-up. */
export const SWAP_PRESET = {
  from: { opacity: 0, y: 6 },
  duration: 0.35,
  ease: EASE.out,
} as const;

/**
 * Home "How it works" (<StepVideo> and the sticky card): a step is active
 * while its text crosses the middle of the screen; the card crossfades to
 * its video. Videos load ~400px before they reach the screen; on phones each
 * plays once when 60% of its card is in view.
 */
export const STEP_PRESET = {
  active: { start: "top center", end: "bottom center" },
  progress: { start: "top center", end: "bottom center" },
  crossfadeMs: 300,
  loadMargin: "400px 0px",
  playThreshold: 0.6,
} as const;

/** Craft / Philosophy headings: words brighten as you scroll. */
export const SCRUB_PRESET = {
  /** Faint enough to see the effect, never so faint it looks disabled. */
  fromOpacity: 0.35,
  stagger: 0.2,
  /** Done by the time the text's bottom reaches the middle of the screen. */
  start: "top 90%",
  end: "bottom 55%",
  mobileStart: "top 90%",
  mobileEnd: "bottom 55%",
} as const;

/** Hero exit (<ScrollFog>): the hero sinks into black fog as the page covers it. */
export const SCROLL_FOG_PRESET = {
  /** Fully black once this share of the hero has been scrolled past. */
  end: 0.9,
  scale: 0.94,
  yPercent: -4,
} as const;

/**
 * <Immerse>: a panel that bleeds past its column starts clipped to the column
 * as a rounded card (full height: it only opens sideways) and opens to its
 * full size as you scroll (form video panels). Wide = the sticky layout: from
 * when its column's top is 85% down the screen until it reaches the top (the
 * navbar hides on the way down, so the panel fills the screen). Narrow =
 * stacked layout.
 */
export const IMMERSE_PRESET = {
  wideQuery: "(min-width: 1024px)",
  wide: { start: "top 85%", end: "top top" },
  narrow: { start: "top 90%", end: "top 35%" },
  /** The card's corner radius. */
  radius: 32,
} as const;

/**
 * The first-visit offer (components/offer/): the dialog rises in over a
 * fading backdrop; on phones the sheet slides up. Closing is quicker. The
 * pill that reopens it fades up. None of it under reduced motion.
 */
export const OFFER_PRESET = {
  backdrop: { duration: 0.4, ease: EASE.out },
  dialog: { from: { opacity: 0, y: 24, scale: 0.98 }, duration: 0.6, ease: EASE.out },
  sheet: { from: { yPercent: 100 }, duration: 0.55, ease: "expo.out" },
  close: { duration: 0.3, ease: "power2.in" },
  pill: { from: { opacity: 0, y: 16 }, duration: 0.5, ease: EASE.out },
  /** Claimed, "See the prices": the 10%-off amounts come in, one card after another. */
  prices: { from: { opacity: 0, y: 12 }, tween: { duration: 0.6, ease: EASE.out, stagger: 0.08 } },
  /** A swipe down this far (px), or this fast (px/ms), closes the sheet. */
  swipeClose: { distance: 96, velocity: 0.6 },
} as const;

/**
 * Home "The problem" slider (components/home/ProblemSlider.tsx). One
 * timeline per niche, in seconds; `line` is where the line sits as a share
 * of the box from the left (store side = right of it). The next niche starts
 * at `next`. On phones the panel under the photo wipes over in `sweep`.
 */
export const PROBLEM_PRESET = {
  rest: 50,
  /** All feed: the line closes to the right while the photos cross-fade. */
  close: { at: 0, duration: 0.55, ease: EASE_KINETIC_GSAP },
  photo: { at: 0, duration: 0.45, ease: "power1.inOut" },
  /** Left DMs, then the right ones (seen only while it's all feed). */
  dms: { at: [0.6, 0.95, 1.3, 1.65], more: [1.1, 1.6, 2.0] },
  pop: { from: { opacity: 0, y: 16, scale: 0.8 }, duration: 0.35, ease: "back.out(1.6)" },
  dmForPrice: { at: 2.35, from: { opacity: 0, scale: 0.6 }, duration: 0.4, ease: "back.out(1.6)" },
  sweep: { at: 3.3, duration: 1.2, ease: EASE_KINETIC_GSAP },
  /** Name, price, options, button rise in, one after another. */
  product: { at: 3.8, from: { opacity: 0, y: 24 }, duration: 0.6, stagger: 0.12, ease: EASE.out },
  next: 6.8,
  /** Autoplay starts when this share of the box is on screen. */
  startShare: 1 / 3,
  /** The other four photos load when the box is this close. */
  loadMargin: "600px 0px",
} as const;

/**
 * Footer eclipse (components/layout/FooterScene.tsx).
 * - Rise, tied to the scroll (0 = the sky's top reaches the bottom of the
 *   screen, 1 = the sky's bottom does): the moon rises from this share of
 *   the sky's height below its place; phones (below lg) rise less. `scrub`
 *   is the catch-up in seconds, so it glides instead of following each
 *   wheel step.
 * - Text: invisible while the moon rises, then played (not scrubbed, which
 *   looked choppy with a wheel) once the sky's `text.start` point reaches
 *   the bottom of the screen: each headline line's words (through the
 *   line's mask, as heading words rise everywhere), then buttons. It
 *   plays once per visit to the page and stays when you scroll back up.
 * The ring's slow drift is CSS (eclipse-drift in globals.css).
 */
export const FOOTER_PRESET = {
  rise: { desktop: 0.34, phone: 0.15, ease: "power1.out" },
  text: {
    start: "70% bottom",
    /** each headline line's words, through the line's mask */
    line: { from: { yPercent: 110 }, duration: TEXT_PRESETS.words.duration + 0.2, stagger: TEXT_PRESETS.words.stagger, ease: EASE.rise },
    fade: { from: { opacity: 0, y: 20 }, duration: 0.8, ease: EASE.out },
    stagger: 0.1,
  },
  scrub: 0.8,
  /** From Tailwind's lg the desktop layout and rise apply; below it, the phone ones. */
  desktopQuery: "(min-width: 64rem)",
  phoneQuery: "(max-width: 63.99rem)",
} as const;

/**
 * Home work flight (components/home/WorkFlight.tsx). The path, positions and
 * per-layout numbers are in components/home/work-flight/layout.ts (copied
 * from the approved design); these are the loop's own timings.
 */
export const WORK_FLIGHT_PRESET = {
  /** The flight runs only here; otherwise the still layout. Same rule as the `flight:` variant in globals.css. */
  query: "(scripting: enabled) and (prefers-reduced-motion: no-preference)",
  /** The phone layout: below 900px wide, or taller than wide. Else desktop (`flight-wide:`). */
  phoneQuery: "(width < 900px), (orientation: portrait)",
  /** Touch (no Lenis): the view follows the scroll by this share of the distance each frame. */
  glide: 0.14,
  /** The mouse tilt follows the pointer by this share each frame. */
  mouse: 0.08,
  /** Pointing at the button eases in and out by this share each frame. */
  hover: 0.14,
  /** The round window opens in this long (ms). */
  openMs: 1500,
  /** Project 1's images (and the flight's code) load when the section is this many screens away. */
  loadAhead: 1.5,
  /** Touch: resizes that change only the height by less than this (px: the address bar) are ignored. */
  addressBar: 120,
  /** Without a mouse, one poster at a time shows its real colours: the first after this long (ms), then every `wakeEvery`, each for `wakeFor`. */
  wakeFirst: 900,
  wakeEvery: 1500,
  wakeFor: 4200,
  /** After pointing at the button, they start again this long (ms) later. */
  wakeAfterBloom: 1800,
} as const;

/**
 * Night heroes on /about and /contact. Each plays once, after the loader,
 * beside the hero's own RevealSequence, the same on phone and desktop.
 * - moons: the five phases light up in order (opacity only).
 * - slip: the order slip drops from under the navbar and settles with a
 *   very small swing (it hangs from its top edge). Focus inside it ends
 *   the drop at once (OrderSlip).
 * - stamp: "Got it" lands on the slip once it's sent.
 */
export const NIGHT_PRESET = {
  moons: { from: 0.12, delay: 0.25, duration: 1.1, stagger: 0.28, ease: "expo.out" },
  slip: { from: { y: -60, rotation: -1.6 }, duration: 1.6, ease: "expo.out" },
  stamp: { from: { rotation: -24, scale: 1.7, opacity: 0 }, duration: 0.45, ease: "back.out(2.2)" },
} as const;

/**
 * Home packages as swing tags (components/home/PackageRail.tsx). Pairs are
 * [from, to]: screen heights in % for where the pole is on its way up, or
 * shares (0 to 1) of that distance. Lists of three are Launch, Store,
 * Signature. The numbers are the approved design's; per 1/60 s.
 */
export const PACKAGE_TAGS_PRESET = {
  wideQuery: "(min-width: 1024px)",
  narrowQuery: "(max-width: 1023.98px)",
  /** Desktop: one bunch in the middle of the pole, then each tag to its place. */
  wide: {
    fan: [98, 70],
    spread: [66, 20],
    tags: [
      [0.04, 0.86],
      [0.1, 0.94],
      [0.14, 1],
    ],
    pole: [0, 0.78],
    /** The pole's length while the tags are bunched. */
    poleFrom: 0.09,
    /** How far each tag is turned in the bunch, in degrees. */
    angles: [5, -1.6, -8],
    push: 3.4,
  },
  /** Phone and tablet: the bunch opens, then each tag straightens as it nears its pole. */
  narrow: {
    fan: [80, 35],
    catch: [95, 30],
    pole: [96, 60],
    angles: [0, 3.4, -3.2],
    push: 700,
  },
  /** The bunch is never perfectly neat: this share of the angles is there from the start. */
  fanFrom: 0.4,
  poleFollow: 0.2,
  spring: { pull: 0.024, drag: 0.29 },
  /** Heavier tags swing slower. max: the hardest push, in degrees. */
  pendulum: { weight: [0.004, 0.0035, 0.003], keep: 0.979, max: 5 },
  mouse: { reach: 260, push: 0.0045, max: 0.3 },
} as const;

/**
 * "Compare packages" flies through the hole in a price tag into /pricing
 * (components/home/through-tag). The camera's path, zoom, ring and fades are
 * the approved design's maths (flight.ts paint()); these are the loop's own
 * numbers.
 */
export const THROUGH_TAG_PRESET = {
  /** The tag flown through: Store (the middle one) here, Signature (the last, above the button) below. */
  wideQuery: PACKAGE_TAGS_PRESET.wideQuery,
  /** The whole flight (ms). */
  time: 1250,
  /** The new page's hero starts rising at this share of the flight. */
  heroAt: 0.36,
  /**
   * Before the new page is there, the browser plays the flight by itself
   * (the page change blocks the main thread): at full speed up to `early`,
   * then easing to a stop at `wait`, just under 2.5× zoom, where the flat
   * drawing of the tag would start.
   */
  early: 0.24,
  wait: 0.31,
  /** The flat drawing of the tags fades in over this zoom, and the copy goes (sharp edges at any zoom). */
  draw: [2.5, 4.5],
  /** After a wait for the new page, the camera gets back to full speed over about this long (ms), not in one jump. */
  resume: 150,
  /** The new page is in: frame by frame again after two frames this short (ms), or after `settleMs` anyway. */
  smoothFrame: 34,
  settleMs: 400,
  /** No new page after this long (ms): load it the plain way. */
  fallbackMs: 6000,
  /** Back during the flight: the copy stays until the home page is back, at most this long (ms). */
  backMs: 600,
  /** The flight's code loads when the button is this many screens away. */
  loadAhead: 1.5,
} as const;

/**
 * /pricing (components/pricing): cloth rolls that unroll, pads that tear,
 * and the quote's paper. The numbers are the approved design's (desktop.html and
 * phone.html: rolls(), pads(), tilt()); don't re-tune them. The maths is in
 * components/pricing/engine.ts. Sizes that must be right from the first
 * paint (the pads' height) are CSS, in globals.css ("Pricing page").
 */
export const PRICING_PRESET = {
  /**
   * Moving, or all laid out flat (reduced motion, no JavaScript, a window
   * lower than 540px). The same query as the pricing-live variant in globals.css.
   */
  query: "(prefers-reduced-motion: no-preference) and (scripting: enabled) and (min-height: 540px)",
  /** The three rolls (1024px and up) or the phone's one roll. */
  wideQuery: "(min-width: 1024px)",
  /**
   * soft(): on touch screens the cloth follows the scroll this share of the
   * way per 1/60 s, so it moves at the same speed at 60 and 120 Hz. Not where
   * Lenis runs: Lenis already glides.
   */
  soft: { share: 0.22, frame: 1000 / 60 },
  rolls: {
    /**
     * Three rolls. The cloth is laid down to `at` of the screen's height,
     * never less than `min` px; Signature keeps `keep` px on its roll (it
     * never runs out). The roll is `size[0] + size[1] × cloth left` px across
     * and fades out over the last `fade` px of a roll that does run out.
     */
    wide: { min: 182, at: 0.88, keep: 44, size: [26, 0.048], fade: [2, 40] },
    /** The phone's one roll; it takes a package's colour `colour` px into its cloth. */
    narrow: { min: 158, at: 0.9, keep: 40, size: [24, 0.024], colour: 6 },
    /** The roll sits this many px over the edge of the cloth. */
    overlap: 8,
    /** Close enough to stop following (px). */
    settle: 0.4,
  },
  pads: {
    /**
     * The pads stay on screen for `step` screens of scroll per sheet, and
     * `tail` more after the last one. `lead`: how far into the first step the
     * first sheet starts. Their sizes are in globals.css ("/pricing pads").
     */
    step: 0.8,
    tail: 0.3,
    lead: 0.04,
    /** Close enough to stop following (in sheets). */
    settle: 0.0008,
    /**
     * Each question rises `rise` px into place between `in` sheets before
     * its own (from the second on) and goes up as its sheets start to go,
     * between `out` sheets after it.
     */
    question: { in: [0.58, 0.28], out: [0.12, 0.4], rise: 46 },
    /**
     * Each sheet lets go `start` sheets after its question came, one pad
     * after another (`stagger`), and takes `length` to go. It peels off at
     * the right (tilting by `swing`° over the first `peel` of the way), then
     * from `fall` drops `drop` screens and `drift` px to the left, turning
     * `turn[0] + turn[1] × pad`° more. The last question's sheets stay.
     */
    sheet: { start: 0.12, length: 0.5, stagger: 0.13, peel: 0.35, swing: { wide: 4, narrow: 3 }, fall: 0.3, drop: 1.05, drift: 24, turn: [13, 4] },
    /** Sheets more than this many questions ahead aren't drawn (opacity 0). */
    ahead: 1.9,
  },
  quote: {
    /**
     * The paper lies tilted `tilt`° (1024px and up, or below) and
     * straightens as its top rises from `straight[0]` to `straight[1]` of
     * the screen's height. Close enough to stop following: `settle`.
     */
    tilt: { wide: 1.2, narrow: 1 },
    straight: [0.9, 0.2],
    settle: 0.002,
    /** Phones: the bar with the total goes once the paper's top is this many px above the screen's bottom. */
    bar: 70,
    /** "See the quote" (the phone's bar) brings the paper's top this many px below the screen's top. */
    see: 40,
  },
} as const;
