"use client";

import { useLenis } from "lenis/react";
import { ChevronUp } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { AT_WORK_ATTR, FLOATS_ASIDE, isAtWork } from "@/components/layout/floats";
import { FOOTER_SCENE } from "@/components/layout/FooterScene";
import { WHATSAPP_FLOAT } from "@/components/layout/WhatsAppButton";
import { OFFER_PRESET, useMediaQuery, whenLoaderGone } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { DIVE_ATTR, LOADER_ATTR } from "@/components/motion/loader-events";
import { MOBILE_MAX_WIDTH } from "@/components/motion/presets";
import { offer } from "@/content/site";
import { markSeen, type ShownBy } from "@/lib/offer";
import { cn } from "@/lib/utils";
import type { OfferCloseReason } from "./OfferDialog";
import { useOfferStatus } from "./useOffer";

// Not in the page's own bundle: its code is fetched once the page is idle
// (warmUp), so opening it doesn't stall; its video loads only when it opens.
const loadDialog = () => import("./OfferDialog");
const OfferDialog = dynamic(loadDialog, { ssr: false });

/** Phones: at the prices the pill comes in instead of the popup (a sheet over the page mid-scroll stops the scroll). */
const PHONE_QUERY = `(max-width: ${MOBILE_MAX_WIDTH}px)`;

/** The dialog's italic accent word (Fraunces italic): the only face no page uses before it opens. */
function loadDialogFont() {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-fraunces").trim();
  if (family) void document.fonts.load(`italic 400 1em ${family}`).catch(() => {});
}

/**
 * Fetch the dialog's code and its italic font once the loader has gone and
 * the browser is idle, so opening it doesn't stall. Returns the cleanup.
 */
function warmUp(): () => void {
  let idle = 0;
  const hasIdle = typeof window.requestIdleCallback === "function";
  const stop = whenLoaderGone(() => {
    const load = () => {
      void loadDialog().catch(() => {});
      loadDialogFont();
    };
    idle = hasIdle ? window.requestIdleCallback(load, { timeout: 4000 }) : window.setTimeout(load, 2000);
  });
  return () => {
    stop();
    if (hasIdle) window.cancelIdleCallback(idle);
    else window.clearTimeout(idle);
  };
}

/** The packages sections (/pricing, home, /creators): the popup opens by itself only here. */
const ZONE = "[data-offer-zone]";
/** Where "See the prices" goes, if the page marks it apart from the zone (home: the tags). */
const PRICES = "[data-offer-prices]";
/** The pill steps aside while any of these is on screen: a form, and the parts of /pricing it would cover. */
const HIDE_PILL = `main form, ${FLOATS_ASIDE}`;
/** A zone counts as reached once it crosses the middle band of the screen. */
const ZONE_MARGIN = "-30% 0px -30% 0px";

/** Once a visit at most, even across client-side page changes (and if storage is blocked). */
let shownThisVisit = false;

/**
 * The loader is gone, no flight through a price tag is on (DIVE_ATTR: the
 * popup's timer may still be running from the home packages when "Compare
 * packages" is clicked) and, with `menu`, the mobile menu is closed
 * (MobileMenu's html.menu-open).
 */
function pageFree(menu: boolean): boolean {
  const html = document.documentElement;
  return (
    !html.hasAttribute(LOADER_ATTR) &&
    !html.hasAttribute(DIVE_ATTR) &&
    !(menu && html.classList.contains("menu-open"))
  );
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
  observer.observe(document.documentElement, { attributes: true, attributeFilter: [LOADER_ATTR, DIVE_ATTR, "class"] });
  return () => observer.disconnect();
}

/**
 * Calls `fire` once a packages section is in the middle of the screen and
 * the visitor has stopped scrolling for offer.delayMs: every scroll starts
 * the wait again, so it never opens mid-scroll (scrolled past: nothing).
 * Returns the cleanup.
 */
function armZones(fire: () => void): () => void {
  const zones = Array.from(document.querySelectorAll(ZONE));
  if (zones.length === 0) return () => {};
  const inView = new Set<Element>();
  let timer: number | undefined;
  const stop = () => {
    window.clearTimeout(timer);
    timer = undefined;
  };
  const restart = () => {
    stop();
    // Never mid-flight (the home work section's dark stage): the next scroll starts the wait again.
    if (inView.size > 0)
      timer = window.setTimeout(() => {
        if (!isAtWork()) fire();
      }, offer.delayMs);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) inView.add(entry.target);
        else inView.delete(entry.target);
      }
      restart();
    },
    { rootMargin: ZONE_MARGIN },
  );
  zones.forEach((zone) => observer.observe(zone));
  window.addEventListener("scroll", restart, { passive: true });
  return () => {
    observer.disconnect();
    window.removeEventListener("scroll", restart);
  };
}

