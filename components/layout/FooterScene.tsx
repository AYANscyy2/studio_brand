"use client";

import { useEffect, useRef } from "react";
import { WHATSAPP_FLOAT } from "@/components/layout/WhatsAppButton";
import { FOOTER_PRESET } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, SplitText, useGSAP } from "@/components/motion/gsap";
import { whenNear } from "@/components/motion/near";
import { cn } from "@/lib/utils";

/** The footer element; Offer watches it too (its pill steps aside here). */
export const FOOTER_SCENE = "[data-footer-scene]";

/**
 * The footer element and its motion (the scene itself is in Footer.tsx).
 *
 * - Rise: as the sky comes into view the moon rises into place, tied to the
 *   scroll (smoothed), done when the sky's bottom edge reaches the bottom of
 *   the screen. Transform only, only on the moons on show (the reflection is
 *   hidden below lg). Phones rise less.
 * - Call to action: invisible while the moon rises; as it settles each
 *   headline line and each button play in, one after another, once per
 *   visit to the page (opacity, not visibility, so they stay reachable by
 *   keyboard; :focus-within shows them all).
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
      mm.add({ desktop: FOOTER_PRESET.desktopQuery, phone: FOOTER_PRESET.phoneQuery }, (context, contextSafe) => {
        const shift = context.conditions?.desktop ? FOOTER_PRESET.rise.desktop : FOOTER_PRESET.rise.phone;
        const moons = gsap.utils
          .toArray<HTMLElement>("[data-eclipse-rise]", footer)
          .filter((el) => el.getClientRects().length > 0);
        const { rise, text } = FOOTER_PRESET;
        if (moons.length > 0) {
          gsap.fromTo(
            moons,
            { yPercent: shift * 100 },
            {
              yPercent: 0,
              ease: rise.ease,
              scrollTrigger: { trigger: sky, start: "top bottom", end: "bottom bottom", scrub: FOOTER_PRESET.scrub },
            },
          );
        }

        // The call to action, once the moon is nearly in place: played, one
        // piece after another (each headline line word by word, through the
        // line's mask), and only once (it stays when you scroll back). Built
        // only once the footer is near; already on screen (a refresh at the
        // bottom): left in place, no blink (near.ts).
        const cta = footer.querySelector("[data-footer-cta]");
        if (!cta || !contextSafe) return;
        // This breakpoint's context, so a resize across lg reverts it with the rise.
        const build = contextSafe(() => {
          const items = gsap.utils.toArray<HTMLElement>("[data-cta-item], [data-cta-line], [data-cta-buttons] > *", cta);
          const splits: SplitText[] = [];
          const tl = gsap.timeline({
            paused: true,
            scrollTrigger: { trigger: sky, start: text.start, once: true },
            // Played: the words go back to plain text.
            onComplete: () => splits.forEach((s) => s.revert()),
          });
          items.forEach((el, i) => {
            if (el.hasAttribute("data-cta-line")) {
              // A <span> line: "none" keeps the words readable in order (no aria-label on a span).
              const split = SplitText.create(el, { type: "words", aria: "none" });
              splits.push(split);
              const { from, ...tween } = text.line;
              tl.from(split.words, { ...from, ...tween }, i * text.stagger);
            } else {
              const { from, ...tween } = text.fade;
              tl.from(el, { ...from, ...tween }, i * text.stagger);
            }
          });
        });
        return whenNear(cta, build as () => void);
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
