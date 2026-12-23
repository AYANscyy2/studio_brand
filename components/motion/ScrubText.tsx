"use client";

import { useRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "./gsap";
import { isMobileViewport, prefersReducedMotion } from "./env";
import { whenNear } from "./near";
import { SCRUB_PRESET } from "./presets";

export type ScrubTextProps = {
  as?: "h1" | "h2" | "h3" | "p" | "div";
  children: ReactNode;
  className?: string;
  start?: string;
  end?: string;
} & Omit<ComponentPropsWithoutRef<"div">, "children" | "className">;

/**
 * Words start faint and brighten as you scroll through (Craft heading).
 * Tied to the scrollbar, so it's not used under reduced motion.
 */
export function ScrubText({ as = "h2", children, className, start, end, ...rest }: ScrubTextProps) {
  const ref = useRef<HTMLElement>(null);
  const Tag = as as ElementType;

  useGSAP(
    (_, contextSafe) => {
      const el = ref.current;
      if (!el || !contextSafe || prefersReducedMotion()) return;

      const mobile = isMobileViewport();
      // Split once it's near the screen; already on screen (a refresh
      // halfway down): left at full strength rather than dimmed (near.ts).
      const build = contextSafe(() => {
        SplitText.create(el, {
          type: "words",
          autoSplit: true,
          onSplit(self) {
            return gsap.fromTo(
              self.words,
              { opacity: SCRUB_PRESET.fromOpacity },
              {
                opacity: 1,
                stagger: SCRUB_PRESET.stagger,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: start ?? (mobile ? SCRUB_PRESET.mobileStart : SCRUB_PRESET.start),
                  end: end ?? (mobile ? SCRUB_PRESET.mobileEnd : SCRUB_PRESET.end),
                  scrub: true,
                },
              },
            );
          },
        });
      });
      return whenNear(el, build);
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}
