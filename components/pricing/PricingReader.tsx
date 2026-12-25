"use client";

import { useRef, type ComponentPropsWithoutRef } from "react";
import { PRICING_PRESET, useScrollReader } from "@/components/motion";
import { PARTS, pricingEngine, type PartName } from "./engine";

const engine = pricingEngine(PRICING_PRESET);

/**
 * The box of one part of /pricing that moves with the scroll (engine.ts):
 * the rolls, cut to length, the pads, torn off, or the quote's paper. One
 * scroll reader each; `measureOn`: see useScrollReader.
 * On a full load the head script has drawn the first frame; the part's
 * `live` attribute tells it to stop. suppressHydrationWarning: that script
 * may already have set attributes here (data-pads-on) when React hydrates.
 */
export function PricingReader({
  part,
  measureOn,
  ...props
}: { part: PartName; measureOn?: string } & ComponentPropsWithoutRef<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  const { section, live } = PARTS[part];
  useScrollReader(ref, engine[part], { query: PRICING_PRESET.query, liveAttr: live, measureOn });
  return <div ref={ref} {...{ [section]: "" }} suppressHydrationWarning {...props} />;
}
