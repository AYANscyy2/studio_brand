"use client";

import { NEAR_PRESET } from "./presets";

/**
 * Scroll reveals are built (text split, start state set, trigger made) only
 * once they're about to come on screen, not all at once as the page starts:
 * building every one during hydration was one long task that froze the
 * opening, and every page change, on phones.
 *
 * One shared IntersectionObserver whose box reaches NEAR_PRESET.ahead of a
 * screen below the window. The first time an element enters that box:
 * - still below the screen: `build` runs, so it's hidden before it's seen
 *   and plays as it comes on (at its own ScrollTrigger start);
 * - already on screen, or above it (a refresh halfway down, a jump to an
 *   anchor, the first screen of a page): nothing runs. It stays exactly as
 *   it was painted, instead of vanishing and playing again.
 * An element with no box (display: none, the other layout's copy) never
 * enters, so it's never built.
 */

type Build = () => void;

const pending = new Map<Element, Build>();
let observer: IntersectionObserver | undefined;

function stopWatching(el: Element) {
  pending.delete(el);
  observer?.unobserve(el);
}

function watcher(): IntersectionObserver {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const build = pending.get(entry.target);
        stopWatching(entry.target);
        if (build && entry.boundingClientRect.top >= window.innerHeight) build();
      }
    },
    { rootMargin: `0px 0px ${NEAR_PRESET.ahead * 100}% 0px` },
  );
  return observer;
}

/**
 * Run `build` once `el` is nearly on screen, unless it's already on screen.
 * Returns a cancel function (return it from useGSAP). Wrap `build` in
 * useGSAP's contextSafe so what it makes is cleaned up with the component.
 */
export function whenNear(el: Element, build: Build): () => void {
  pending.set(el, build);
  watcher().observe(el);
  return () => stopWatching(el);
}
