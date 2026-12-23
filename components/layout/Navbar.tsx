"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Logo } from "@/components/Logo";
import { NAV_PRESET, onLoaderDone } from "@/components/motion";
import { loaderWaiting } from "@/components/motion/loader-events";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { nav } from "@/content/site";
import { cn, isActivePath } from "@/lib/utils";
import { MenuIcon } from "./MenuIcon";
import { MobileMenu } from "./MobileMenu";

const MENU_ID = "mobile-menu";

/** scrollY at or under which the navbar has its "top" look. */
const TOP_Y = 8;

export function Navbar() {
  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const conceptHref = isActivePath(pathname, "/creators") ? "#creator-concept" : nav.cta.href;

  // The menu belongs to the page it was opened on, so navigating closes it
  // without an effect.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const isMenuOpen = menuOpenOn === pathname;
  const closeMenu = useCallback(() => setMenuOpenOn(null), []);
  // Where the navbar sat when the menu opened (below the announcement strip
  // on most pages), so the menu's top row opens right over it.
  const [menuTop, setMenuTop] = useState(0);

  // Sets data-look; the hide-on-scroll code below calls it when the bar is back.
  const updateLook = useRef<() => void>(() => {});

  useGSAP(
    (_, contextSafe) => {
      const el = navRef.current;
      if (!el || !contextSafe) return;
      const reduced = prefersReducedMotion();

      // Hide-on-scroll starts once the drop-in is done.
      let entered = reduced;
      let hidden = false;
      let lastY = window.scrollY;

      // data-hidden: "going" while it slides up (the look holds still), then
      // "gone" (look changes land at once, see globals.css).
      const show = contextSafe(() => {
        if (!hidden) return;
        hidden = false;
        delete el.dataset.hidden;
        updateLook.current();
        gsap.to(el, { yPercent: 0, ...NAV_PRESET.show, overwrite: "auto" });
      });
      const hide = contextSafe(() => {
        if (hidden) return;
        hidden = true;
        el.dataset.hidden = "going";
        gsap.to(el, {
          yPercent: -100,
          ...NAV_PRESET.hide,
          overwrite: "auto",
          onComplete: () => {
            el.dataset.hidden = "gone";
            updateLook.current();
          },
        });
      });

      const onScroll = () => {
        const y = window.scrollY;
        if (entered && !reduced) {
          const delta = y - lastY;
          if (delta > NAV_PRESET.hideAfter && y > el.offsetHeight) hide();
          else if (delta < -NAV_PRESET.showAfter) show();
        }
        lastY = y;
      };

      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      // Keyboard users tabbing into a hidden nav get it back.
      el.addEventListener("focusin", show);

      // Drops in as the first-visit loader opens. Without the loader (a
      // refresh, a later page) it's simply there, as it was painted: hiding it
      // to drop it in again made every refresh blink.
      let stopWaiting = () => {};
      if (!loaderWaiting()) entered = true;
      else if (!reduced) {
        const { from, ...enter } = NAV_PRESET.enter;
        const tween = gsap.fromTo(el, from, {
          yPercent: 0,
          ...enter,
          paused: true,
          onComplete: () => {
            entered = true;
          },
        });
        stopWaiting = onLoaderDone(() => tween.play());
      }

      return () => {
        stopWaiting();
        window.removeEventListener("scroll", onScroll);
        el.removeEventListener("focusin", show);
      };
    },
    { scope: navRef },
  );

  // The look (globals.css, "Navbar looks"): "top" at the top of the page,
  // "hero" while still over the ink hero, "page" once the section after it has
  // reached the navbar. <ScrollFog> holds the hero still while that section
  // slides over it, so this reads the section's position, not the scroll.
  // Per page: the navbar stays mounted across routes.
  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const hero = document.querySelector<HTMLElement>("[data-ink-hero]");
    const next = hero?.nextElementSibling ?? null;
    let frame = 0;

    const update = () => {
      frame = 0;
      // Sliding away: keep the colours it leaves with.
      if (el.dataset.hidden === "going") return;
      let look: "top" | "hero" | "page" = "page";
      if (window.scrollY <= TOP_Y) look = "top";
      else if (hero && (!next || next.getBoundingClientRect().top > el.offsetHeight)) look = "hero";
      if (el.dataset.look !== look) el.dataset.look = look;
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    updateLook.current = update;
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      updateLook.current = () => {};
    };
  }, [pathname]);

  const toggleMenu = () => {
    if (isMenuOpen) {
      setMenuOpenOn(null);
      return;
    }
    setMenuTop(Math.max(0, Math.round(navRef.current?.getBoundingClientRect().top ?? 0)));
    setMenuOpenOn(pathname);
  };

  return (
    <>
      {/* Colours come from the look variables in globals.css ("Navbar looks"). */}
      <header
        ref={navRef}
        data-nav
        // The line is an inset shadow, not a border, so the header is exactly
        // --spacing-nav tall and the hero behind it starts at the very top.
        className="sticky top-0 z-50 bg-(--nav-bg) shadow-[inset_0_-1px_0_var(--nav-line)] transition-[background-color,box-shadow] duration-400"
      >
        <Container as="nav" aria-label="Main" className="flex h-nav items-center justify-between gap-6">
          <Link
            href="/"
            aria-label="d2a Studio, home"
            // Pull the logo's clear space into the gutter so the glyphs line up with the page edge.
            className="-ml-[0.55em] grid rounded-sm text-[1.6rem] focus-visible:outline-2 focus-visible:outline-(--nav-ring)"
          >
            {/* Both wordmarks, stacked; the look fades between them. */}
            <Logo
              tone="ivory"
              preload
              className="col-start-1 row-start-1 opacity-(--nav-logo-ivory) transition-opacity duration-400"
            />
            <Logo
              tone="ink"
              preload
              decorative
              className="col-start-1 row-start-1 opacity-(--nav-logo-ink) transition-opacity duration-400"
            />
          </Link>

          <ul className="hidden items-center gap-10 lg:flex">
            {nav.links.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative py-2 text-sm font-semibold transition-colors duration-400 ease-kinetic",
                      "after:absolute after:bottom-0 after:left-1/2 after:h-px after:w-0 after:bg-current after:transition-all after:duration-500 after:ease-kinetic",
                      "hover:after:left-0 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--nav-ring)",
                      active ? "text-(--nav-active) after:left-0 after:w-full" : "text-(--nav-link) hover:text-(--nav-fg)",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <Button href={conceptHref} variant="nav" size="sm" className="hidden lg:inline-flex">
              {nav.cta.label}
            </Button>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
              aria-controls={MENU_ID}
              aria-label="Open menu"
              className="-mr-3 grid size-12 place-items-center rounded-full text-(--nav-fg) transition-colors duration-400 focus-visible:outline-2 focus-visible:outline-(--nav-ring) lg:hidden"
            >
              <MenuIcon open={false} />
            </button>
          </div>
        </Container>
      </header>

      <MobileMenu
        id={MENU_ID}
        conceptHref={conceptHref}
        isOpen={isMenuOpen}
        topOffset={menuTop}
        onClose={closeMenu}
        returnFocusRef={menuButtonRef}
      />
    </>
  );
}
