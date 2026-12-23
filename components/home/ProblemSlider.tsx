"use client";

import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { niches, problemExamples, problemSlider, type ProblemExample } from "@/content/site";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { prefersReducedMotion } from "@/components/motion/env";
import { PROBLEM_PRESET as P } from "@/components/motion/presets";
import { useReducedMotion } from "@/components/motion/useMediaQuery";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Home "The problem": the same photo as a grey post full of DMs (the feed,
 * left of the line) and as a product page (the store, right of it). It plays
 * through the niches; a hidden range input lets people drag the line.
 *
 * The server HTML is the finished Fashion frame with the line at 50%, so it's
 * complete without JS. Both layouts (from md, and phones) are in the page and
 * CSS shows one; every tween and the line position set both, so switching
 * size mid-way stays in step. The two layers are clipped on either side of
 * the line instead of stacked, so the dark layer never shows round the light
 * side's rounded corners.
 */

const examples = niches.map((niche) => ({ niche, ...problemExamples[niche] }));
const noop = () => () => {};

/** Seconds a run holds its finished frame before the next niche (after the last product line is in). */
const HOLD = P.next - (P.product.at + 3 * P.product.stagger + P.product.duration);

function valueText(pos: number) {
  if (pos === 50) return "Half feed, half store";
  if (pos >= 100) return "All feed";
  if (pos <= 0) return "All store";
  return `${pos}% feed, ${100 - pos}% store`;
}

function summary(e: ProblemExample) {
  return `${problemSlider.feedLabel}: ${e.dms[0]}, ${e.dms[1]}. In your store: ${e.product}, ${formatINR(e.price)}, ${e.optionsSummary}, ${e.button.toLowerCase()}.`;
}

/** Resolves once the photo is loaded and decoded (or failed: never hang). */
const decoded = new Map<string, Promise<void>>();
function decode(src: string) {
  let done = decoded.get(src);
  if (!done) {
    const img = new Image();
    img.src = src;
    done = img.decode().catch(() => {});
    decoded.set(src, done);
  }
  return done;
}

