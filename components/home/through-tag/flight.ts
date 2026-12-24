import type Lenis from "lenis";
import { endDive, markDiveDone, startDive } from "@/components/motion/loader-events";
import { THROUGH_TAG_PRESET } from "@/components/motion/presets";
import { buildCopy, HOLE, TAG, type Point } from "./copy";

const P = THROUGH_TAG_PRESET;

// ── The design's maths (compare-packages design: start() and paint()). Not re-tuned. ──
const cut = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const soft = (t: number) => t * t * (3 - 2 * t);
/** The hole has turned from the page's colour to ink by this share of the flight. */
const INK_IN = 0.14;

type Frame = {
  t: number;
  /** Zoom, and where the hole's centre is on screen. */
  z: number;
  x: number;
  y: number;
  shadow: number;
  words: number;
  ink: number;
  /** The new page's own zoom, behind the hole. */
  deep: number;
  ring: { r: number; width: number; opacity: number };
};

/** Everything at t (0–1), for a hole starting at H on a screen centred on C. */
function frameAt(t: number, H: Point, C: Point, max: number): Frame {
  const z = Math.pow(max, mix(soft(t), io(t), 0.35));
  const k = io(cut(t, 0, 0.72));
  return {
    t,
    z,
    x: mix(H.x, C.x, k),
    y: mix(H.y, C.y, k),
    shadow: 1 - cut(t, 0, 0.16),
    words: 1 - cut(z, 1.5, 6),
    ink: cut(t, 0, INK_IN),
    deep: mix(1.16, 1, 1 - Math.pow(1 - t, 3)),
    ring: { r: mix(12.5, 9.2, cut(t, 0, 0.4)) * z, width: Math.min(1.5 * z, 2.5), opacity: 1 - cut(t, 0.8, 1) },
  };
}

const camera = (f: Frame, H: Point) => `translate(${f.x - H.x * f.z}px, ${f.y - H.y * f.z}px) scale(${f.z})`;

/** Path names compare without a trailing slash. */
const route = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path);

/** Keys that scroll or move focus: held during the flight (not with Alt or Cmd: Back and the browser's own). */
const KEYS = new Set([" ", "Spacebar", "PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab", "Enter"]);
const INPUT = ["wheel", "touchstart", "touchmove", "pointerdown", "mousedown", "click", "auxclick", "dblclick", "contextmenu"];

export type Flight = {
  /** The page shown is now `pathname` (called from a layout effect). */
  routed: (pathname: string) => void;
  /** Ends it now, wherever it is. */
  cancel: () => void;
};

/**
 * "Compare packages" on home: the camera flies through the hole in a price
 * tag and the real /pricing opens through it, in 1.25 s.
 *
 * A lifeless copy of the screen goes in a fixed layer (./copy.ts) and the
 * real page changes underneath (`router.push` two frames later). The hole
 * is cut out of the copy, so it grows with the camera onto the live page;
 * until the new page is there, the hole shows ink, and the old page is never
 * seen again.
 *
 * - Before the new page is there the browser plays the flight by itself
 *   (element.animate, transforms and opacity only), so the page change
 *   can't stall it; if the page is slow, the camera slows to a stop just
 *   short of where the drawing would come in. Once the page is in and
 *   frames are smooth again, it goes on frame by frame.
 * - The tag's flat drawing takes over from the copy at high zoom.
 * - Wheel, touch, clicks and scroll keys are held while it flies, without
 *   overflow: hidden (no sideways jump). Back during the flight ends it.
 * - The new page's hero opens at `heroAt` (data-dive, loader-events.ts).
 *
 * Returns null when it can't fly (no tag or hole): the link then works as
 * a plain link.
 */
