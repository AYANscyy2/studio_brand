"use client";

import { createContext, useContext } from "react";
import type { ElementVariant } from "./presets";

/**
 * true inside a <RevealSequence>: children then only mark themselves with
 * data attributes and the sequence animates them on one timeline.
 */
export const SequenceContext = createContext(false);

export function useInSequence(): boolean {
  return useContext(SequenceContext);
}

/** Data attributes a child leaves for its <RevealSequence>. */
export type SequenceStep =
  | {
      kind: "text";
      split: "words" | "lines";
      position?: string | number;
      duration?: number;
      stagger?: number;
      ease?: string;
      from?: gsap.TweenVars;
    }
  | {
      kind: "element";
      variant: ElementVariant;
      position?: string | number;
      duration?: number;
      ease?: string;
      from?: gsap.TweenVars;
      fromMobile?: gsap.TweenVars;
    };

export const STEP_ATTR = "data-reveal-step";

export function stepAttr(step: SequenceStep): Record<string, string> {
  return { [STEP_ATTR]: JSON.stringify(step) };
}