export function ProblemSlider() {
  const rootRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const posRef = useRef({ value: P.rest as number });
  // Autoplay is on until the visitor pauses or drags. `started`: the first
  // run has been set up (near the screen); it plays once the box is on screen.
  const autoplayRef = useRef(true);
  const startedRef = useRef(false);
  const inViewRef = useRef(false);
  const draggingRef = useRef(false);
  const seqRef = useRef(0);

  const [index, setIndex] = useState(0);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(true);
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const reducedMotion = useReducedMotion();

  const example = examples[index];

  /** Line at `pos`% from the left: clips, line, phone panel, range input. */
  const apply = useCallback((raw: number) => {
    const root = rootRef.current;
    if (!root) return;
    const pos = Math.min(100, Math.max(0, raw));
    // Phones: the panel under the photo is all store at 50% and all feed at 100%.
    const panel = Math.max(0, (pos - P.rest) * 2);
    root.querySelectorAll<HTMLElement>("[data-feed]").forEach((el) => {
      el.style.clipPath = `inset(0 ${100 - pos}% 0 0)`;
    });
    root.querySelectorAll<HTMLElement>("[data-store]").forEach((el) => {
      el.style.clipPath = `inset(0 0 0 ${pos}%)`;
    });
    root.querySelectorAll<HTMLElement>("[data-line]").forEach((el) => {
      el.style.transform = `translateX(${pos}%)`;
    });
    root.querySelectorAll<HTMLElement>("[data-panel-feed]").forEach((el) => {
      el.style.clipPath = `inset(0 ${100 - panel}% 0 0)`;
    });
    root.querySelectorAll<HTMLElement>("[data-panel-store]").forEach((el) => {
      el.style.clipPath = `inset(0 0 0 ${panel}%)`;
    });
    const rounded = Math.round(pos);
    root.querySelectorAll<HTMLInputElement>("input[data-wipe]").forEach((el) => {
      if (Number(el.value) !== rounded) el.value = String(rounded);
      el.setAttribute("aria-valuetext", valueText(rounded));
    });
  }, []);

  /** Play the current timeline only while it's on screen, the tab is open and nobody is dragging. */
  const sync = useCallback(() => {
    const tl = tlRef.current;
    if (!tl || tl.progress() === 1) return;
    tl.paused(!(inViewRef.current && !document.hidden && !draggingRef.current));
  }, []);

  /** Jump the running timeline to its finished frame (line at 50%) and drop it. */
  const finish = useCallback(() => {
    const tl = tlRef.current;
    if (!tl) return;
    tl.progress(1, true).kill();
    tlRef.current = null;
    apply(posRef.current.value);
  }, [apply]);

  const { contextSafe } = useGSAP({ scope: rootRef });

  // Built synchronously right after React has put niche `k` in the DOM, so
  // the hidden start states are set before the browser paints.
  const build = contextSafe((k: number) => {
    const root = rootRef.current;
    if (!root) return;
    // Only the layout on show (desktop and phone are both in the HTML; CSS
    // hides one). GSAP reads a hidden element's transform by moving it into
    // <html> and back, which restyles the whole page each time: on a phone,
    // building the first niche froze the scroll for over half a second.
    const q = (selector: string) =>
      Array.from(root.querySelectorAll<HTMLElement>(selector)).filter((el) => el.getClientRects().length > 0);
    const pos = posRef.current;
    const to = { opacity: 1, y: 0, scale: 1 };

    const tl = gsap.timeline({ paused: true });
    const fade = { duration: P.photo.duration, ease: P.photo.ease };
    const move = () => apply(pos.value);
    // Photos: opacity only (no transform to read), in both layouts, so the
    // right one shows if the layout changes.
    const photos = (selector: string) => root.querySelectorAll<HTMLElement>(selector);
    tl.to(photos(`[data-photo="${k}"]`), { opacity: 1, ...fade }, P.photo.at)
      .to(photos(`[data-photo]:not([data-photo="${k}"])`), { opacity: 0, ...fade }, P.photo.at)
      .to(pos, { value: 100, duration: P.close.duration, ease: P.close.ease, onUpdate: move }, P.close.at);
    P.dms.at.forEach((at, i) =>
      tl.fromTo(q(`[data-dm="${i}"]`), P.pop.from, { ...to, duration: P.pop.duration, ease: P.pop.ease }, at),
    );
    P.dms.more.forEach((at, i) =>
      tl.fromTo(q(`[data-more="${i}"]`), P.pop.from, { ...to, duration: P.pop.duration, ease: P.pop.ease }, at),
    );
    tl.fromTo(q("[data-dm-price]"), P.dmForPrice.from, { ...to, duration: P.dmForPrice.duration, ease: P.dmForPrice.ease }, P.dmForPrice.at)
      .to(pos, { value: P.rest, duration: P.sweep.duration, ease: P.sweep.ease, onUpdate: move }, P.sweep.at);
    for (let i = 0; i < 4; i++) {
      tl.fromTo(
        q(`[data-product="${i}"]`),
        P.product.from,
        { ...to, duration: P.product.duration, ease: P.product.ease },
        P.product.at + i * P.product.stagger,
      );
    }
    tl.call(
      () => {
        if (autoplayRef.current) void select((k + 1) % examples.length);
      },
      undefined,
      P.next,
    );

    tlRef.current = tl;
    sync();
  });

  // Already on screen when the page loads (a refresh halfway down): what's
  // painted is the first niche's finished frame, so hold it as a run would,
  // then go on to the next niche. Replaying the first one would blank it.
  const hold = contextSafe(() => {
    const tl = gsap.timeline({ paused: true });
    tl.call(
      () => {
        if (autoplayRef.current) void select(1 % examples.length);
      },
      undefined,
      HOLD,
    );
    tlRef.current = tl;
    sync();
  });

  // Reduced motion: the new niche appears at once, the line stays where it is.
  const showAtOnce = contextSafe((k: number) => {
    const root = rootRef.current;
    if (!root) return;
    gsap.set(root.querySelectorAll(`[data-photo="${k}"]`), { opacity: 1 });
    gsap.set(root.querySelectorAll(`[data-photo]:not([data-photo="${k}"])`), { opacity: 0 });
  });

  /** Bring niche k's button into view by scrolling the row only (never the page). */
  function revealButton(k: number) {
    const row = rowRef.current;
    const button = row?.children[k] as HTMLElement | undefined;
    if (!row || !button || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({
      left: button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }

  /** Show niche k: wait for its photo, swap the words, then run its timeline. */
  async function select(k: number) {
    const seq = ++seqRef.current;
    tlRef.current?.pause();
    revealButton(k);
    await decode(examples[k].photo);
    if (seq !== seqRef.current || !rootRef.current) return;

    tlRef.current?.kill();
    tlRef.current = null;
    flushSync(() => {
      setNear(true);
      setIndex(k);
    });
    if (prefersReducedMotion()) showAtOnce(k);
    else build(k);
  }

  function stopAutoplay() {
    autoplayRef.current = false;
    startedRef.current = true;
    seqRef.current++;
    setPlaying(false);
  }

  function togglePlay() {
    if (autoplayRef.current) {
      stopAutoplay();
      finish();
      posRef.current.value = P.rest;
      apply(P.rest);
    } else {
      autoplayRef.current = true;
      startedRef.current = true;
      setPlaying(true);
      void select((index + 1) % examples.length);
    }
  }

  /** A niche button: play that one (or show it at once), then carry on if autoplay is on. */
  function pick(k: number) {
    startedRef.current = true;
    void select(k);
  }

  function onInput(event: React.FormEvent<HTMLInputElement>) {
    const value = Number(event.currentTarget.value);
    if (autoplayRef.current || tlRef.current) {
      stopAutoplay();
      finish();
    }
    posRef.current.value = value;
    apply(value);
  }

  function onPointerDown() {
    draggingRef.current = true;
    sync();
  }

  function onPointerUp() {
    draggingRef.current = false;
    sync();
  }

  // Near the screen: load the other photos and get the first run ready.
  // Coming up from below, its start frame is set while it's still off
  // screen (setting it in view blanked the painted frame); already on
  // screen, the painted frame holds (hold). Runs play and pause with the box
  // on screen (sync).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const boxes = root.querySelectorAll("[data-box]");
    const seen = new Map<Element, boolean>();

    const nearObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((e) => e.isIntersecting);
        if (!entry) return;
        nearObserver.disconnect();
        setNear(true);
        if (startedRef.current || !autoplayRef.current || prefersReducedMotion()) return;
        startedRef.current = true;
        if (entry.boundingClientRect.top < window.innerHeight) hold();
        else void select(0);
      },
      { rootMargin: P.loadMargin },
    );
    const viewObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => seen.set(entry.target, entry.intersectionRatio >= P.startShare - 0.01));
        inViewRef.current = [...seen.values()].some(Boolean);
        sync();
      },
      { threshold: [0, P.startShare - 0.01, P.startShare] },
    );
    boxes.forEach((box) => {
      nearObserver.observe(box);
      viewObserver.observe(box);
    });
    document.addEventListener("visibilitychange", sync);
    return () => {
      nearObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
    // select is stable enough: it only reads refs and calls setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sync]);

  // Reduced motion switched on mid-way: stop and show the finished frame.
  useEffect(() => {
    if (!reducedMotion) return;
    autoplayRef.current = false;
    startedRef.current = true;
    seqRef.current++;
    finish();
  }, [reducedMotion, finish]);

  const showControls = mounted && !reducedMotion;
  const photoSrc = (i: number) => (i === 0 || near ? examples[i].photo : undefined);

  const wipe = (className: string) =>
    mounted && (
      <input
        type="range"
        data-wipe=""
        min={0}
        max={100}
        step={1}
        defaultValue={P.rest}
        aria-label={problemSlider.sliderLabel}
        aria-valuetext={valueText(P.rest)}
        onInput={onInput}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cn("peer absolute inset-0 z-[3] m-0 size-full cursor-ew-resize touch-pan-y opacity-0", className)}
      />
    );

  const line = (knob: string, arrows: string) => (
    <div data-line="" aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]" style={{ transform: "translateX(50%)" }}>
      <div className="absolute inset-y-0 left-0 -ml-px w-0.5 bg-ivory" />
      <div
        hidden={!mounted}
        className={cn(
          "absolute left-0 flex -translate-x-1/2 items-center justify-center rounded-full bg-ivory text-ink shadow-[0_6px_24px_rgb(14_14_14/0.28)]",
          "[.peer:focus-visible~*_&]:outline-3 [.peer:focus-visible~*_&]:outline-offset-3 [.peer:focus-visible~*_&]:outline-wine",
          knob,
        )}
      >
        <svg viewBox="0 0 30 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={arrows}>
          <path d="M8 1 1 8l7 7M22 1l7 7-7 7" />
        </svg>
      </div>
    </div>
  );

  const pauseLabel = playing ? problemSlider.pause : problemSlider.play;
  const pauseIcon = playing ? (
    <Pause aria-hidden="true" className="size-4" />
  ) : (
    <Play aria-hidden="true" className="size-4 translate-x-px" />
  );

  return (
    <div ref={rootRef} className="mt-8 md:mt-10">
      <div className="flex items-center justify-between gap-6">
        <div
          ref={rowRef}
          role="group"
          aria-label={problemSlider.nichesLabel}
          className="relative -mx-6 flex gap-2 overflow-x-auto px-6 [scrollbar-width:none] md:mx-0 md:flex-wrap md:gap-2.5 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {examples.map((e, i) => (
            <button
              key={e.niche}
              type="button"
              aria-pressed={i === index}
              onClick={() => pick(i)}
              className="h-[46px] flex-none rounded-full border border-ink/25 px-[18px] text-[15px] font-semibold text-ink transition-colors duration-300 hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-ivory focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-wine md:px-[22px] md:text-base"
            >
              {e.niche}
            </button>
          ))}
        </div>
        <button
          type="button"
          hidden={!showControls}
          onClick={togglePlay}
          aria-label={pauseLabel}
          className="hidden size-[46px] flex-none items-center justify-center rounded-full border border-ink/25 text-ink transition-colors duration-300 hover:border-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-wine md:flex [&[hidden]]:hidden"
        >
          {pauseIcon}
        </button>
      </div>

      <p className="sr-only">{summary(example)}</p>

      {/* From md: DMs | photo | product, in one 580px box. --photo and --pad
          shrink below xl so the side columns never overlap the photo. On short
          screens the box shortens so the buttons and box fit under the navbar
          (down to 512px: exactly a 1366×650 screen). */}
      <div
        data-box=""
        className="relative mt-5 hidden h-[clamp(28rem,calc(100svh-11rem),32.5rem)] overflow-hidden rounded-[28px] [--pad:1.5rem] [--photo:30%] md:block xl:h-[clamp(32rem,calc(100svh-8.625rem),36.25rem)] xl:[--pad:3rem] xl:[--photo:35.53%]"
      >
        <div data-feed="" aria-hidden="true" className="absolute inset-0 bg-plum text-ivory" style={{ clipPath: "inset(0 50% 0 0)" }}>
          <Photos src={photoSrc} className="brightness-[.62] contrast-[1.05] grayscale" />
          <div className="absolute top-(--pad) right-[calc(50%+var(--photo)/2+var(--pad))] left-(--pad) flex flex-col items-start gap-3 xl:gap-3.5">
            <p className="mb-2 text-sm font-semibold text-ivory/75 xl:mb-2.5 xl:text-[15px]">{problemSlider.feedLabel}</p>
            {example.dms.map((dm, i) => (
              <Bubble key={i} data-dm={i}>
                {dm}
              </Bubble>
            ))}
            <p data-dm-price="" className={cn(bubble, "self-end rounded-[18px_18px_6px_18px] bg-wine font-semibold xl:rounded-[22px_22px_6px_22px]")}>
              {problemSlider.dmForPrice}
            </p>
          </div>
          <div className="absolute top-[26%] right-(--pad) left-[calc(50%+var(--photo)/2+var(--pad))] flex flex-col items-start gap-3 xl:gap-3.5">
            {example.moreDms.map((dm, i) => (
              <Bubble key={i} data-more={i}>
                {dm}
              </Bubble>
            ))}
          </div>
        </div>

        <div data-store="" aria-hidden="true" className="absolute inset-0 bg-ivory-deep text-ink" style={{ clipPath: "inset(0 0 0 50%)" }}>
          <Photos src={photoSrc} />
          <div className="absolute top-(--pad) right-[calc(50%+var(--photo)/2+var(--pad))] left-(--pad)">
            <p className="mb-4 text-sm font-semibold text-ink/65 xl:text-[15px]">{problemSlider.storeLabel}</p>
            <p className="font-display text-[1.75rem] leading-[1.1] font-semibold tracking-[-0.03em] xl:text-[2.5rem]">
              {problemSlider.storeLine}
            </p>
          </div>
          <div className="absolute inset-y-(--pad) right-(--pad) left-[calc(50%+var(--photo)/2+var(--pad))] flex flex-col">
            <p className="mb-4 text-sm font-semibold text-ink/65 xl:mb-5 xl:text-[15px]">{problemSlider.storeLabel}</p>
            <p data-product="0" className="font-display text-2xl leading-[1.1] font-semibold tracking-[-0.025em] xl:text-[2.125rem]">
              {example.product}
            </p>
            <p data-product="1" className="mt-3 mb-6 text-[1.375rem] font-bold xl:mt-3.5 xl:mb-7 xl:text-[1.75rem]">
              {formatINR(example.price)}
            </p>
            <div data-product="2">
              <p className="mb-2.5 text-sm font-semibold text-ink/70">{example.option.label}</p>
              <Options option={example.option} className="px-3 py-2 text-[13px] xl:px-4 xl:py-[11px] xl:text-[15px]" />
            </div>
            <div className="flex-1" />
            <div data-product="3">
              <span className="block rounded-full bg-wine py-4 text-center text-base font-bold text-ivory xl:py-[19px] xl:text-lg">
                {example.button}
              </span>
              <p className="mt-4 text-center text-sm text-ink/70">{problemSlider.payment}</p>
            </div>
          </div>
        </div>

        {wipe("")}
        {/* size-16 is 5.5rem in this theme, so the 64px knob is spelled out. */}
        {line("bottom-14 size-[4rem]", "w-[30px] h-4")}
      </div>

      {/* Phones: the photo with the DMs on its grey side, then a panel the product wipes over. */}
      <div data-box="" className="relative mt-1 -mx-2 overflow-hidden rounded-3xl md:hidden">
        <div className="relative h-[400px] overflow-hidden">
          <div data-feed="" aria-hidden="true" className="absolute inset-0 bg-plum text-ivory" style={{ clipPath: "inset(0 50% 0 0)" }}>
            <Photos src={photoSrc} full className="brightness-[.55] contrast-[1.05] grayscale" />
            <div className="absolute top-3.5 left-3 flex flex-col items-start gap-[9px]">
              {example.dms.map((dm, i) => (
                <Bubble key={i} data-dm={i} phone>
                  {dm}
                </Bubble>
              ))}
              <p data-dm-price="" className={cn(phoneBubble, "mt-1 ml-[34px] rounded-[17px_17px_6px_17px] bg-wine font-bold max-[389px]:ml-5")}>
                {problemSlider.dmForPrice}
              </p>
            </div>
            <div className="absolute top-[150px] left-[55%] flex flex-col items-start gap-[9px]">
              {example.moreDms.map((dm, i) => (
                <Bubble key={i} data-more={i} phone>
                  {dm}
                </Bubble>
              ))}
            </div>
          </div>
          <div data-store="" aria-hidden="true" className="absolute inset-0 bg-ivory-deep" style={{ clipPath: "inset(0 0 0 50%)" }}>
            <Photos src={photoSrc} full />
          </div>

          {wipe("")}
          {line("bottom-[18px] size-13", "w-[26px] h-3.5")}

          <button
            type="button"
            hidden={!showControls}
            onClick={togglePlay}
            aria-label={pauseLabel}
            className="absolute top-3 right-3 z-[4] flex size-11 items-center justify-center rounded-full border border-ivory/30 bg-ink/70 text-ivory focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ivory"
          >
            {pauseIcon}
          </button>
        </div>

        <div className="relative h-[228px]">
          <div data-panel-feed="" aria-hidden="true" className="absolute inset-0 bg-plum px-5 py-[22px] text-ivory" style={{ clipPath: "inset(0 100% 0 0)" }}>
            <p className="mb-3 text-sm font-semibold text-ivory/75">{problemSlider.feedLabel}</p>
            <p className="font-display text-[1.5625rem] leading-[1.15] font-semibold tracking-[-0.02em]">{problemSlider.waitLine}</p>
          </div>
          <div data-panel-store="" aria-hidden="true" className="absolute inset-0 bg-ivory-deep p-5 text-ink" style={{ clipPath: "inset(0 0 0 0%)" }}>
            <p className="mb-2.5 text-sm font-semibold text-ink/65">{problemSlider.storeLabel}</p>
            <div className="flex items-baseline justify-between gap-3">
              <p data-product="0" className="font-display text-xl leading-[1.15] font-semibold tracking-[-0.03em] whitespace-nowrap">
                {example.product}
              </p>
              <p data-product="1" className="text-xl font-extrabold">
                {formatINR(example.price)}
              </p>
            </div>
            <div data-product="2" className="mt-[18px] mb-5">
              <Options option={example.option} className="flex h-11 min-w-11 items-center justify-center px-[15px] text-[15px]" />
            </div>
            <span data-product="3" className="block rounded-full bg-wine py-3.5 text-center text-[17px] font-bold text-ivory">
              {example.button}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const bubble =
  "rounded-[18px_18px_18px_6px] px-4 py-2.5 text-[15px] whitespace-nowrap xl:rounded-[22px_22px_22px_6px] xl:px-5 xl:py-[13px] xl:text-[19px]";
