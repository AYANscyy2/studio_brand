import Image from "next/image";
import { cn } from "@/lib/utils";

type LogoProps = {
  /** horizontal: "STUDIO" beside "d2a". stacked: "STUDIO" under "d2a". */
  variant?: "horizontal" | "stacked";
  /** ink on ivory backgrounds, ivory on ink sections. */
  tone?: "ink" | "ivory";
  /** Preload the file: only for a logo that shows on first paint (navbar). */
  preload?: boolean;
  /** A second copy stacked on the real one (the navbar's cross-fade): not announced. */
  decorative?: boolean;
  className?: string;
};

/**
 * The files come from Ayan's logo kit (assets/d2a-logo-kit/wordmark/*-transparent-*.png),
 * trimmed to the artwork and saved as lossless WebP at 2× the largest size used.
 * Sizes are the files' pixel sizes.
 */
const art = {
  horizontal: { width: 791, height: 300 },
  stacked: { width: 654, height: 480 },
} as const;

/**
 * d2a Studio wordmark, the artwork from the logo kit. Size it with font-size
 * (text-*): the horizontal mark is 1.5em tall, the stacked one 2.4em. Keep it
 * at least 96px wide. The padding is the clear space. Never place the symbol
 * next to it.
 */
export function Logo({
  variant = "horizontal",
  tone = "ink",
  preload = false,
  decorative = false,
  className,
}: LogoProps) {
  const { width, height } = art[variant];

  return (
    <span
      aria-hidden={decorative || undefined}
      className={cn("inline-flex p-[0.55em] leading-none select-none", className)}
    >
      <Image
        src={`/brand/d2a-wordmark-${variant}-${tone}.webp`}
        alt={decorative ? "" : "d2a Studio"}
        width={width}
        height={height}
        preload={preload}
        loading={preload ? "eager" : undefined}
        draggable={false}
        className={cn("w-auto max-w-none min-w-[96px]", variant === "stacked" ? "h-[2.4em]" : "h-[1.5em]")}
      />
    </span>
  );
}
