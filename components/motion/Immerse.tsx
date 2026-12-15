"use client";

import { useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { gsap, useGSAP } from "./gsap";
import { prefersReducedMotion } from "./env";
import { IMMERSE_PRESET } from "./presets";

export type ImmerseProps = {
  children: ReactNode;
  className?: string;
  /**
   * Wide layout only: the ancestor (a selector for closest()) whose scroll
   * position drives it. Use it when the panel is sticky, since a stuck
   * element can't be measured; defaults to the panel itself.
   */
  track?: string;
  /**
   * Descendants matching this selector start scaled and moved to fit the card
   * and grow with it (e.g. a video layer), so they're never cut by the card.
   */
  fit?: string;
} & Omit<ComponentPropsWithoutRef<"div">, "children" | "className">;

/**
 * A panel that bleeds past its column (negative margins) starts clipped to
 * the column as a rounded card, then opens to its full size as you scroll,
 * tied to the scrollbar. Only clip-path and transforms move, so nothing
 * shifts. Without JS and under reduced motion it's simply the full panel.
 */
export function Immerse({ children, className, track, fit, ...rest }: ImmerseProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const column = el?.parentElement;
      if (!el || !column || prefersReducedMotion()) return;
      const P = IMMERSE_PRESET;

      const build = (wide: boolean) => {
        // The card: the column's width, full height.
        const card = () => {
          const box = el.getBoundingClientRect();
          const col = column.getBoundingClientRect();
          const left = Math.max(0, Math.round(col.left - box.left));
          const right = Math.max(0, Math.round(box.right - col.right));
          return { left, right, scale: (box.width - left - right) / box.width, x: (left - right) / 2 };
        };

        const trigger = (wide && track && el.closest(track)) || el;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger,
            start: wide ? P.wide.start : P.narrow.start,
            end: wide ? P.wide.end : P.narrow.end,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        tl.fromTo(
          el,
          {
            clipPath: () => {
              const c = card();
              return `inset(0px ${c.right}px 0px ${c.left}px round ${P.radius}px)`;
            },
          },
          { clipPath: "inset(0px 0px 0px 0px round 0px)", ease: "none" },
          0,
        );

        const fits = fit ? el.querySelectorAll(fit) : [];
        if (fits.length) {
          tl.fromTo(
            fits,
            { x: () => card().x, scale: () => card().scale },
            { x: 0, scale: 1, ease: "none" },
            0,
          );
        }
      };

      const mm = gsap.matchMedia();
      mm.add({ wide: P.wideQuery, narrow: `not all and ${P.wideQuery}` }, (context) => {
        build(Boolean(context.conditions?.wide));
      });
    },
    { scope: ref, dependencies: [track, fit] },
  );

  return (
    <div ref={ref} className={className} {...rest}>
      {children}
    </div>
  );
}
