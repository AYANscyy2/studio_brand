"use client";

import { useEffect } from "react";
import { AT_PRICING_ATTR, FLOATS_ASIDE } from "@/components/layout/floats";
import { WHATSAPP_FLOAT } from "@/components/layout/WhatsAppButton";

/**
 * While the pads or the quote on /pricing are on screen (FLOATS_ASIDE), the
 * floating WhatsApp button (phones) steps aside: it would cover a sheet or
 * the quote's bar. The only owner of data-at-pricing. The offer pill does
 * the same on its own (Offer.tsx, HIDE_PILL).
 */
export function FloatsAside() {
  useEffect(() => {
    const parts = Array.from(document.querySelectorAll(FLOATS_ASIDE));
    if (parts.length === 0) return;
    const button = () => document.querySelector<HTMLElement>(WHATSAPP_FLOAT);
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      button()?.toggleAttribute(AT_PRICING_ATTR, visible.size > 0);
    });
    parts.forEach((part) => observer.observe(part));
    return () => {
      observer.disconnect();
      button()?.removeAttribute(AT_PRICING_ATTR);
    };
  }, []);
  return null;
}
