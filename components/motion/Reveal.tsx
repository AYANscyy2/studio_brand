"use client";

import { useRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP } from "./gsap";
import { isMobileViewport, prefersReducedMotion } from "./env";
import { whenNear } from "./near";
import { loaderWaiting, onLoaderDone } from "./loader-events";
import { elementVars, onceTrigger } from "./reveal-core";
import { stepAttr, useInSequence } from "./sequence-context";
import type { ElementVariant } from "./presets";

export type RevealProps = {
  as?: "div" | "span" | "section" | "figure" | "li";
  children?: ReactNode;
  className?: string;
  /** fade: small fade-up. image: rise + settle from a slight zoom. */
  variant?: ElementVariant;
  trigger?: "scroll" | "mount" | "loader";
  start?: string;
  duration?: number;
  ease?: string;
  delay?: number;
  /** Replaces the preset's start state, e.g. { opacity: 0, x: 40 }. */
  from?: gsap.TweenVars;
  /** Start state on mobile (<768px), if different. */
  fromMobile?: gsap.TweenVars;
  /** Only inside <RevealSequence>: timeline position, e.g. "-=0.4". */
  position?: string | number;
} & Omit<ComponentPropsWithoutRef<"div">, "children" | "className">;

/**
 * One element that fades / rises in. Visible without JS. On scroll only
 * images (variant "image", or a custom `from`) move: a plain "fade" on
 * scroll is simply there, so text, links and buttons never wait to appear.
 * "fade" still plays inside a hero's <RevealSequence> and on mount/loader.
 */
export function Reveal({
  as = "div",
  children,
  className,
  variant = "fade",
  trigger = "scroll",
  start,
  duration,
  ease,
  delay,
  from,
  fromMobile,
  position,
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const inSequence = useInSequence();
  const Tag = as as ElementType;

  useGSAP(
    (_, contextSafe) => {
      const el = ref.current;
      if (!el || !contextSafe || inSequence || prefersReducedMotion()) return;
      if (trigger === "scroll" && variant === "fade" && !from) return;

      const v = elementVars(variant, isMobileViewport(), { duration, ease, delay, from, fromMobile });

      // On scroll: built once it's near the screen, left alone if it's
      // already on screen (near.ts).
      if (trigger === "scroll") {
        return whenNear(
          el,
          contextSafe(() => {
            gsap.fromTo(el, v.from, { ...v.to, scrollTrigger: onceTrigger(el, start ?? v.start) });
          }),
        );
      }

      // "loader": plays as the first-visit loader opens. Without the loader (a
      // refresh, a later page) it's simply there, as it was painted, rather
      // than vanishing and coming back (the floating WhatsApp button).
      if (trigger === "loader" && !loaderWaiting()) return;
      const tween = gsap.fromTo(el, v.from, { ...v.to, paused: trigger === "loader" });
      if (trigger === "loader") return onLoaderDone(() => tween.play());
    },
    { scope: ref },
  );

  const seq = inSequence
    ? stepAttr({ kind: "element", variant, position, duration, ease, from, fromMobile })
    : undefined;

  return (
    <Tag ref={ref} className={className} {...seq} {...rest}>
      {children}
    </Tag>
  );
}
