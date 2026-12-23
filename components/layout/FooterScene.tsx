"use client";

import { useEffect, useRef } from "react";
import { WHATSAPP_FLOAT } from "@/components/layout/WhatsAppButton";
import { FOOTER_PRESET } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { cn } from "@/lib/utils";

/** The footer element; Offer watches it too (its pill steps aside here). */
export const FOOTER_SCENE = "[data-footer-scene]";

/**
 * The footer element and its motion (the scene itself is in Footer.tsx).
 *
 * - Rise: as the sky comes into view the moon rises into place, tied to the
 *   scroll (smoothed), done when the sky's bottom edge reaches the bottom of
 *   the screen. Transform only, only on the moons on show (the reflection is
 *   hidden below lg). Phones rise less. The call to action is invisible
 *   while the moon rises; as it settles, the logo, each headline line and
 *   each button come into view one after another, still with the scroll
 *   (opacity, not visibility, so they stay reachable by keyboard;
 *   :focus-within shows them all).
 *   None of this under reduced motion or without JS: all in place.
 * - On screen: data-on-screen runs the ring's CSS drift (paused otherwise),
 *   and data-at-footer hides the floating WhatsApp button, which would
 *   cover the buttons and links here.
 */
export function FooterScene({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const footer = ref.current;
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => {
      const on = entry.isIntersecting;
      footer.toggleAttribute("data-on-screen", on);
      document.querySelector(WHATSAPP_FLOAT)?.toggleAttribute("data-at-footer", on);
    });
    observer.observe(footer);
    return () => {
      observer.disconnect();
      document.querySelector(WHATSAPP_FLOAT)?.removeAttribute("data-at-footer");
    };
  }, []);

  useGSAP(
    () => {
      const footer = ref.current;
      if (!footer || prefersReducedMotion()) return;
      const sky = footer.querySelector("[data-footer-sky]");
      if (!sky) return;

      const mm = gsap.matchMedia();
      mm.add({ desktop: FOOTER_PRESET.desktopQuery, phone: FOOTER_PRESET.phoneQuery }, (context) => {
        const shift = context.conditions?.desktop ? FOOTER_PRESET.rise.desktop : FOOTER_PRESET.rise.phone;
        const moons = gsap.utils
          .toArray<HTMLElement>("[data-eclipse-rise]", footer)
          .filter((el) => el.getClientRects().length > 0);
        const cta = footer.querySelector("[data-footer-cta]");
        const { rise, text } = FOOTER_PRESET;
        const tl = gsap.timeline({
          scrollTrigger: { trigger: sky, start: "top bottom", end: "bottom bottom", scrub: FOOTER_PRESET.scrub },
        });
        if (moons.length > 0) {
          tl.fromTo(moons, { yPercent: shift * 100 }, { yPercent: 0, ease: rise.ease, duration: 1 }, 0);
        }
        // Then, one after another as you scroll: the logo, each headline
        // line (rising through its mask), each button.
        const items = cta
          ? gsap.utils.toArray<HTMLElement>("[data-cta-item], [data-cta-line], [data-cta-buttons] > *", cta)
          : [];
        items.forEach((el, i) => {
          const line = el.hasAttribute("data-cta-line");
          tl.fromTo(
            el,
            line ? { yPercent: 105 } : { opacity: 0, y: text.y },
            { ...(line ? { yPercent: 0 } : { opacity: 1, y: 0 }), ease: text.ease, duration: text.duration },
            text.at + i * text.step,
          );
        });
        // Keep the timeline 0 → 1 even if one part is missing.
        tl.set({}, {}, 1);
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <footer ref={ref} data-footer-scene className={cn("footer-scene", className)}>
      {children}
    </footer>
  );
}
