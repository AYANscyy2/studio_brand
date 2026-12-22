"use client";

import { useLenis } from "lenis/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type RefObject } from "react";
import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Logo } from "@/components/Logo";
import { MENU_PRESET } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, SplitText, useGSAP } from "@/components/motion/gsap";
import { contact, nav, socials } from "@/content/site";
import { cn, isActivePath } from "@/lib/utils";
import { MenuIcon } from "./MenuIcon";

type MobileMenuProps = {
  id: string;
  conceptHref: string;
  isOpen: boolean;
  /** px from the top of the screen to the navbar, so the top row opens right over it. */
  topOffset?: number;
  onClose: () => void;
  /** The hamburger, which gets focus back when the menu closes. */
  returnFocusRef: RefObject<HTMLButtonElement | null>;
};

const FOCUSABLE = "a[href], button:not([disabled])";
/** Tailwind's lg: the menu only exists below it. */
const DESKTOP_QUERY = "(min-width: 64rem)";

/**
 * Full-screen menu below lg. Ink panel drops in, the link letters rise, then
 * the CTA and contact row. Modal: focus is trapped, Escape closes, focus goes
 * back to the hamburger.
 */
export function MobileMenu({ id, conceptHref, isOpen, topOffset = 0, onClose, returnFocusRef }: MobileMenuProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const splits = useRef<SplitText[]>([]);
  const lenis = useLenis();
  const pathname = usePathname();

  // Animation. Only runs on a real open/close, never on mount.
  useGSAP(
    () => {
      const root = rootRef.current;
      const panel = panelRef.current;
      if (!root || !panel || isOpen === wasOpen.current) return;
      wasOpen.current = isOpen;

      timeline.current?.kill();
      const reduced = prefersReducedMotion();
      const rest = gsap.utils.toArray<HTMLElement>("[data-menu-rest]", root);
      const revertSplits = () => {
        splits.current.forEach((s) => s.revert());
        splits.current = [];
      };
      const { open, close } = MENU_PRESET;

      if (isOpen) {
        revertSplits();
        gsap.set(root, { visibility: "visible" });
        closeRef.current?.focus({ preventScroll: true });

        if (reduced) {
          gsap.set(panel, { yPercent: 0 });
          gsap.set(rest, { opacity: 1, y: 0 });
          return;
        }

        splits.current = gsap.utils
          .toArray<HTMLElement>("[data-menu-link]", root)
          .map((el) => new SplitText(el, { type: "chars" }));
        const chars = splits.current.flatMap((s) => s.chars);

        timeline.current = gsap
          .timeline()
          .fromTo(panel, { yPercent: -100 }, { yPercent: 0, ...open.panel })
          .fromTo(
            chars,
            open.chars.from,
            { yPercent: 0, opacity: 1, duration: open.chars.duration, stagger: open.chars.stagger, ease: open.chars.ease },
            open.chars.position,
          )
          .fromTo(
            rest,
            open.rest.from,
            { opacity: 1, y: 0, duration: open.rest.duration, stagger: open.rest.stagger, ease: open.rest.ease },
            open.rest.position,
          );
        return;
      }

      // Closing. inert has already blurred anything inside, so focus is on <body>.
      const active = document.activeElement;
      if (!active || active === document.body || root.contains(active)) {
        returnFocusRef.current?.focus({ preventScroll: true });
      }

      const finish = () => {
        revertSplits();
        gsap.set(root, { visibility: "hidden" });
      };
      if (reduced) {
        finish();
        return;
      }

      const chars = splits.current.flatMap((s) => s.chars);
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(rest, { opacity: 0, ...close.rest });
      if (chars.length > 0) {
        tl.to(
          chars,
          { ...close.chars.to, duration: close.chars.duration, stagger: { each: close.chars.stagger, from: "end" }, ease: close.chars.ease },
          close.chars.position,
        );
      }
      tl.to(panel, { yPercent: -100, duration: close.panel.duration, ease: close.panel.ease }, close.panel.position);
      timeline.current = tl;
    },
    { dependencies: [isOpen], scope: rootRef },
  );

  // While open: no page scroll, Escape closes, Tab stays inside, and the menu
  // closes if the window grows to desktop width.
  useEffect(() => {
    const root = rootRef.current;
    if (!isOpen || !root) return;

    lenis?.stop();
    document.documentElement.classList.add("menu-open");

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !root.contains(active);
      if (e.shiftKey && (active === first || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    };

    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onResize = () => {
      if (desktop.matches) onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onResize);
      document.documentElement.classList.remove("menu-open");
      lenis?.start();
    };
  }, [isOpen, onClose, lenis]);

  const contactLinks = [
    { label: "Email", value: contact.email, href: `mailto:${contact.email}`, external: false },
    { label: "WhatsApp", value: contact.whatsapp.display, href: contact.whatsapp.urlWithMessage, external: true },
    { label: "Instagram", value: socials.instagram.handle, href: socials.instagram.url, external: true },
  ];

  return (
    <div
      ref={rootRef}
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      inert={!isOpen}
      className="invisible fixed inset-0 z-60 lg:hidden"
    >
      <div
        ref={panelRef}
        data-lenis-prevent
        className="flex h-full flex-col overflow-y-auto overscroll-contain bg-ink text-ivory"
      >
        {/* Lines up with the navbar's row, so the logo and icon don't move. */}
        <Container
          className="flex h-nav shrink-0 items-center justify-between gap-6"
          style={topOffset ? { marginTop: topOffset } : undefined}
        >
          <Link
            href="/"
            onClick={onClose}
            aria-label="d2a Studio, home"
            className="rounded-sm focus-visible:outline-2 focus-visible:outline-ivory"
          >
            <Logo tone="ivory" className="-ml-[0.55em] text-[1.6rem]" />
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="-mr-3 grid size-12 place-items-center rounded-full text-ivory focus-visible:outline-2 focus-visible:outline-ivory"
          >
            <MenuIcon open={isOpen} />
          </button>
        </Container>

        <Container className="flex flex-1 flex-col justify-center gap-10 py-10">
          <ul className="flex flex-col">
            {nav.links.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block overflow-hidden py-1 font-display text-[clamp(2.75rem,13vw,4.5rem)] leading-[1.1] font-semibold tracking-tight",
                      "transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-ivory",
                      active ? "text-wine-light" : "text-ivory hover:text-wine-light",
                    )}
                  >
                    <span data-menu-link className="inline-block">
                      {link.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div data-menu-rest>
            <Button href={conceptHref} tone="ivory" onClick={onClose}>
              {nav.cta.label}
            </Button>
          </div>
        </Container>

        <Container data-menu-rest className="shrink-0 pb-[max(2rem,env(safe-area-inset-bottom))]">
          <ul className="flex flex-col gap-3 border-t border-ivory/15 pt-6 text-sm">
            {contactLinks.map((item) => (
              <li key={item.label} className="flex items-baseline justify-between gap-4">
                <span className="text-ivory/60">{item.label}</span>
                <a
                  href={item.href}
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="font-semibold text-ivory transition-colors duration-300 hover:text-wine-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
                >
                  {item.value}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </div>
  );
}
