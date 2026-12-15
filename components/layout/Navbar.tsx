"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Logo } from "@/components/Logo";
import { NAV_PRESET, onLoaderDone } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { nav } from "@/content/site";
import { cn, isActivePath } from "@/lib/utils";
import { MenuIcon } from "./MenuIcon";
import { MobileMenu } from "./MobileMenu";

const MENU_ID = "mobile-menu";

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

  useGSAP(
    (_, contextSafe) => {
      const el = navRef.current;
      if (!el || !contextSafe) return;
      const reduced = prefersReducedMotion();

      // Hide-on-scroll starts once the drop-in is done.
      let entered = reduced;
      let hidden = false;
      let lastY = window.scrollY;

      const show = contextSafe(() => {
        if (!hidden) return;
        hidden = false;
        gsap.to(el, { yPercent: 0, ...NAV_PRESET.show, overwrite: "auto" });
      });
      const hide = contextSafe(() => {
        if (hidden) return;
        hidden = true;
        gsap.to(el, { yPercent: -100, ...NAV_PRESET.hide, overwrite: "auto" });
      });

      const onScroll = () => {
        const y = window.scrollY;
        el.toggleAttribute("data-scrolled", y > 8);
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

      // Drops in as the first-visit loader opens; at once on every later page.
      let stopWaiting = () => {};
      if (!reduced) {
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

  return (
    <>
      <header
        ref={navRef}
        className="sticky top-0 z-50 border-b border-transparent bg-ivory transition-[border-color] duration-500 data-scrolled:border-ink/10"
      >
        <Container as="nav" aria-label="Main" className="flex h-nav items-center justify-between gap-6">
          <Link href="/" aria-label="d2a Studio, home" className="rounded-sm focus-visible:outline-2 focus-visible:outline-ink">
            {/* Pull the logo's clear space into the gutter so the glyphs line up with the page edge. */}
            <Logo preload className="-ml-[0.55em] text-[1.6rem]" />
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
                      "relative py-2 text-sm font-semibold transition-colors duration-500 ease-kinetic",
                      "after:absolute after:bottom-0 after:left-1/2 after:h-px after:w-0 after:bg-current after:transition-all after:duration-500 after:ease-kinetic",
                      "hover:after:left-0 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink",
                      active ? "text-wine after:left-0 after:w-full" : "text-ink/75 hover:text-ink",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <Button href={conceptHref} size="sm" className="hidden lg:inline-flex">
              {nav.cta.label}
            </Button>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpenOn(isMenuOpen ? null : pathname)}
              aria-expanded={isMenuOpen}
              aria-controls={MENU_ID}
              aria-label="Open menu"
              className="-mr-3 grid size-12 place-items-center rounded-full text-ink focus-visible:outline-2 focus-visible:outline-ink lg:hidden"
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
        onClose={closeMenu}
        returnFocusRef={menuButtonRef}
      />
    </>
  );
}
