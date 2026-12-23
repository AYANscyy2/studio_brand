"use client";

import { useRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP } from "./gsap";
import { isMobileViewport, prefersReducedMotion, scaleDuration } from "./env";
import { whenNear } from "./near";
import { onceTrigger } from "./reveal-core";
import { STAGGER_PRESETS, type StaggerVariant } from "./presets";

export type StaggerProps = {
  as?: "div" | "ul" | "ol" | "section" | "dl";
  children: ReactNode;
  className?: string;
  /** fade: no motion, the items are simply there. card: cards lift in. */
  variant?: StaggerVariant;
  start?: string;
  duration?: number;
  stagger?: number;
  delay?: number;
} & Omit<ComponentPropsWithoutRef<"div">, "children" | "className">;

/** Lifts its direct children ("card") in one after another. Visible without JS. */
export function Stagger({
  as = "div",
  children,
  className,
  variant = "fade",
  start,
  duration,
  stagger,
  delay = 0,
  ...rest
}: StaggerProps) {
  const ref = useRef<HTMLElement>(null);
  const Tag = as as ElementType;

  useGSAP(
    (_, contextSafe) => {
      const el = ref.current;
      if (!el || !contextSafe || el.children.length === 0 || prefersReducedMotion() || variant === "fade") return;

      const p = STAGGER_PRESETS[variant];
      const mobile = isMobileViewport();
      // Built once it's near the screen, left alone if it's already on screen (near.ts).
      return whenNear(
        el,
        contextSafe(() => {
          gsap.fromTo(el.children, p.from, {
            opacity: 1,
            y: 0,
            duration: scaleDuration(duration ?? p.duration, mobile),
            stagger: stagger ?? p.stagger,
            ease: p.ease,
            delay,
            scrollTrigger: onceTrigger(el, start ?? p.start),
          });
        }),
      );
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}