// Under 390px a bit smaller, so the longest DM ("order kaise karu?") stays clear of the line at 50%.
const phoneBubble =
  "rounded-[17px_17px_17px_6px] px-4 py-2.5 text-[15px] whitespace-nowrap max-[389px]:px-3.5 max-[389px]:text-sm";

function Bubble({ phone, children, ...rest }: { phone?: boolean; children: string } & Record<`data-${string}`, number>) {
  return (
    <p className={cn(phone ? phoneBubble : bubble, "bg-plum-soft font-medium text-ivory")} {...rest}>
      {children}
    </p>
  );
}

/** All five photos stacked; GSAP cross-fades them. Only Fashion has a src until the box is near. */
function Photos({ src, full = false, className }: { src: (i: number) => string | undefined; full?: boolean; className?: string }) {
  return examples.map((e, i) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={e.niche}
      data-photo={i}
      src={src(i)}
      alt=""
      width={864}
      height={1160}
      loading="lazy"
      decoding="async"
      className={cn(
        "absolute top-0 h-full object-cover",
        full ? "left-0 w-full" : "left-[calc(50%-var(--photo)/2)] w-(--photo)",
        className,
      )}
      style={{ opacity: i === 0 ? 1 : 0 }}
    />
  ));
}

function Options({ option, className }: { option: ProblemExample["option"]; className: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {option.values.map((value, i) => (
        <span
          key={value}
          className={cn(
            "rounded-full border border-ink font-semibold whitespace-nowrap",
            i === option.selected ? "bg-ink text-ivory" : "text-ink",
            className,
          )}
        >
          {value}
        </span>
      ))}
    </div>
  );
}
