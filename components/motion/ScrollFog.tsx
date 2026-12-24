"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "./gsap";
import { loaderOpening, whenLoaderGone } from "./loader-events";
import { useMediaQuery, useReducedMotion } from "./useMediaQuery";
import { MOBILE_MAX_WIDTH, SCROLL_FOG_PRESET } from "./presets";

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
 * The hero is sticky inside a wrapper with a spacer under it, and the
 * wrapper's negative bottom margin pulls the next sections back up to the
 * hero's bottom edge. A hero taller than the screen gets a negative `top`, so
 * it scrolls until its bottom (the handle box) is in view and only then
 * sticks. The spacer is the hero's on-screen height (at most one screen); the
 * hero unsticks after it, scrolls away, and its video pauses.
 * The `.hero-stack ~ *` rule in globals.css lifts those sections above it.
 * Phones, reduced motion and the server-rendered page scroll normally: on a
 * phone, a full-screen hero that stays put under the thumb feels stuck, and
 * the fog, updated on every scroll frame, stuttered.
 */
export function ScrollFog({ children }: ScrollFogProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);

  // The hero's height in px; 0 until measured (server render: no pin).
  const [height, setHeight] = useState(0);
  const reducedMotion = useReducedMotion();
  const phone = useMediaQuery(`(max-width: ${MOBILE_MAX_WIDTH}px)`);
  const pin = height > 0 && !reducedMotion && !phone;

  useEffect(() => {
    const band = stickyRef.current?.firstElementChild;
    if (!(band instanceof HTMLElement)) return;
    // offsetHeight ignores the fog's scale, so this is the layout height.
    const measure = () => setHeight(band.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(band);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // The sticky top and the spacer follow the height: re-measure the triggers.
  // Not while the loader's moon or a flight's hole through a tag is opening
  // onto this hero (it would stutter): once it's gone.
  useEffect(() => {
    if (!pin) return;
    if (!loaderOpening()) {
      ScrollTrigger.refresh();
      return;
    }
    return whenLoaderGone(() => ScrollTrigger.refresh());
  }, [pin, height]);

  useGSAP(
    () => {
      const root = rootRef.current;
      const sticky = stickyRef.current;
      const spacer = spacerRef.current;
      const band = sticky?.firstElementChild as HTMLElement | null;
      if (!root || !sticky || !spacer || !band || !pin) return;

      const p = SCROLL_FOG_PRESET;
      const pausedHere = new Set<HTMLVideoElement>();
      const q = gsap.utils.selector(root);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          // From the moment the hero sticks: the very top of the page (the
          // wrapper starts at the top, behind the see-through navbar, or under
          // the announcement strip), or, for a hero taller than the screen,
          // once its bottom edge has scrolled into view.
          start: () =>
            `top ${root.offsetTop + Math.min(0, parseFloat(getComputedStyle(sticky).top) || 0)}px`,
          end: () => `+=${spacer.offsetHeight * p.end}`,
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
    // data-ink-hero: the navbar goes see-through over this and the hero runs
    // behind it to the top of the screen (globals.css, "Navbar looks").
    <div
      ref={rootRef}
      data-ink-hero
      className={pin ? "hero-stack" : undefined}
      style={pin ? { marginBottom: `calc(-1 * min(${height}px, 100svh))` } : undefined}
    >
      <div
        ref={stickyRef}
        className={`${pin ? "sticky" : "relative"} z-0 overflow-hidden bg-ink`}
        // Taller than the screen: stick once the hero's bottom meets the screen's.
        style={pin ? { top: `min(0px, calc(100svh - ${height}px))` } : undefined}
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

      {/* How long the hero stays put: its on-screen height (at most one screen). */}
      {pin && (
        <div
          ref={spacerRef}
          aria-hidden="true"
          style={{ height: `min(${height}px, 100svh)` }}
        />
      )}
    </div>
  );
}
