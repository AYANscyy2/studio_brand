"use client";

import { Fragment, useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "./gsap";
import { prefersReducedMotion } from "./env";
import { cn } from "@/lib/utils";

export type MarqueeProps = {
  items: readonly string[];
  direction?: "left" | "right";
  /** 1 = one loop per 60s. */
  speed?: number;
  className?: string;
};

/** Items are repeated so one half is always wider than the screen. */
const REPEAT = 5;

/**
 * Endless horizontal ticker. Two identical halves slide by 50% and loop.
 * Under reduced motion it stays still.
 */
export function Marquee({ items, direction = "left", speed = 1, className }: MarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!trackRef.current || prefersReducedMotion()) return;
      const [from, to] = direction === "left" ? [0, -50] : [-50, 0];
      const tween = gsap.fromTo(
        trackRef.current,
        { xPercent: from },
        { xPercent: to, duration: 60 / speed, ease: "none", repeat: -1 },
      );
      // Only run while on screen.
      ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
      });
    },
    { scope: trackRef, dependencies: [direction, speed], revertOnUpdate: true },
  );

  const half = Array.from({ length: REPEAT }, () => items).flat();

  const renderHalf = (key: string) => (
    <div key={key} className="flex items-center gap-6 md:gap-10 px-3 md:px-5">
      {half.map((item, idx) => (
        <Fragment key={idx}>
          <span className="text-2xl md:text-5xl font-display font-bold tracking-tight uppercase text-ink/80 leading-none flex items-center pt-1">
            {item}
          </span>
          <span className="text-lg md:text-2xl text-wine flex items-center justify-center">•</span>
        </Fragment>
      ))}
    </div>
  );

  return (
    <div
      role="marquee"
      aria-label={items.join(", ")}
      className={cn(
        "w-full overflow-hidden bg-ivory py-5 flex items-center border-y border-ink/10",
        className,
      )}
    >
      <div ref={trackRef} aria-hidden="true" className="flex whitespace-nowrap items-center w-max">
        {renderHalf("a")}
        {renderHalf("b")}
      </div>
    </div>
  );
}
