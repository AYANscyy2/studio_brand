"use client";

import { useRef } from "react";
import { NIGHT_PRESET, onHeroStart } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { about } from "@/content/site";
import { cn } from "@/lib/utils";

/**
 * The /about hero's five moon phases, new to full: d2a's process from your
 * feed to your store. From lg a row of five; below it a list, moon on the
 * left. One list for both layouts (no hidden copy).
 *
 * Each moon is 480px square, AVIF with a WebP fallback, decorative (the text
 * says it all). The moon art fills the middle 70.8% of the image; a faint
 * full circle there lets the thin phases still read as moons.
 *
 * Once the loader has opened they light up one after another, once
 * (NIGHT_PRESET.moons): opacity only, so nothing moves. The dim start is set
 * here, so without JS or under reduced motion they're simply lit.
 */
export function MoonPhases({ className }: { className?: string }) {
  const ref = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const { from, ...vars } = NIGHT_PRESET.moons;
      const tween = gsap.fromTo("[data-moon]", { opacity: from }, { opacity: 1, ...vars, paused: true });
      return onHeroStart(() => tween.play());
    },
    { scope: ref },
  );

  return (
    <ol ref={ref} className={cn("flex flex-col lg:grid lg:grid-cols-5", className)}>
      {about.phases.map((phase, i) => (
        <li
          key={phase.title}
          // Phones: 112px rows; the 148px moon overflows them (its edges are empty).
          className="flex h-28 items-center lg:h-auto lg:flex-col lg:text-center"
        >
          <span className="relative -ml-6 mr-1.5 block size-37 shrink-0 md:-ml-10 lg:mx-[-30px] lg:mt-1.5 lg:aspect-square lg:size-auto lg:w-[calc(100%+60px)]">
            <span
              aria-hidden="true"
              className="absolute top-[14.6%] left-[14.6%] size-[70.8%] rounded-full bg-ivory/[0.035] shadow-[inset_0_0_0_1px_rgb(247_243_236/0.13)]"
            />
            <picture>
              <source type="image/avif" srcSet={`/moon/moon-${i + 1}.avif`} />
              <img
                data-moon
                // Waits hidden from the first paint until the dim start is set (globals.css, data-intro).
                data-intro-hold
                src={`/moon/moon-${i + 1}.webp`}
                alt=""
                width={480}
                height={480}
                decoding="async"
                draggable={false}
                className="relative block size-full select-none"
              />
            </picture>
          </span>
          <span className="lg:-mt-5">
            <span className="block font-display text-[25px] font-semibold tracking-[-0.03em] lg:font-body lg:text-[19px] lg:tracking-normal">
              {phase.title}
            </span>
            <span className="mt-1 block text-ivory/70 lg:mt-[5px]">{phase.line}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
