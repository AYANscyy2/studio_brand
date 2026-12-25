"use client";

import { useRef, type MouseEvent } from "react";
import { Plus } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "./gsap";
import { prefersReducedMotion } from "./env";
import { ACCORDION_PRESET } from "./presets";
import { Stagger } from "./Stagger";
import { cn } from "@/lib/utils";

export type AccordionItem = { question: string; answer: string };

export type AccordionProps = {
  items: AccordionItem[];
  /** The item open to start with (its index); none by default. */
  defaultOpen?: number;
  className?: string;
};

const PANEL = "[data-accordion-panel]";

/**
 * Questions that open to show their answer (the old landing FAQ), one at a
 * time. Built on <details>, so it works without JS and under reduced motion
 * (native toggle, no animation). With JS, GSAP animates the height.
 * Items stagger in as the list scrolls into view.
 */
export function Accordion({ items, defaultOpen, className }: AccordionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: ref });

  /** Height changed: move every ScrollTrigger below to its new place. */
  const settle = (panel: HTMLElement) => {
    gsap.set(panel, { clearProps: "height,opacity,overflow" });
    ScrollTrigger.refresh();
  };

  const animate = contextSafe((details: HTMLDetailsElement, open: boolean) => {
    const panel = details.querySelector<HTMLElement>(PANEL);
    if (!panel) return;

    gsap.killTweensOf(panel);
    const vars = { ...ACCORDION_PRESET.panel, overflow: "hidden" };

    if (open) {
      const wasClosed = !details.open;
      details.removeAttribute("data-closing");
      details.open = true;
      if (wasClosed) gsap.set(panel, { height: 0, opacity: 0 });
      gsap.to(panel, { ...vars, height: "auto", opacity: 1, onComplete: () => settle(panel) });
    } else {
      // Stays [open] while it animates shut; data-closing turns the icon back now.
      details.setAttribute("data-closing", "");
      gsap.to(panel, {
        ...vars,
        height: 0,
        opacity: 0,
        onComplete: () => {
          details.open = false;
          details.removeAttribute("data-closing");
          settle(panel);
        },
      });
    }
  });

  const onSummaryClick = (event: MouseEvent<HTMLElement>) => {
    const details = event.currentTarget.parentElement as HTMLDetailsElement;
    const siblings = Array.from(
      ref.current?.querySelectorAll<HTMLDetailsElement>("details[open]") ?? [],
    ).filter((d) => d !== details);

    if (prefersReducedMotion()) {
      // Let the browser toggle this one; just close the others.
      siblings.forEach((d) => (d.open = false));
      return;
    }

    event.preventDefault();
    const opening = !details.open || details.hasAttribute("data-closing");
    if (opening) {
      siblings.filter((d) => !d.hasAttribute("data-closing")).forEach((d) => animate(d, false));
    }
    animate(details, opening);
  };

  return (
    <div ref={ref} className={className}>
      <Stagger className="border-b border-ink/10">
        {items.map((item, i) => (
          <details key={item.question} open={i === defaultOpen || undefined} className="group border-t border-ink/10">
            <summary
              onClick={onSummaryClick}
              className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-sm py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:py-8 [&::-webkit-details-marker]:hidden"
            >
              <span className="font-display text-lg leading-snug font-semibold transition-colors duration-300 group-hover:text-wine md:text-2xl">
                {item.question}
              </span>
              <Plus
                aria-hidden="true"
                strokeWidth={1.25}
                className={cn(
                  "size-6 shrink-0 text-ink/60 transition-[rotate,color] duration-300 ease-[cubic-bezier(0.68,-0.55,0.27,1.55)] group-hover:text-wine md:size-8",
                  "group-open:rotate-45 group-data-closing:rotate-0 motion-reduce:transition-none",
                )}
              />
            </summary>
            <div data-accordion-panel>
              <p className="max-w-[800px] pr-10 pb-6 text-base text-ink/75 md:pb-8 md:text-lg">
                {item.answer}
              </p>
            </div>
          </details>
        ))}
      </Stagger>
    </div>
  );
}
