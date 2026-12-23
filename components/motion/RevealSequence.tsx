"use client";

import { useRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "./gsap";
import { isMobileViewport, prefersReducedMotion } from "./env";
import { markIntroReady, onHeroStart } from "./loader-events";
import { elementVars, onceTrigger, textSplitVars, textTargets, textVars } from "./reveal-core";
import { SequenceContext, STEP_ATTR, type SequenceStep } from "./sequence-context";

/** "-=0.5", "+=1", "<", ">0.2": placed relative to the steps before it. */
function isRelative(position: string | number | undefined): boolean {
  return typeof position === "string" && /^([-+]=|[<>])/.test(position);
}

export type RevealSequenceProps = {
  as?: "div" | "section" | "header";
  children: ReactNode;
  className?: string;
  /** loader: plays as the first-visit loader opens, two frames after mounting otherwise (heroes). mount: on mount. scroll: when it enters view. */
  trigger?: "mount" | "scroll" | "loader";
  start?: string;
  /** Delay before the whole timeline starts. */
  delay?: number;
} & Omit<ComponentPropsWithoutRef<"section">, "children" | "className">;

/**
 * Plays several <RevealText> / <Reveal> children on ONE timeline, in DOM
 * order, each at its `position` ("-=0.8", "<", …). Used where reveals overlap
 * in a set rhythm, like the hero.
 */
export function RevealSequence({
  as = "div",
  children,
  className,
  trigger = "mount",
  start = "top 80%",
  delay = 0,
  ...rest
}: RevealSequenceProps) {
  const ref = useRef<HTMLElement>(null);
  const Tag = as as ElementType;

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || prefersReducedMotion()) return;

      const mobile = isMobileViewport();
      const tl = gsap.timeline({
        paused: trigger === "loader",
        delay,
        scrollTrigger: trigger === "scroll" ? onceTrigger(root, start) : undefined,
      });

      const splits: SplitText[] = [];
      // One-shot: once it has played, put the text back as it was, so later
      // resizes or rotations re-wrap it naturally instead of keeping the
      // lines measured at load.
      tl.eventCallback("onComplete", () => splits.forEach((s) => s.revert()));

      let first = true;
      root.querySelectorAll<HTMLElement>(`[${STEP_ATTR}]`).forEach((el) => {
        // Only what's on show: a step hidden with display:none (the other
        // layout's copy, e.g. /contact's two intros) is left alone; GSAP
        // would move it into <html> to measure it and restyle the page.
        if (el.getClientRects().length === 0) return;
        const step = JSON.parse(el.getAttribute(STEP_ATTR) ?? "{}") as SequenceStep;
        // The first step has nothing to overlap: an offset like HERO_PRESET.heading's
        // "-=0.5" would start it before the timeline, half played on the first frame
        // (the /about and /contact headings, which have no label above them).
        const position = first && isRelative(step.position) ? 0 : step.position;
        first = false;

        if (step.kind === "text") {
          // Words on every screen for the heading, lines for the intro.
          // Created inside the useGSAP context, so it's reverted on cleanup.
          const split = SplitText.create(el, textSplitVars(step.split, el));
          splits.push(split);
          const v = textVars(step.split, mobile, step);
          tl.fromTo(textTargets(split, step.split), v.from, v.to, position);
        } else {
          const v = elementVars(step.variant, mobile, step);
          tl.fromTo(el, v.from, v.to, position);
        }
      });
      // Every step now holds its own start state: what waited hidden behind
      // html[data-intro] since the first paint can show (this same frame).
      markIntroReady();
      // As the loader opens, or two frames from now without one (onHeroStart).
      if (trigger === "loader") return onHeroStart(() => tl.play());
    },
    { scope: ref },
  );

  return (
    <SequenceContext.Provider value={true}>
      <Tag ref={ref} className={className} {...rest}>
        {children}
      </Tag>
    </SequenceContext.Provider>
  );
}
