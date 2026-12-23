/**
 * Builders shared by the standalone components (<RevealText>, <Reveal>) and
 * <RevealSequence>. They turn a preset plus overrides into from/to vars, so
 * both paths produce exactly the same motion.
 */
import { gsap, SplitText } from "./gsap";
import { scaleDuration } from "./env";
import {
  ELEMENT_PRESETS,
  TEXT_PRESETS,
  type ElementVariant,
  type TextSplit,
} from "./presets";

export type MotionOverrides = {
  duration?: number;
  stagger?: number;
  ease?: string;
  delay?: number;
  /** Replaces the preset's hidden start state. */
  from?: gsap.TweenVars;
};

type FromTo = { from: gsap.TweenVars; to: gsap.TweenVars };

/** Reset values for every property a reveal might start from. */
function settled(from: gsap.TweenVars): gsap.TweenVars {
  const to: gsap.TweenVars = {};
  for (const key of Object.keys(from)) {
    if (key === "opacity" || key === "autoAlpha" || key === "scale") to[key] = 1;
    else to[key] = 0;
  }
  return to;
}

/* ---------- text ---------- */

/**
 * Headings split by words on every screen (phones too: they used to rise as
 * whole lines). Splitting is cheap as long as no stylesheet rule has a state
 * inside :has() (see CLAUDE.md, Motion), and scroll headings are split only
 * once they're near the screen (near.ts).
 */

/**
 * aria "auto" puts the text in an aria-label and hides the pieces, but
 * aria-label isn't allowed on a plain <p>/<span>. There we use "none": the
 * pieces stay readable text in reading order.
 */
function splitAria(el: Element): SplitText.Vars["aria"] {
  return /^H[1-6]$/.test(el.tagName) || el.hasAttribute("role") ? "auto" : "none";
}

export function textSplitVars(mode: TextSplit, el: Element): SplitText.Vars {
  return {
    type: mode === "words" ? "words,lines" : "lines",
    linesClass: "line-mask",
    aria: splitAria(el),
  };
}

/** Mask each line so words clip inside it; returns what should animate. */
export function textTargets(self: SplitText, mode: TextSplit): Element[] {
  gsap.set(self.lines, { overflow: "hidden", display: "block" });
  return mode === "words" ? self.words : self.lines;
}

export function textVars(
  split: TextSplit,
  mobile: boolean,
  o: MotionOverrides = {},
): FromTo & { start: string } {
  const p = TEXT_PRESETS[split];
  const from = { ...(o.from ?? p.from) };
  return {
    from,
    to: {
      ...settled(from),
      duration: scaleDuration(o.duration ?? p.duration, mobile),
      stagger: o.stagger ?? p.stagger,
      ease: o.ease ?? p.ease,
      delay: o.delay ?? 0,
    },
    start: p.start,
  };
}

/* ---------- single elements ---------- */

export function elementVars(
  variant: ElementVariant,
  mobile: boolean,
  o: MotionOverrides & { fromMobile?: gsap.TweenVars } = {},
): FromTo & { start: string } {
  const p = ELEMENT_PRESETS[variant];
  const from = { ...((mobile ? o.fromMobile : undefined) ?? o.from ?? p.from) };
  return {
    from,
    to: {
      ...settled(from),
      duration: scaleDuration(o.duration ?? p.duration, mobile),
      ease: o.ease ?? p.ease,
      delay: o.delay ?? 0,
    },
    start: p.start,
  };
}

/** ScrollTrigger config used by every one-shot reveal. */
export function onceTrigger(trigger: Element, start: string): ScrollTrigger.Vars {
  return { trigger, start, toggleActions: "play none none none" };
}
