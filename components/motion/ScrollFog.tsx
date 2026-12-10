"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, useGSAP } from "./gsap";
import { isMobileViewport } from "./env";
import { useReducedMotion } from "./useMediaQuery";
import { SCROLL_FOG_PRESET } from "./presets";

export type ScrollFogProps = {
  /** The hero band (one element). */
  children: ReactNode;
};

/**
 * Hero exit: the hero stays put at the top (the navbar hides on scroll
 * down) while the next sections
 * slide up over it, and over the first 90% of the hero's height it sinks into
 * black fog (shrinks, smoke rises from the bottom). Tied to the
 * scrollbar, so scrolling back brings it out again.
 *
 * When the hero fits the viewport, it is sticky inside a
 * wrapper with a one-screen spacer under it, and the wrapper's negative
 * bottom margin pulls the next sections back up to the hero's bottom edge.
 * The hero unsticks after one screen, scrolls away, and its video pauses.
 * The `.hero-stack ~ *` rule in globals.css lifts those sections above it.
 * Taller heroes, reduced motion and the server-rendered page scroll normally.
 */
export function ScrollFog({ children }: ScrollFogProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  const [fits, setFits] = useState(false);
  const reducedMotion = useReducedMotion();
  const pin = fits && !reducedMotion;

  useEffect(() => {
    const band = stickyRef.current?.firstElementChild;
    if (!(band instanceof HTMLElement)) return;
    const measure = () => {
      // The band's min-height is the available screen below the navbar.
      const available = parseFloat(getComputedStyle(band).minHeight);
      setFits(band.offsetHeight <= Math.ceil(available));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(band);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useGSAP(
    () => {
      const root = rootRef.current;
      const sticky = stickyRef.current;
      const band = sticky?.firstElementChild as HTMLElement | null;
      if (!root || !sticky || !band || !pin) return;

      const p = SCROLL_FOG_PRESET;
      const pausedHere = new Set<HTMLVideoElement>();
      const q = gsap.utils.selector(root);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          // From the very top of the page (the wrapper sits under the navbar).
          start: () => `top ${root.offsetTop}px`,
          end: () => `+=${sticky.offsetHeight * p.end}`,
          scrub: true,
          invalidateOnRefresh: true,
          // Once it's black, stop decoding the video; resume on the way back
          // (only the ones this paused, so the visitor's pause button wins).
          onLeave: () => {
            band.querySelectorAll("video").forEach((v) => {
              if (!v.paused) {
                v.pause();
                pausedHere.add(v);
              }
            });
          },
          onEnterBack: () => {
            pausedHere.forEach((v) => v.play().catch(() => {}));
            pausedHere.clear();
          },
        },
      });

      // Phones: just the fade to black. Scaling the video band and moving the
      // tall smoke layer every scroll frame is what made phones stutter.
      if (isMobileViewport()) {
        tl.fromTo(
          q("[data-fog-veil]"),
          { opacity: 0 },
          { opacity: 1, ease: "power2.in" },
          0,
        );
        return;
      }

      // Only transform and opacity, so every frame is a compositor move of
      // ready-made layers (no blur: re-rendering the video each frame stutters).
      tl.fromTo(
        band,
        { scale: 1, yPercent: 0 },
        {
          scale: p.scale,
          yPercent: p.yPercent,
          transformOrigin: "50% 40%",
          force3D: true,
          ease: "power1.in",
        },
        0,
      )
        // Starts just below the band; ends with its solid part covering it.
        .fromTo(q("[data-fog-smoke]"), { yPercent: 0 }, { yPercent: -100 }, 0)
        .fromTo(
          q("[data-fog-veil]"),
          { opacity: 0 },
          { opacity: 1, ease: "power2.in" },
          0,
        );
    },
    { scope: rootRef, dependencies: [pin], revertOnUpdate: true },
  );

  return (
    <div
      ref={rootRef}
      className={pin ? "hero-stack -mb-[calc(100svh-var(--spacing-nav))]" : undefined}
    >
      <div
        ref={stickyRef}
        className={`${pin ? "sticky top-0" : "relative"} z-0 overflow-hidden bg-ink`}
      >
        {children}

        {/* Fog. Hidden until the scroll brings it in. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 motion-reduce:hidden"
        >
          {/* Smoke: uneven ink with a faint wine haze, rising from below. */}
          <div
            data-fog-smoke
            className="absolute inset-x-[-10%] max-md:hidden md:will-change-transform top-full h-[200%] bg-[radial-gradient(60%_18%_at_25%_42%,rgb(14_14_14/0.9),transparent_70%),radial-gradient(55%_16%_at_78%_38%,rgb(14_14_14/0.85),transparent_70%),radial-gradient(70%_20%_at_50%_45%,rgb(168_77_116/0.12),transparent_70%),linear-gradient(to_bottom,transparent_30%,rgb(14_14_14/0.85)_48%,var(--color-ink)_60%)]"
          />
          {/* Veil: makes sure the band ends fully black. */}
          <div
            data-fog-veil
            className="absolute inset-0 bg-ink opacity-0 will-change-[opacity]"
          />
        </div>
      </div>

      {/* How long the hero stays put: one screen (its minimum height). */}
      {pin && <div aria-hidden="true" className="h-[calc(100svh-var(--spacing-nav))]" />}
    </div>
  );
}
