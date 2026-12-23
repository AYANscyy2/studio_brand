"use client";

import { useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { Button } from "@/components/Button";
import { nav } from "@/content/site";
import { isActivePath } from "@/lib/utils";

/** Pages that hold a concept form: the button scrolls up to it instead of leaving. */
const FORM_ON_PAGE: Record<string, string> = {
  "/concept": "concept-request",
  "/creators": "creator-concept",
};

/**
 * The footer's "Get a free concept". On /concept and /creators it scrolls up
 * to that page's own form (Lenis when it's on) and moves the focus there; a
 * plain #hash link, so it works without JS too. Everywhere else it opens
 * /concept.
 */
export function FooterConceptLink({ className }: { className?: string }) {
  const pathname = usePathname();
  const lenis = useLenis();
  const page = Object.keys(FORM_ON_PAGE).find((href) => isActivePath(pathname, href));
  const formId = page ? FORM_ON_PAGE[page] : undefined;

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!formId) return;
    const section = document.getElementById(formId);
    if (!section) return;
    event.preventDefault();
    const focus = () => {
      if (!section.hasAttribute("tabindex")) {
        section.setAttribute("tabindex", "-1");
        section.classList.add("outline-none");
      }
      section.focus({ preventScroll: true });
    };
    if (lenis) {
      // Lenis reads the page's scroll-padding-top, so it clears the navbar.
      lenis.scrollTo(section, { onComplete: focus });
    } else {
      section.scrollIntoView();
      focus();
    }
  };

  return (
    <Button href={formId ? `#${formId}` : nav.cta.href} tone="ivory" onClick={onClick} className={className}>
      {nav.cta.label}
    </Button>
  );
}
