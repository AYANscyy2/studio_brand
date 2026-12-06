"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "./gsap";
import { isMobileViewport, prefersReducedMotion, scaleDuration } from "./env";
import { TIMELINE_PRESET } from "./presets";
import { cn } from "@/lib/utils";

export type TimelineItem = {
  id: string;
  /** Shown in the circle on the line, e.g. the step number. */
  marker: ReactNode;
  /** The card's content. */
  body: ReactNode;
};

export type TimelineProps = {
  items: TimelineItem[];
  className?: string;
};

/**
 * Steps on a vertical line (the old landing Process animation). The line
 * draws as you scroll; each step's marker pops, its connector draws and its
 * card rises. One column on mobile; alternating sides from md up.
 * Visible without JS; static under reduced motion.
 *
 * GSAP only animates the inner elements (data-timeline-*), never the
 * positioned wrappers, so its transforms don't fight Tailwind's translate.
 */
export function Timeline({ items, className }: TimelineProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || prefersReducedMotion()) return;

      const p = TIMELINE_PRESET;
      const mobile = isMobileViewport();
      const d = (duration: number) => scaleDuration(duration, mobile);

      const line = root.querySelector("[data-timeline-line]");
      if (line) {
        gsap.fromTo(
          line,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: root, start: p.line.start, end: p.line.end, scrub: true },
          },
        );
      }

      root.querySelectorAll<HTMLElement>("[data-timeline-item]").forEach((item) => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: item, start: p.item.start, toggleActions: p.item.toggleActions },
        });

        const marker = item.querySelector("[data-timeline-marker]");
        if (marker) {
          tl.fromTo(marker, p.marker.from, {
            scale: 1,
            opacity: 1,
            duration: d(p.marker.duration),
            ease: p.marker.ease,
          });
        }

        // The hidden one (mobile vs desktop) animates too; it's harmless.
        item.querySelectorAll<HTMLElement>("[data-timeline-connector]").forEach((connector, i) => {
          tl.fromTo(
            connector,
            { scaleX: 0, transformOrigin: `${connector.dataset.timelineConnector} center` },
            { scaleX: 1, duration: d(p.connector.duration), ease: p.connector.ease },
            i === 0 ? p.connector.position : "<",
          );
        });

        const card = item.querySelector("[data-timeline-card]");
        if (card) {
          tl.fromTo(
            card,
            p.card.from,
            { opacity: 1, y: 0, duration: d(p.card.duration), ease: p.card.ease },
            p.card.position,
          );
        }
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn("relative", className)}>
      {/* The line: a faint track and the wine line that draws over it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-5 w-px md:left-1/2"
      >
        <div className="absolute inset-0 bg-ink/10" />
        <div data-timeline-line className="absolute inset-0 origin-top bg-wine" />
      </div>

      <ol className="relative flex flex-col gap-10 md:gap-0">
        {items.map((item, index) => {
          // Desktop: first card on the right of the line, then alternating.
          const right = index % 2 === 0;
          return (
            <li
              key={item.id}
              data-timeline-item
              className="relative pl-14 md:grid md:grid-cols-2 md:py-8 md:pl-0"
            >
              {/* Marker: on the line, level with the card's top (mobile) or middle (desktop). */}
              <div className="absolute top-0 left-0 z-10 md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2">
                <span
                  data-timeline-marker
                  className="grid size-10 place-items-center rounded-full border border-ink/25 bg-ivory font-display text-sm font-semibold"
                >
                  {item.marker}
                </span>
              </div>

              {/* Mobile connector: marker → card. */}
              <span
                aria-hidden="true"
                data-timeline-connector="left"
                className="absolute top-5 left-10 h-px w-4 bg-ink/20 md:hidden"
              />

              <div
                className={cn(
                  "relative flex",
                  right ? "md:col-start-2 md:justify-start" : "md:col-start-1 md:row-start-1 md:justify-end",
                )}
              >
                {/* Desktop connector: line → card. */}
                <span
                  aria-hidden="true"
                  data-timeline-connector={right ? "left" : "right"}
                  className={cn(
                    "absolute top-1/2 hidden h-px w-16 bg-ink/20 md:block",
                    right ? "left-0" : "right-0",
                  )}
                />
                <div
                  data-timeline-card
                  className={cn(
                    "relative w-full max-w-[440px] rounded-3xl bg-ink/[0.04] p-5 md:p-8",
                    right ? "md:ml-16" : "md:mr-16",
                  )}
                >
                  {item.body}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
