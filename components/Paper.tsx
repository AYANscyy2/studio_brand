import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const tones = {
  /** The order slip on /contact: warm paper with a rose glow, over the night hero. */
  slip: {
    paper: "bg-paper",
    shadow:
      "[filter:drop-shadow(0_0_40px_color-mix(in_srgb,var(--color-flare-rose)_42%,transparent))] " +
      "lg:[filter:drop-shadow(0_0_56px_color-mix(in_srgb,var(--color-flare-rose)_42%,transparent))]",
  },
  /** The bill on /about: brighter paper with a soft shadow, on ivory-deep. */
  bill: {
    paper: "bg-flare",
    shadow:
      "[filter:drop-shadow(0_26px_34px_color-mix(in_srgb,var(--color-dusk)_20%,transparent))]",
  },
} as const;

type PaperProps = {
  tone: keyof typeof tones;
  /** Classes for the paper itself (padding, layout). `className` goes on the outer box (width). */
  paperClassName?: string;
  // ComponentProps: `ref` too (React 19 passes it like any prop, on to the outer box).
} & ComponentProps<"div">;

/**
 * A sheet of paper torn off along its bottom edge (the zigzag is the
 * `paper-edge` mask in globals.css). The mask would cut a box-shadow off, so
 * the shadow or glow sits on the outer box as a drop-shadow filter.
 */
export function Paper({ tone, className, paperClassName, children, ...rest }: PaperProps) {
  return (
    <div className={cn(tones[tone].shadow, className)} {...rest}>
      <div className={cn("paper-edge text-ink", tones[tone].paper, paperClassName)}>{children}</div>
    </div>
  );
}
