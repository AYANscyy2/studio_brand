"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/components/motion/gsap";
import { useReducedMotion } from "@/components/motion";
import { useScrollRefresh } from "@/components/motion/useScrollRefresh";

const lenisOptions = {
  autoRaf: false, // driven by GSAP's ticker below, so Lenis and ScrollTrigger share one clock
  duration: 1.2,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: "vertical",
  gestureOrientation: "vertical",
  smoothWheel: true,
  wheelMultiplier: 1,
  touchMultiplier: 2,
  infinite: false,
} as const;

/**
 * Lenis smooth scroll. Off under reduced motion (native scrolling).
 *
 * Lenis is mounted *next to* the page rather than around it, so turning it
 * on or off never remounts the page. Components still reach it through
 * useLenis(), which falls back to the root instance.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  useScrollRefresh();

  return (
    <>
      {!reducedMotion && <LenisRoot />}
      {children}
    </>
  );
}

function LenisRoot() {
  // Keep ScrollTrigger in step with every Lenis scroll.
  const lenis = useLenis(ScrollTrigger.update);

  useEffect(() => {
    if (!lenis) return;
    const update = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, [lenis]);

  return <ReactLenis root options={lenisOptions} />;
}
