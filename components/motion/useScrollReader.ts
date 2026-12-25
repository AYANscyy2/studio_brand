"use client";

import type { RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "./gsap";
import { loaderOpening, whenLoaderGone } from "./loader-events";

/** What a scroll reader drives: measure on refresh, draw on scroll, reset to flat. */
export type ScrollReaderPart = {
  measure(): void;
  /** Draw for this scroll; `dt` (ms) to follow softly, 0 straight there. True while still on its way. */
  draw(scrollY: number, dt: number): boolean;
  reset(): void;
};

type ScrollReaderOptions = {
  /** Only while this matches; otherwise the part is reset and the CSS lays it out flat. */
  query: string;
  /** Set on the section while the reader draws it (a head script that drew the first frame stops). */
  liveAttr?: string;
  /**
   * Elements inside (a selector) whose size matters only to this part (the
   * quote's paper, held beside a taller column): measured again when they
   * change, without refreshing the whole page.
   */
  measureOn?: string;
};

/**
 * One scroll reader for one section (/pricing's rolls, pads, quote). A
 * ScrollTrigger over the section, so it measures on every refresh (fonts,
 * images, route, resize; on touch screens only when the width changes,
 * ScrollTrigger's own rule) and draws only while the section is on screen.
 * A ResizeObserver refreshes when the section changes size (the offer's
 * line under a price makes a roll longer), and measures the part again when
 * one of its `measureOn` elements does.
 *
 * Where Lenis runs (a mouse or trackpad) it draws each scroll as it comes:
 * Lenis already glides. On touch screens it follows softly on GSAP's
 * ticker (the part's soft()), and leaves the ticker once nothing moves.
 */
export function useScrollReader(
  scope: RefObject<HTMLElement | null>,
  create: (section: HTMLElement) => ScrollReaderPart,
  { query, liveAttr, measureOn }: ScrollReaderOptions,
): void {
  useGSAP(
    () => {
      const section = scope.current;
      if (!section) return;
      const media = window.matchMedia(query);
      let stop = () => {};
      const start = () => {
        stop();
        if (media.matches) stop = read(section, create(section), liveAttr, measureOn);
        else {
          // Laid out flat: clear anything a head script drew before this ran
          // (the window may have changed since).
          create(section).reset();
          stop = () => {};
        }
      };
      start();
      media.addEventListener("change", start);
      return () => {
        media.removeEventListener("change", start);
        stop();
      };
    },
    { scope },
  );
}

function read(
  section: HTMLElement,
  part: ScrollReaderPart,
  liveAttr: string | undefined,
  measureOn: string | undefined,
): () => void {
  const soft = !window.matchMedia("(pointer: fine)").matches;
  let ticking = false;
  let last = 0;

  const tick = () => {
    const now = performance.now();
    const dt = Math.min(now - last, 100);
    last = now;
    if (!part.draw(window.scrollY, dt)) stopTicking();
  };
  const stopTicking = () => {
    if (!ticking) return;
    ticking = false;
    gsap.ticker.remove(tick);
  };
  const onScroll = () => {
    if (!soft) {
      part.draw(window.scrollY, 0);
      return;
    }
    if (ticking) return;
    ticking = true;
    // As if one 60 Hz frame had passed, so the first step is a normal one.
    last = performance.now() - 1000 / 60;
    gsap.ticker.add(tick);
  };

  part.measure();
  part.draw(window.scrollY, 0);
  if (liveAttr) section.setAttribute(liveAttr, "");

  const trigger = ScrollTrigger.create({
    trigger: section,
    start: "top bottom",
    end: "bottom top",
    onUpdate: onScroll,
    onRefresh: () => {
      part.measure();
      part.draw(window.scrollY, 0);
    },
  });

  // A change of size moves everything below too: refresh them all, once per
  // frame at most, and never while the loader or a tag flight is opening.
  let frame = 0;
  let waiting = () => {};
  let first = true;
  const refresh = () => {
    frame = 0;
    if (!loaderOpening()) ScrollTrigger.refresh();
    else {
      waiting();
      waiting = whenLoaderGone(() => ScrollTrigger.refresh());
    }
  };
  const resized = new ResizeObserver(() => {
    // The first call is just the observer starting.
    if (first) {
      first = false;
      return;
    }
    frame ||= requestAnimationFrame(refresh);
  });
  resized.observe(section);

  // The first call for each is just the observer starting.
  const seen = new WeakSet<Element>();
  const own = new ResizeObserver((entries) => {
    let changed = false;
    entries.forEach((entry) => {
      if (seen.has(entry.target)) changed = true;
      else seen.add(entry.target);
    });
    if (!changed) return;
    part.measure();
    part.draw(window.scrollY, 0);
  });
  if (measureOn) section.querySelectorAll(measureOn).forEach((el) => own.observe(el));

  return () => {
    own.disconnect();
    resized.disconnect();
    cancelAnimationFrame(frame);
    waiting();
    trigger.kill();
    stopTicking();
    part.reset();
    if (liveAttr) section.removeAttribute(liveAttr);
  };
}
