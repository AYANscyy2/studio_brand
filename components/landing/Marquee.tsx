"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  items: string[];
  direction?: "left" | "right";
  speed?: number;
  className?: string;
}

export const Marquee = ({ items, direction = "left", speed = 1, className }: MarqueeProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const xPercent = direction === "left" ? -50 : 0;
      const startX = direction === "left" ? 0 : -50;

      gsap.fromTo(
        containerRef.current,
        { xPercent: startX },
        {
          xPercent: xPercent,
          duration: 60 / speed, // Doubled base duration to slow it down significantly
          ease: "none",
          repeat: -1,
        }
      );
    });
    return () => ctx.revert();
  }, [direction, speed]);

  // Create enough items to fill a wide screen multiple times.
  const displayItems = [...items, ...items, ...items, ...items, ...items];

  const HalfContent = () => (
    <div className="flex items-center gap-6 md:gap-10 px-3 md:px-5">
      {displayItems.map((item, idx) => (
        <React.Fragment key={idx}>
          <span className="text-2xl md:text-5xl font-display font-bold tracking-tight uppercase text-on-background/80 leading-none flex items-center pt-1">
            {item}
          </span>
          <span className="text-lg md:text-2xl text-on-surface-variant/40 flex items-center justify-center">
            •
          </span>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className={cn("w-full overflow-hidden bg-surface-container/50 py-5 flex items-center border-y border-outline-variant/10 backdrop-blur-sm", className)}>
      <div ref={containerRef} className="flex whitespace-nowrap items-center w-max">
        <HalfContent />
        <HalfContent />
      </div>
    </div>
  );
};
