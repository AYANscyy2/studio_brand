"use client";

import { useLenis } from "lenis/react";
import type Lenis from "lenis";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/Logo";
import { studio } from "@/content/site";
import { gsap, useGSAP } from "./gsap";
import {
  LOADER_ATTR,
  LOADER_LATE_START_MS,
  markLoaderDone,
} from "./loader-events";
import { LOADER_PRESET as P } from "./presets";

/** Moon size: the hole opens at exactly this radius. */
const MOON = "clamp(88px, 14vmin, 140px)";

function supportsMask() {
  const g = "radial-gradient(circle, transparent 1px, #000 2px)";
  return CSS.supports("mask-image", g) || CSS.supports("-webkit-mask-image", g);
}

/**
 * First-visit loader, global (one in app/layout.tsx), "moon phase count".
 * The d2a wordmark sits above a moon; a 00 → 100 count waxes it from new to
 * full while the labels walk through the process (FREE CONCEPT → GO LIVE).
 * Then the full moon becomes a window in the overlay and opens onto the page,
 * whose own hero reveal plays inside it.
 *
 * Shown only when the head script set html[data-loader] (first page of the
 * session, motion allowed); hidden by CSS otherwise, so it never covers the
 * page without JS. While it's up, html[data-loader] locks native scrolling
 * (globals.css), Lenis is stopped and everything else in <body> is inert, so
 * neither scrolling nor Tab can reach the page. finish() undoes all of it and
 * every path ends there: timeline end, late start, safety timer, unmount.
 */
