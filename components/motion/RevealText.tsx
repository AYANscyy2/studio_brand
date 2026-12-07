"use client";

import { useRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "./gsap";
import { isMobileViewport, prefersReducedMotion } from "./env";
import { onLoaderDone } from "./loader-events";
import { onceTrigger, textMode, textSplitVars, textTargets, textVars } from "./reveal-core";
import { stepAttr, useInSequence } from "./sequence-context";
import type { TextSplit } from "./presets";

type TextTag = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";

export type RevealTextProps = {
  as?: TextTag;
  children: ReactNode;
  className?: string;
  /** words: heading words rise through line masks. lines: paragraph lines rise. */
  split?: TextSplit;
  /** scroll: when it enters the viewport. loader: as soon as the loader is gone. */
  trigger?: "scroll" | "loader";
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
 * text is simply there.
 */
export function RevealText({
  as = "div",
  children,
  className,
  split = "words",
  trigger = "scroll",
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
    () => {
      const el = ref.current;
      if (!el || inSequence || prefersReducedMotion()) return;

      const mobile = isMobileViewport();
      const mode = textMode(split, mobile);
      let unsubscribe: (() => void) | undefined;

      // autoSplit re-splits after fonts load / on resize and keeps the
      // returned animation's progress, so lines always match the layout.
      SplitText.create(el, {
        ...textSplitVars(mode, el),
        autoSplit: true,
        onSplit(self) {
          const targets = textTargets(self, mode);
          const v = textVars(split, mobile, { duration, stagger, ease, delay, from });

          if (trigger === "scroll") {
            return gsap.fromTo(targets, v.from, {
              ...v.to,
              scrollTrigger: onceTrigger(el, start ?? v.start),
            });
          }

          const tween = gsap.fromTo(targets, v.from, { ...v.to, paused: true });
          unsubscribe?.();
          unsubscribe = onLoaderDone(() => tween.play());
          return tween;
        },
      });

      return () => unsubscribe?.();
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
