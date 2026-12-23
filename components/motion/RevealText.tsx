"use client";

import { useRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "./gsap";
import { isMobileViewport, prefersReducedMotion } from "./env";
import { whenNear } from "./near";
import { onceTrigger, textSplitVars, textTargets, textVars } from "./reveal-core";
import { stepAttr, useInSequence } from "./sequence-context";
import type { TextSplit } from "./presets";

type TextTag = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";

export type RevealTextProps = {
  as?: TextTag;
  children: ReactNode;
  className?: string;
  /** words: heading words rise through line masks. lines: paragraph lines rise. */
  split?: TextSplit;
  /** ScrollTrigger start, e.g. "top 85%". Defaults to the preset. */
  start?: string;
  duration?: number;
  stagger?: number;
  ease?: string;
  delay?: number;
  from?: gsap.TweenVars;
  /** Only inside <RevealSequence>: timeline position, e.g. "-=0.8". */
  position?: string | number;
} & Omit<ComponentPropsWithoutRef<"div">, "children" | "className">;

/**
 * Text that reveals by words or lines. Server-rendered fully visible; the
 * hidden state is set by GSAP, so without JS (or with reduced motion) the
 * text is simply there. On scroll only headings ("words") move; paragraphs
 * ("lines") are simply there, and rise only inside a hero's <RevealSequence>.
 */
export function RevealText({
  as = "div",
  children,
  className,
  split = "words",
  start,
  duration,
  stagger,
  ease,
  delay,
  from,
  position,
  ...rest
}: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);
  const inSequence = useInSequence();
  const Tag = as as ElementType;

  useGSAP(
    (_, contextSafe) => {
      const el = ref.current;
      if (!el || !contextSafe || inSequence || prefersReducedMotion() || split === "lines") return;

      const mobile = isMobileViewport();

      // Split only once it's near the screen (near.ts); left alone if it's
      // already on screen, so a refresh halfway down never makes it blink.
      const build = contextSafe(() => {
        // autoSplit re-splits after fonts load / on resize and keeps the
        // returned animation's progress, so lines always match the layout.
        SplitText.create(el, {
          ...textSplitVars(split, el),
          autoSplit: true,
          onSplit(self) {
            const targets = textTargets(self, split);
            const v = textVars(split, mobile, { duration, stagger, ease, delay, from });

            return gsap.fromTo(targets, v.from, {
              ...v.to,
              scrollTrigger: onceTrigger(el, start ?? v.start),
              // One-shot: once it has played, put the text back as it was (as
              // <RevealSequence> does). Played headings then never re-split,
              // which every heading did at once when any font face loaded (a
              // ~0.5 s freeze as the offer popup's italic came in).
              onComplete: () => self.revert(),
            });
          },
        });
      });
      return whenNear(el, build);
    },
    { scope: ref },
  );

  const seq = inSequence
    ? stepAttr({ kind: "text", split, position, duration, stagger, ease, from })
    : undefined;

  return (
    <Tag ref={ref} className={className} {...seq} {...rest}>
      {children}
    </Tag>
  );
}
