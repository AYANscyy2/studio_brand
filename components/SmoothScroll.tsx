"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/components/motion/gsap";
import { usePointerFine, useReducedMotion } from "@/components/motion";
import { useScrollRefresh } from "@/components/motion/useScrollRefresh";

const lenisOptions = {
  autoRaf: false, // driven by GSAP's ticker below, so Lenis and ScrollTrigger share one clock
  // Short glide: the page follows the wheel closely and settles quickly.
  duration: 0.9,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: "vertical",
  gestureOrientation: "vertical",
  smoothWheel: true,
  wheelMultiplier: 1,
  infinite: false,
} as const;

/**
 * Lenis smooth scroll, for mouse and trackpad (`pointer: fine`). Off under
 * reduced motion and on touch screens: phones scroll natively anyway (Lenis
 * doesn't smooth touch here), and Lenis there only added work on every
 * scroll, which made phones stutter.
 *
 * Lenis is mounted *next to* the page rather than around it, so turning it
 * on or off never remounts the page. Components still reach it through
 * useLenis(), which falls back to the root instance.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  const finePointer = usePointerFine();
  useScrollRefresh();

  return (
    <>
      {!reducedMotion && finePointer && <LenisRoot />}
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