export function fly({
  link,
  router,
  lenis,
  onEnd,
}: {
  link: HTMLAnchorElement;
  router: { push: (href: string) => void };
  lenis: Lenis | undefined;
  onEnd: () => void;
}): Flight | null {
  const tags = Array.from(link.closest("section")?.querySelectorAll<HTMLElement>(TAG.hang) ?? []);
  const tag = matchMedia(P.wideQuery).matches ? tags[1] : tags.at(-1);
  if (!tag) return null;
  const url = new URL(link.href);
  const target = route(url.pathname);
  if (url.origin !== location.origin || target === route(location.pathname)) return null;

  // Any glide stops where it is (not lenis.stop(): that sets overflow: hidden).
  lenis?.scrollTo(window.scrollY, { immediate: true, force: true });

  const copy = buildCopy(tag, link);
  if (!copy) return null;
  const { layer } = copy;
  startDive();

  const H = copy.hole;
  const C = copy.centre;
  const max = (Math.hypot(C.x, C.y) + 6) / 9;
  const at = (t: number) => frameAt(t, H, C, max);

  let raf = 0;
  let pushed = false;
  let inAt = 0;
  let aborted = false;
  let done = false;
  let backTimer = 0;
  /** The new page's hero (its first part), zoomed behind the hole as in the design. */
  let deep: HTMLElement | null = null;
  let main: HTMLElement | null = null;

  // ── Input held ────────────────────────────────────────────────────────
  const hold = (event: Event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  const onKey = (event: KeyboardEvent) => {
    if (!event.altKey && !event.metaKey && KEYS.has(event.key)) hold(event);
  };
  const listen = { capture: true, passive: false } as const;
  INPUT.forEach((type) => window.addEventListener(type, hold, listen));
  window.addEventListener("keydown", onKey, listen);
  window.addEventListener("popstate", onBack);

  // No new page in time: load it the plain way (the copy stays until it goes).
  const fallback = window.setTimeout(() => {
    if (!inAt && !aborted) location.assign(link.href);
  }, P.fallbackMs);

  // ── Before the new page: played by the browser ────────────────────────
  // Full speed to `early`, then easing to a stop at `wait`, with no change of speed where the two meet.
  const t0 = P.early * P.time;
  const k = (P.wait - P.early) * P.time;
  const total = t0 + 8 * k;
  const tAt = (ms: number) => (ms <= t0 ? ms / P.time : P.early + (P.wait - P.early) * (1 - Math.exp(-(ms - t0) / k)));
  /** How fast it's going at ms, as a share of full speed. */
  const speedAt = (ms: number) => (ms <= t0 ? 1 : Math.exp(-(ms - t0) / k));

  const steps = Math.ceil(total / (1000 / 60));
  const frames = Array.from({ length: steps + 1 }, (_, i) => ({ offset: i / steps, f: at(tAt((i / steps) * total)) }));
  const play = (el: Element, key: (f: Frame) => Keyframe) =>
    el.animate(
      frames.map(({ offset, f }) => ({ offset, ...key(f) })),
      { duration: total, easing: "linear", fill: "forwards" },
    );
  const ringAt = (f: Frame) =>
    `translate(${f.x - H.x}px, ${f.y - H.y}px) scale(${f.ring.r / copy.hoop.r.baseVal.value})`;
  const camAnim = play(copy.cam, (f) => ({ transform: camera(f, H) }));
  const anims = [
    camAnim,
    play(copy.ink, (f) => ({ opacity: f.ink })),
    play(copy.ring, (f) => ({ transform: ringAt(f) })),
    ...copy.shadows.map((el) => play(el, (f) => ({ opacity: f.shadow }))),
    ...(copy.words ? [play(copy.words, (f) => ({ opacity: f.words }))] : []),
  ];

  // The real page changes underneath once the copy is on screen.
  raf = requestAnimationFrame(() => {
    raf = requestAnimationFrame(() => {
      if (aborted) return;
      pushed = true;
      router.push(url.pathname + url.search + url.hash);
    });
  });

  // ── The new page is in: frame by frame ────────────────────────────────
  let open = false;
  let hero: DOMRect | null = null;

  const paint = (f: Frame) => {
    copy.cam.style.transform = camera(f, H);
    copy.ink.style.opacity = String(f.ink);
    copy.shadows.forEach((el) => (el.style.opacity = String(f.shadow)));
    if (copy.words) copy.words.style.opacity = String(f.words);

    // The live page through the hole, once the hole is ink and sits on the new page's ink hero.
    const r = HOLE.outer * f.z;
    const onHero = hero !== null && f.x - r >= hero.left && f.x + r <= hero.right && f.y + r <= hero.bottom;
    if (!open && f.t >= INK_IN && (onHero || f.t >= P.heroAt)) {
      open = true;
      copy.under.style.visibility = "hidden";
      copy.ink.style.visibility = "hidden";
    }

    const drawn = cut(f.z, P.draw[0], P.draw[1]);
    const { svg, cam } = copy.drawing;
    svg.style.visibility = drawn > 0 ? "visible" : "hidden";
    svg.style.opacity = String(drawn);
    if (drawn > 0) cam.setAttribute("transform", `translate(${f.x - H.x * f.z} ${f.y - H.y * f.z}) scale(${f.z})`);
    copy.cam.style.visibility = drawn >= 1 ? "hidden" : "";

    // The floating buttons' copies: the hole passes over them onto the real ones.
    const mask = `radial-gradient(circle at ${f.x.toFixed(1)}px ${f.y.toFixed(1)}px, transparent ${(HOLE.inner * f.z).toFixed(1)}px, #000 ${r.toFixed(1)}px)`;
    copy.floats.style.setProperty("-webkit-mask-image", mask);
    copy.floats.style.setProperty("mask-image", mask);

    copy.hoop.setAttribute("cx", f.x.toFixed(2));
    copy.hoop.setAttribute("cy", f.y.toFixed(2));
    copy.hoop.setAttribute("r", f.ring.r.toFixed(2));
    copy.hoop.setAttribute("stroke-width", f.ring.width.toFixed(2));
    copy.ring.style.opacity = String(f.ring.opacity);

    if (deep) deep.style.scale = f.deep.toFixed(4);
    if (f.t >= P.heroAt) markDiveDone();
  };

  const onward = (start: number) => {
    const ms = Math.min(Number(camAnim.currentTime ?? 0), total);
    let t = tAt(ms);
    let speed = speedAt(ms);
    // Only the hero zooms, not the whole page: what's further down (the offer's
    // zone, the triggers) stays where it is. Clipped at the screen's sides, as
    // in the design's stage: wider than the screen, the page would scroll
    // sideways (a phone zooms out to fit it, and everything fixed moves).
    main = document.getElementById("main");
    const first = main?.firstElementChild;
    if (main && first instanceof HTMLElement) {
      main.style.overflowX = "clip";
      deep = first;
      // Measured before it's zoomed; it zooms about the middle of the screen, as in the design.
      hero = first.getBoundingClientRect();
      first.style.transformOrigin = `${C.x - hero.left}px ${C.y - hero.top}px`;
      first.style.willChange = "transform";
    }
    // Inline styles first, then the browser's animations off: no frame back at the start.
    copy.ring.style.transform = "none";
    paint(at(t));
    anims.forEach((anim) => anim.cancel());

    let last = start;
    const step = (now: number) => {
      if (aborted) return;
      // A slow frame moves the camera at most a 30 fps frame on: it slows rather than jumps.
      const dt = Math.min(now - last, 1000 / 30);
      last = now;
      speed += (1 - speed) * Math.min(1, dt / P.resume);
      t = Math.min(1, t + (dt * speed) / P.time);
      paint(at(t));
      if (t >= 1) finish();
      else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };

  /** Waits for two smooth frames in a row (the new page's own setup done), or `settleMs`. */
  const settle = () => {
    let last = 0;
    let smooth = 0;
    const tick = (now: number) => {
      if (aborted) return;
      smooth = last && now - last < P.smoothFrame ? smooth + 1 : 0;
      last = now;
      if (smooth >= 2 || now - inAt >= P.settleMs) onward(now);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    clearTimeout(fallback);
    clearTimeout(backTimer);
    anims.forEach((anim) => anim.cancel());
    layer.remove();
    INPUT.forEach((type) => window.removeEventListener(type, hold, listen));
    window.removeEventListener("keydown", onKey, listen);
    window.removeEventListener("popstate", onBack);
    deep?.style.removeProperty("scale");
    deep?.style.removeProperty("transform-origin");
    deep?.style.removeProperty("will-change");
    main?.style.removeProperty("overflow-x");
    endDive();
    onEnd();
  }

  /** Back during the flight: it ends. If the new page is in, the copy (home as it was) stays until home is back. */
  function onBack() {
    if (aborted || done) return;
    aborted = true;
    cancelAnimationFrame(raf);
    clearTimeout(fallback);
    anims.forEach((anim) => anim.pause());
    if (!pushed || !inAt) finish();
    else backTimer = window.setTimeout(finish, P.backMs);
  }

  return {
    routed(pathname) {
      if (done) return;
      const path = route(pathname);
      if (aborted) {
        if (path !== target) finish();
        return;
      }
      if (path !== target || inAt) return;
      inAt = performance.now();
      clearTimeout(fallback);
      settle();
    },
    cancel: finish,
  };
}