export function Loader() {
  const ref = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef<Lenis | undefined>(undefined);

  // Lenis can arrive after the loader starts: stop it as soon as it exists.
  useEffect(() => {
    lenisRef.current = lenis;
    if (!lenis || !document.documentElement.hasAttribute(LOADER_ATTR)) return;
    lenis.scrollTo(0, { immediate: true, force: true });
    lenis.stop();
  }, [lenis]);

  useGSAP(
    () => {
      const wrapper = ref.current;
      const root = document.documentElement;
      const state = root.getAttribute(LOADER_ATTR);
      // "playing": React's dev double-mount; start again.
      if (!wrapper || (state !== "pending" && state !== "playing")) return;

      let finished = false;
      let safety = 0;
      const inerted: HTMLElement[] = [];

      const unlock = () => {
        inerted.forEach((el) => (el.inert = false));
        inerted.length = 0;
        lenisRef.current?.start();
      };

      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(safety);
        markLoaderDone();
        root.removeAttribute(LOADER_ATTR);
        history.scrollRestoration = "auto";
        unlock();
      };

      if (performance.now() > LOADER_LATE_START_MS) {
        finish();
        return;
      }

      root.setAttribute(LOADER_ATTR, "playing");
      window.scrollTo(0, 0);
      lenisRef.current?.scrollTo(0, { immediate: true, force: true });
      lenisRef.current?.stop();
      // Nothing under the overlay can take focus (skip link, navbar, page, footer).
      for (const el of Array.from(document.body.children)) {
        if (el === wrapper || !(el instanceof HTMLElement) || el.tagName === "SCRIPT" || el.inert) continue;
        el.inert = true;
        inerted.push(el);
      }
      (document.activeElement as HTMLElement | null)?.blur?.();
      safety = window.setTimeout(finish, P.safetyMs);

      const q = gsap.utils.selector(wrapper);
      const [curtain] = q("[data-curtain]");
      const [moon] = q("[data-moon]");
      const [shade] = q("[data-shade]");
      const [count] = q("[data-count]");
      const [ring] = q("[data-ring]");
      const wordmark = q("[data-wordmark]");
      const meta = q("[data-meta]");
      const labels = q("[data-stage]");
      const masked = supportsMask();

      const progress = { p: 0 };
      const render = () => {
        const v = progress.p;
        count.textContent = v >= 1 ? "100" : String(Math.floor(v * 100)).padStart(2, "0");
        gsap.set(shade, { xPercent: -100 * v });
      };
      render();
      gsap.set(labels, { clearProps: "transform" });
      gsap.set(labels, { yPercent: 100 });
      gsap.set(ring, { autoAlpha: 0 });

      const tl = gsap.timeline({ onComplete: finish });

      tl.fromTo(
        wordmark,
        { y: P.wordmark.y, opacity: 0 },
        { y: 0, opacity: 1, duration: P.wordmark.duration, ease: P.wordmark.ease },
        P.wordmark.at,
      );

      tl.to(progress, { p: 1, duration: P.count.duration, ease: P.count.ease, onUpdate: render }, P.count.at);

      labels.forEach((label, i) => {
        const at = P.stages[i] ?? P.stages[P.stages.length - 1];
        tl.to(label, { yPercent: 0, ...P.stageIn }, at);
        if (i > 0) tl.to(labels[i - 1], { yPercent: -100, ...P.stageOut }, at);
      });

      // Honest wait: don't reach 100 before the fonts are in. Hold at 99 (moon
      // almost full) for up to fontWait, then carry on either way.
      let fontsReady = false;
      document.fonts.ready.then(() => (fontsReady = true));
      tl.call(
        () => {
          if (fontsReady) return;
          tl.pause();
          const resume = () => {
            if (!finished && tl.paused()) tl.resume();
          };
          document.fonts.ready.then(resume);
          window.setTimeout(resume, P.fontWait * 1000);
        },
        [],
        P.fontCheck,
      );

      tl.to([wordmark, meta].flat(), { opacity: 0, duration: P.fadeOut.duration, ease: P.fadeOut.ease }, P.fadeOut.at);

      // Moon → window in one frame, and the page starts its own reveal inside it.
      tl.call(
        () => {
          if (masked) wrapper.setAttribute("data-open", "");
          markLoaderDone();
        },
        [],
        P.open.at,
      );
      tl.set(moon, { autoAlpha: 0 }, P.open.at);

      if (masked) {
        const moonR = () => moon.getBoundingClientRect().width / 2;
        const endR = () => Math.hypot(wrapper.clientWidth, wrapper.clientHeight) / 2 + 2;
        tl.fromTo(
          wrapper,
          { "--r": () => `${moonR()}px` },
          { "--r": () => `${endR()}px`, duration: P.open.duration, ease: P.open.ease, immediateRender: false },
          P.open.at,
        );
        tl.set(ring, { autoAlpha: 1 }, P.open.at);
        tl.to(ring, { autoAlpha: 0, duration: P.ring.duration, ease: "none" }, P.ring.at);
      } else {
        tl.to(curtain, { opacity: 0, duration: P.open.duration, ease: P.open.ease }, P.open.at);
      }

      return () => {
        clearTimeout(safety);
        wrapper.removeAttribute("data-open");
        if (finished) return;
        unlock();
        // A real unmount (not React's dev double-mount): let the page go.
        queueMicrotask(() => {
          if (!wrapper.isConnected) finish();
        });
      };
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="d2a-loader fixed inset-0 z-9999 touch-none overscroll-none select-none"
      style={{ "--moon": MOON } as React.CSSProperties}
    >
      <div data-curtain className="d2a-loader-curtain absolute inset-0 bg-ink text-ivory">
        {/* Wordmark: its bottom 0.4 × moon above the moon. At least 96px wide (≈71px tall). */}
        <div
          data-wordmark
          // Before hydration the overlay shows its first frame: no wordmark, no label.
          className="opacity-0 absolute bottom-[calc(50%+var(--moon)*0.9)] left-1/2 -translate-x-1/2 text-[clamp(30px,3.75vmin,35px)]"
        >
          <Logo variant="stacked" tone="ivory" preload className="p-0" />
        </div>

        {/* Moon, exactly at the centre: the hole opens from here. The ink disc
            slides left as it waxes, a crescent on the right growing to full. */}
        <div
          data-moon
          className="absolute top-1/2 left-1/2 size-(--moon) -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-ivory"
        >
          <div data-shade className="absolute -inset-px rounded-full bg-ink" />
          <div className="absolute inset-0 rounded-full border border-ivory/18" />
        </div>

        {/* Count and stage label, 0.45 × moon below it. */}
        <div
          data-meta
          className="absolute top-[calc(50%+var(--moon)*0.95)] left-1/2 flex -translate-x-1/2 flex-col items-center gap-[clamp(10px,1.6vmin,16px)]"
        >
          <span
            data-count
            className="pl-[0.3em] font-body text-[clamp(14px,2.2vmin,22px)] leading-none font-semibold tracking-[0.3em] text-ivory/70 tabular-nums"
          >
            00
          </span>
          <span className="grid overflow-hidden pl-[0.32em] font-body text-[clamp(11px,1.3vmin,14px)] leading-[1.4] font-bold tracking-[0.32em] whitespace-nowrap text-wine-light uppercase">
            {studio.loaderStages.map((stage) => (
              <span key={stage} data-stage className="[grid-area:1/1] text-center" style={{ transform: "translateY(100%)" }}>
                {stage}
              </span>
            ))}
          </span>
        </div>
      </div>

      {/* The wine ring on the window's edge: outside the masked curtain, its
          inner edge on the hole's radius. */}
      <div
        data-ring
        className="pointer-events-none absolute top-1/2 left-1/2 size-[calc(var(--r,0px)*2+3px)] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-wine-light opacity-0"
      />
    </div>
  );
}
