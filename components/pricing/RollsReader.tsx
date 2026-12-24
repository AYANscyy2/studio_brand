"use client";

import { useRef, type ComponentPropsWithoutRef } from "react";
import { PRICING_PRESET, useScrollReader } from "@/components/motion";
import { pricingEngine, ROLL } from "./engine";

const engine = pricingEngine(PRICING_PRESET);

/**
 * The rolls' box: one scroll reader cuts each cloth to length as you
 * scroll (engine.ts rolls()). The head script has drawn the first frame;
 * ROLL.live tells it to stop.
 */
export function RollsReader(props: ComponentPropsWithoutRef<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollReader(ref, engine.rolls, { query: PRICING_PRESET.query, liveAttr: ROLL.live });
  return <div ref={ref} {...{ [ROLL.section]: "" }} {...props} />;
}