/**
 * The first-visit offer, on every page (in the root layout).
 *
 * Only with JS. For a visitor with no saved offer it opens by itself once
 * (then the 30-day seen flag), offer.delayMs after a packages section
 * ([data-offer-zone]) comes into view, and never while the loader is up or
 * the mobile menu is open, and only once scrolling has stopped. On phones the
 * pill comes in there instead (a sheet over the page mid-scroll stops the
 * scroll), and it counts as seen. On phones the pill shows only while a
 * packages section is on screen, and the WhatsApp button steps aside for it:
 * one floating button at a time. The pill fades out while the footer is on
 * screen.
 * Closed without claiming, a wine pill reopens it on any page until they
 * claim or the 30 days pass. Claimed: no popup, no
 * pill; the package prices show the 10% off (OfferSwap, OfferLine).
 */
export function Offer() {
  const status = useOfferStatus();
  const pathname = usePathname();
  const router = useRouter();
  const lenis = useLenis();
  const [openBy, setOpenBy] = useState<ShownBy | null>(null);
  const [loaderGone, setLoaderGone] = useState(false);
  /**
   * Whether a form is on screen, and on which page (so a new page starts
   * uncovered). Null until first checked: the pill waits for it, so a refresh
   * over a form (the home hero's handle box) never flashes it in and out.
   */
  const [cover, setCover] = useState<{ on: string; covered: boolean } | null>(null);
  /** A phone reached the prices: the pill, even if storage is blocked and "seen" can't be saved. */
  const [phonePill, setPhonePill] = useState(false);
  const phone = useMediaQuery(PHONE_QUERY);
  /** A packages section is on screen on this page (phones show the pill only then). */
  const [zoneOn, setZoneOn] = useState<string | null>(null);
  /** Some of the footer is on screen: the pill fades out (it would cover the footer's button and ©). Null until first checked. */
  const [atFooter, setAtFooter] = useState<boolean | null>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | "pill" | null>(null);
  const afterClose = useRef<OfferCloseReason>(undefined);

  const open = useCallback((by: ShownBy) => {
    returnTo.current = by === "pill" ? "pill" : (document.activeElement as HTMLElement | null);
    shownThisVisit = true;
    markSeen();
    setOpenBy(by);
  }, []);

  useEffect(() => whenFree(false, () => setLoaderGone(true)), []);

  // It may open on this visit (by itself or from the pill): have its code ready.
  const mayOpen = status === "new" || status === "seen";
  useEffect(() => {
    if (mayOpen) return warmUp();
  }, [mayOpen]);

  // Opens by itself at a packages section (on a phone: the pill comes in):
  // only for a new visitor, once the page is free.
  useEffect(() => {
    if (status !== "new" || shownThisVisit) return;
    let disarm = () => {};
    let waitForMenu = () => {};
    let fired = false;
    const fire = () => {
      if (fired) return;
      fired = true;
      disarm();
      if (window.matchMedia(PHONE_QUERY).matches) {
        shownThisVisit = true;
        markSeen();
        setPhonePill(true);
        return;
      }
      // Fired with the mobile menu open: wait until it closes.
      waitForMenu = whenFree(true, () => {
        if (!shownThisVisit) open("auto");
      });
    };
    const waitForLoader = whenFree(false, () => {
      disarm = armZones(fire);
    });
    return () => {
      waitForLoader();
      waitForMenu();
      disarm();
    };
  }, [status, pathname, open]);

  // No pill over a form (or the /pricing pads).
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll(HIDE_PILL));
    if (targets.length === 0) {
      // Nothing to cover: say so on the next frame, as an observer would.
      const frame = requestAnimationFrame(() => setCover({ on: pathname, covered: false }));
      return () => cancelAnimationFrame(frame);
    }
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setCover({ on: pathname, covered: visible.size > 0 });
    });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [pathname]);

  // The footer is in the root layout, so one observer serves every page; a
  // page change scrolls to the top, which reports it off screen again.
  useEffect(() => {
    const footer = document.querySelector(FOOTER_SCENE);
    if (!footer) {
      const frame = requestAnimationFrame(() => setAtFooter(false));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(([entry]) => setAtFooter(entry.isIntersecting));
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  // Phones: is a packages section on screen?
  useEffect(() => {
    if (!phone) return;
    const zones = Array.from(document.querySelectorAll(ZONE));
    if (zones.length === 0) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setZoneOn(visible.size > 0 ? pathname : null);
    });
    zones.forEach((zone) => observer.observe(zone));
    return () => observer.disconnect();
  }, [phone, pathname]);

  const covered = cover?.on === pathname && cover.covered;
  // Both checks have reported at least once (a frame after the page's code runs).
  const checked = cover !== null && atFooter !== null;
  const atPrices = !phone || zoneOn === pathname;
  const showPill =
    (status === "seen" || (phonePill && status === "new")) &&
    openBy === null &&
    loaderGone &&
    checked &&
    !covered &&
    atPrices;

  // One floating button at a time: the WhatsApp button (phones) steps aside for the pill.
  useEffect(() => {
    const whatsapp = document.querySelector<HTMLElement>(WHATSAPP_FLOAT);
    whatsapp?.toggleAttribute("data-offer-pill", showPill);
    return () => whatsapp?.removeAttribute("data-offer-pill");
  }, [showPill]);

  useGSAP(
    () => {
      if (!showPill || prefersReducedMotion() || !pillRef.current) return;
      const { from, ...rest } = OFFER_PRESET.pill;
      gsap.from(pillRef.current, { ...from, ...rest });
    },
    { dependencies: [showPill] },
  );

  // Closed: "See the prices" goes to this page's packages (or /pricing) and
  // the new prices come in; otherwise focus goes back to the pill or to where it was.
  useEffect(() => {
    if (openBy !== null) return;
    const reason = afterClose.current;
    afterClose.current = undefined;

    if (reason === "prices") {
      returnTo.current = null;
      const zone = document.querySelector<HTMLElement>(PRICES) ?? document.querySelector<HTMLElement>(ZONE);
      if (!zone) {
        router.push("/pricing");
        return;
      }
      zone.focus({ preventScroll: true });
      const reduce = prefersReducedMotion();
      const reveal = () => {
        if (reduce) return;
        // Only the amounts on show: /pricing has the three rolls and the
        // phone's one in the HTML, and the hidden layout's must not be tweened.
        const shown = Array.from(zone.querySelectorAll("[data-price-offer]")).filter((el) => el.getClientRects().length > 0);
        gsap.from(shown, { ...OFFER_PRESET.prices.from, ...OFFER_PRESET.prices.tween });
      };
      if (lenis && !reduce) lenis.scrollTo(zone, { onComplete: reveal });
      else {
        zone.scrollIntoView({ block: "start" });
        reveal();
      }
      return;
    }

    if (returnTo.current === null) return;
    const target = returnTo.current === "pill" ? pillRef.current?.querySelector("button") : returnTo.current;
    returnTo.current = null;
    if (target && target.isConnected && target !== document.body) target.focus({ preventScroll: true });
  }, [openBy, showPill, lenis, router]);

  const onClose = (reason?: OfferCloseReason) => {
    afterClose.current = reason;
    setOpenBy(null);
  };

  return (
    <>
      {showPill && (
        <div
          ref={pillRef}
          // bg-transparent: after a hero, ScrollFog's `.hero-stack ~ *` gives siblings a background.
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-40 -translate-x-1/2 bg-transparent md:bottom-8 md:left-8 md:translate-x-0"
        >
          {/* At the footer: faded out and inert (no clicks, not focusable), back on scrolling up. */}
          {/* Also while the home work flight's dark fills the screen (data-at-work, floats.ts):
              set here if it comes in mid-flight, then by the flight. */}
          <div
            ref={(el) => {
              el?.toggleAttribute(AT_WORK_ATTR, isAtWork());
            }}
            data-offer-float
            inert={atFooter === true}
            className={cn(
              "transition-[opacity,visibility] duration-500 ease-kinetic data-at-work:invisible data-at-work:opacity-0",
              atFooter && "invisible opacity-0",
            )}
          >
            <Button aria-haspopup="dialog" onClick={() => open("pill")} className="shadow-xl shadow-ink/30">
              {offer.pill}
              <ChevronUp aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>
      )}
      {openBy && <OfferDialog shownBy={openBy} onClose={onClose} />}
    </>
  );
}
