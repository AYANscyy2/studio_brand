"use client";

import { useRef, type ComponentPropsWithoutRef } from "react";
import { PRICING_PRESET, useScrollReader } from "@/components/motion";
import { PARTS, pricingEngine, type PartName } from "./engine";

const engine = pricingEngine(PRICING_PRESET);

/**
 * The box of one part of /pricing that moves with the scroll (engine.ts):
 * the rolls, cut to length, or the pads, torn off. One scroll reader each.
 * On a full load the head script has drawn the first frame; the part's
 * `live` attribute tells it to stop. suppressHydrationWarning: that script
 * may already have set attributes here (data-pads-on) when React hydrates.
 */
export function PricingReader({ part, ...props }: { part: PartName } & ComponentPropsWithoutRef<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  const { section, live } = PARTS[part];
  useScrollReader(ref, engine[part], { query: PRICING_PRESET.query, liveAttr: live });
  return <div ref={ref} {...{ [section]: "" }} suppressHydrationWarning {...props} />;
}
