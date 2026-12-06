import { MOBILE_DURATION_SCALE, MOBILE_MAX_WIDTH } from "./presets";

/**
 * Client-only checks, read at the moment an animation is built (inside
 * useGSAP), so there's never a server/client mismatch to reconcile.
 */

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function isMobileViewport(): boolean {
  return typeof window !== "undefined" && window.innerWidth <= MOBILE_MAX_WIDTH;
}

/** Shorter durations on mobile. */
export function scaleDuration(duration: number, mobile: boolean): number {
  return mobile ? duration * MOBILE_DURATION_SCALE : duration;
}
