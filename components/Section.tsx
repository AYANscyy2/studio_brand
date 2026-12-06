import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

type SectionProps = {
  as?: "section" | "div" | "header" | "article" | "aside";
  /** ivory: the default page. ink: hero, final CTA and other dark bands. */
  tone?: "ivory" | "ink";
  spacing?: "default" | "tight" | "none";
} & ComponentPropsWithoutRef<"section">;

const tones = {
  ivory: "bg-ivory text-ink",
  ink: "bg-ink text-ivory",
} as const;

const spacings = {
  default: "py-16 md:py-24",
  tight: "py-12 md:py-16",
  none: "",
} as const;

/** A full-width band of the page. Put a <Container> inside it. */
export function Section({
  as: Tag = "section",
  tone = "ivory",
  spacing = "default",
  className,
  ...rest
}: SectionProps) {
  return <Tag className={cn(tones[tone], spacings[spacing], className)} {...rest} />;
}
