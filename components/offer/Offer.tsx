"use client";

import { ChevronUp } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { OFFER_PRESET } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { LOADER_ATTR } from "@/components/motion/loader-events";
import { offer } from "@/content/site";
import { markSeen, type ShownBy } from "@/lib/offer";
import { useOfferStatus } from "./useOffer";

// Its code (and so its videos) loads only when it's about to open.
const OfferDialog = dynamic(() => import("./OfferDialog"), { ssr: false });

/**
 * When the popup opens by itself on this page:
 *  scroll  a share of the page scrolled (offer.triggers.scrollShare)
 *  past    the element `selector` matches has scrolled past the middle of the screen
 *  exit    the mouse leaves through the top (fine pointers); phones: after a delay
 */
export type OfferTrigger = { on: "scroll" } | { on: "past"; selector: string } | { on: "exit" };

/** Once a visit at most, even across client-side page changes (and if storage is blocked). */
let shownThisVisit = false;

/** The loader is gone and, with `menu`, the mobile menu is closed (MobileMenu's html.menu-open). */
function pageFree(menu: boolean): boolean {
  const html = document.documentElement;
  return !html.hasAttribute(LOADER_ATTR) && !(menu && html.classList.contains("menu-open"));
}

/** Run `callback` once the page is free (now, or when it becomes so). Returns a cancel function. */
function whenFree(menu: boolean, callback: () => void): () => void {
  if (pageFree(menu)) {
    callback();
    return () => {};
  }
  const observer = new MutationObserver(() => {
    if (!pageFree(menu)) return;
    observer.disconnect();
    callback();
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: [LOADER_ATTR, "class"] });
  return () => observer.disconnect();
}

/** Starts listening for the trigger; returns the cleanup. */
function arm(trigger: OfferTrigger, fire: (by: ShownBy) => void): () => void {
  if (trigger.on === "exit") {
    if (!window.matchMedia("(pointer: fine)").matches) {
      const timer = window.setTimeout(() => fire("timer"), offer.triggers.phoneDelayMs);
      return () => window.clearTimeout(timer);
    }
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) fire("exit");
    };
    document.addEventListener("mouseout", onOut);
    return () => document.removeEventListener("mouseout", onOut);
  }

  const check = () => {
    if (trigger.on === "scroll") {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= offer.triggers.scrollShare) fire("scroll");
      return;
    }
    const mark = document.querySelector(trigger.selector);
    if (mark && mark.getBoundingClientRect().bottom < window.innerHeight / 2) fire("scroll");
  };
  check();
  window.addEventListener("scroll", check, { passive: true });
  return () => window.removeEventListener("scroll", check);
}

type OfferProps = {
  /** When it opens by itself. Without one, this page only shows the pill. */
  trigger?: OfferTrigger;
  /** Hide the pill while this element is on screen (/creators: the form). */
  hideWhileVisible?: string;
};

/**
 * The first-visit offer on a page that can show it: home, /work,
 * /work/[slug], /pricing, /about (with a trigger) and /creators (pill only).
 * /concept, /contact, /terms and the 404 don't render it.
 *
 * Only with JS, for a visitor with no saved offer: opens by itself once (then
 * the 30-day seen flag), never while the loader is up or the mobile menu is
 * open. Closed without claiming, a wine pill reopens it until they claim or
 * the 30 days pass. Claimed: nothing.
 */
export function Offer({ trigger, hideWhileVisible }: OfferProps) {
  const status = useOfferStatus();
  const [openBy, setOpenBy] = useState<ShownBy | null>(null);
  const [loaderGone, setLoaderGone] = useState(false);
  const [covered, setCovered] = useState(false);
  const pillRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | "pill" | null>(null);

  const open = useCallback((by: ShownBy) => {
    returnTo.current = by === "tab" ? "pill" : (document.activeElement as HTMLElement | null);
    shownThisVisit = true;
    markSeen();
    setOpenBy(by);
  }, []);

  useEffect(() => whenFree(false, () => setLoaderGone(true)), []);

  // Opens by itself: only for a new visitor, once the page is free.
  const triggerOn = trigger?.on;
  const selector = trigger?.on === "past" ? trigger.selector : undefined;
  useEffect(() => {
    if (status !== "new" || !triggerOn || shownThisVisit) return;
    const current: OfferTrigger =
      triggerOn === "past" ? { on: "past", selector: selector ?? "" } : { on: triggerOn };
    let disarm = () => {};
    let waitForMenu = () => {};
    let fired = false;
    const fire = (by: ShownBy) => {
      if (fired) return;
      fired = true;
      disarm();
      // Fired with the mobile menu open: wait until it closes.
      waitForMenu = whenFree(true, () => {
        if (!shownThisVisit) open(by);
      });
    };
    const waitForLoader = whenFree(false, () => {
      disarm = arm(current, fire);
    });
    return () => {
      waitForLoader();
      waitForMenu();
      disarm();
    };
  }, [status, triggerOn, selector, open]);

  // /creators: no pill over the form.
  useEffect(() => {
    if (!hideWhileVisible) return;
    const target = document.querySelector(hideWhileVisible);
    if (!target) return;
    const observer = new IntersectionObserver((entries) => setCovered(entries[entries.length - 1].isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, [hideWhileVisible]);

  const showPill = status === "seen" && openBy === null && loaderGone && !covered;

  useGSAP(
    () => {
      if (!showPill || prefersReducedMotion() || !pillRef.current) return;
      const { from, ...rest } = OFFER_PRESET.pill;
      gsap.from(pillRef.current, { ...from, ...rest });
    },
    { dependencies: [showPill] },
  );

  // Closed: focus goes back to the pill (opened from it) or to where it was.
  useEffect(() => {
    if (openBy !== null || returnTo.current === null) return;
    const target = returnTo.current === "pill" ? pillRef.current?.querySelector("button") : returnTo.current;
    returnTo.current = null;
    if (target && target.isConnected && target !== document.body) target.focus({ preventScroll: true });
  }, [openBy, showPill]);

  return (
    <>
      {showPill && (
        <div
          ref={pillRef}
          // bg-transparent: after a hero, ScrollFog's `.hero-stack ~ *` gives siblings a background.
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-40 -translate-x-1/2 bg-transparent md:bottom-8 md:left-8 md:translate-x-0"
        >
          <Button aria-haspopup="dialog" onClick={() => open("tab")} className="shadow-xl shadow-ink/30">
            {offer.pill}
            <ChevronUp aria-hidden="true" className="size-4" />
          </Button>
        </div>
      )}
      {openBy && <OfferDialog shownBy={openBy} onClose={() => setOpenBy(null)} />}
    </>
  );
}
