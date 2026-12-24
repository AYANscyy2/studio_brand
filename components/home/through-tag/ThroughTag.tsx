"use client";

import { useLenis } from "lenis/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { THROUGH_TAG_PRESET } from "@/components/motion/presets";
import type { Flight } from "./flight";

/** The links that fly through a price tag ("Compare packages" on home). */
export const THROUGH_TAG_LINK = "a[data-through-tag]";

type FlightCode = typeof import("./flight");

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Starts the flight through a price tag (./flight.ts) when a
 * `data-through-tag` link is clicked. The link stays a normal link: with
 * Ctrl, Cmd, Shift or the middle button it opens a new tab, and under
 * reduced motion, before the code has loaded, or with JavaScript off it
 * simply goes to its page. The code loads (and the page is fetched ahead)
 * when such a link comes near the screen. Mounted once, in the root layout.
 */
export function ThroughTag() {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  const code = useRef<FlightCode | null>(null);
  const flight = useRef<Flight | null>(null);

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  // Near the screen: load the flight's code and fetch the page ahead.
  useEffect(() => {
    if (still()) return;
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(THROUGH_TAG_LINK));
    if (links.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        links.forEach((link) => router.prefetch(link.pathname));
        import("./flight").then((loaded) => {
          code.current = loaded;
        });
      },
      { rootMargin: `${THROUGH_TAG_PRESET.loadAhead * 100}% 0px` },
    );
    links.forEach((link) => observer.observe(link));
    return () => observer.disconnect();
  }, [pathname, router]);

  // Ahead of Next's own handler (window, capture): a flight that starts takes the click.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest(THROUGH_TAG_LINK) : null;
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== "_self")) return;
      if (flight.current) {
        event.preventDefault();
        return;
      }
      if (!code.current || still()) return;
      const started = code.current.fly({
        link,
        router,
        lenis: lenisRef.current,
        onEnd: () => {
          flight.current = null;
        },
      });
      if (!started) return;
      flight.current = started;
      event.preventDefault();
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [router]);

  // The new page is in the DOM (or, after Back, home again).
  useLayoutEffect(() => {
    flight.current?.routed(pathname);
  }, [pathname]);

  useEffect(() => () => flight.current?.cancel(), []);

  return null;
}
