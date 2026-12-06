import { cn } from "@/lib/utils";

type LogoProps = {
  /** horizontal: "d2a STUDIO" on one line. stacked: "STUDIO" under "d2a". */
  variant?: "horizontal" | "stacked";
  /** ink on ivory backgrounds, ivory on ink sections. */
  tone?: "ink" | "ivory";
  className?: string;
};

/**
 * d2a Studio wordmark. "d2a" in Fraunces regular, the "2" in Fraunces italic
 * light and coloured wine, "STUDIO" in Manrope 600 with wide tracking.
 * Size it with font-size (text-*). Minimum 96px wide. The padding is the
 * clear space (≈ the height of the "a"). Never place the symbol next to it.
 */
export function Logo({ variant = "horizontal", tone = "ink", className }: LogoProps) {
  const stacked = variant === "stacked";

  return (
    <span
      role="img"
      aria-label="d2a Studio"
      className={cn(
        "inline-flex min-w-[96px] p-[0.55em] leading-none select-none",
        stacked ? "flex-col items-start gap-[0.3em]" : "items-baseline gap-[0.45em]",
        tone === "ink" ? "text-ink" : "text-ivory",
        className,
      )}
    >
      <span aria-hidden="true" className="font-serif font-normal text-[1em] tracking-[-0.01em]">
        d<span className="italic font-light text-wine">2</span>a
      </span>
      <span
        aria-hidden="true"
        className="font-body font-semibold uppercase text-[0.32em] tracking-[0.35em]"
      >
        Studio
      </span>
    </span>
  );
}
