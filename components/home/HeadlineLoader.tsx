"use client";

import { useRef } from "react";
import { studio } from "@/content/site";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { homeIntroPending, markLoaderDone, onLoaderDone } from "@/components/motion/loader-events";
import { HERO_PRESET } from "@/components/motion/presets";
import { stepAttr } from "@/components/motion/sequence-context";

function Store() {
  return (
    <>
      <span className="font-serif font-light text-wine-light italic">store</span>.
    </>
  );
}

export function HeadlineLoader() {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    const heading = ref.current;
    if (!heading || !homeIntroPending()) return;
    if (performance.now() > 4000) {
      markLoaderDone();
      return;
    }

    const final = heading.querySelector<HTMLElement>("[data-final]")!;
    const mask = document.createElement("span");
    mask.setAttribute("aria-hidden", "true");
    mask.className = "absolute -top-[0.06em] left-0 h-[1.12em] w-max overflow-hidden leading-[1.12]";
    const strip = document.createElement("span");
    strip.className = "block transition-transform duration-[220ms] ease-kinetic";
    const rows = studio.loaderWords.desktop.map(() => {
      const row = document.createElement("span");
      row.className = "block h-[1.12em] text-ivory/30";
      strip.append(row);
      return row;
    });
    const last = final.cloneNode(true) as HTMLElement;
    last.removeAttribute("data-final");
    last.className = "block h-[1.12em]";
    strip.append(last);
    mask.append(strip);
    final.after(mask);
    const fitWords = () => {
      rows.forEach((row, i) => { row.textContent = studio.loaderWords.desktop[i] + "."; });
      if (window.innerWidth < 768 || mask.getBoundingClientRect().right > window.innerWidth - 8) {
        rows.forEach((row, i) => { row.textContent = studio.loaderWords.mobile[i] + "."; });
      }
    };
    fitWords();
    window.addEventListener("resize", fitWords);
    // Keep every wrapping decision anchored to the real final word.
    const tl = gsap.timeline({ paused: true });
    gsap.set(final, { opacity: 0 });
    tl.from(heading.querySelectorAll("[data-rise]"), { y: "0.22em", stagger: 0.025, duration: 0.24, ease: "power3.out" }, 0);
    [0.65, 1.1, 1.55].forEach((at, index) => {
      tl.call(() => { strip.style.transform = `translateY(-${25 * (index + 1)}%)`; }, [], at);
    });
    const settle = () => {
      mask.remove();
      final.style.opacity = "1";
    };
    tl.call(settle, [], 1.77).call(markLoaderDone, [], 1.9);
    let active = true;
    const play = () => {
      if (active && homeIntroPending() && tl.paused()) {
        fitWords();
        tl.play();
      }
    };
    const timeout = window.setTimeout(play, 600);
    document.fonts.ready.then(play);
    const off = onLoaderDone(() => {
      tl.pause();
      settle();
    });
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const skip = () => markLoaderDone();
    preference.addEventListener("change", skip);
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      active = false;
      mask.remove();
      window.removeEventListener("resize", fitWords);
      clearTimeout(timeout);
      off();
      preference.removeEventListener("change", skip);
      window.removeEventListener("keydown", skip);
      queueMicrotask(() => { if (!heading.isConnected) markLoaderDone(); });
    };
  }, { scope: ref });

  return (
    <h1 ref={ref} id="hero-title" data-headline-cycle aria-label="Your Instagram, turned into a store."
      {...stepAttr({ kind: "text", split: "words", ...HERO_PRESET.heading })}
      className="home-hero-title text-[clamp(2rem,9.4vw,7rem)] leading-[1] font-semibold tracking-[-0.04em] md:text-[clamp(2.5rem,10.5vw,7rem)] lg:text-[clamp(2.5rem,9vw,7rem)]">
      <span data-rise className="inline-block">Your</span>{" "}<span data-rise className="inline-block">Instagram,</span>{" "}<br className="hidden md:block" />
      <span data-rise className="inline-block">turned</span>{" "}<span data-rise className="inline-block">into</span>{" "}<span data-rise className="inline-block">a</span>{" "}
      <span data-rise className="relative inline-block whitespace-nowrap">
        <span data-final><Store /></span>
      </span>
    </h1>
  );
}
