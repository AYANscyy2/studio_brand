import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

type StyleProps = {
  /**
   * primary: the one wine button. secondary: outline. nav: the navbar's,
   * wine over ivory and outline over an ink hero (colours from the navbar's
   * look variables in globals.css; tone doesn't apply).
   */
  variant?: "primary" | "secondary" | "nav";
  /** Colour of the text around it: ink on ivory pages, ivory on ink sections. */
  tone?: "ink" | "ivory";
  size?: "md" | "sm";
  className?: string;
  children: ReactNode;
};

type LinkButtonProps = StyleProps & { href: string } & Omit<
    ComponentPropsWithoutRef<typeof Link>,
    keyof StyleProps | "href"
  >;

type NativeButtonProps = StyleProps & { href?: undefined } & Omit<
    ComponentPropsWithoutRef<"button">,
    keyof StyleProps
  >;

export type ButtonProps = LinkButtonProps | NativeButtonProps;

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-body font-semibold leading-none whitespace-nowrap " +
  "transition-[background-color,border-color,color,scale] duration-500 ease-kinetic " +
  "motion-safe:hover:scale-[1.02] active:scale-[0.98] " +
  "focus-visible:outline-2 focus-visible:outline-offset-4 " +
  "disabled:pointer-events-none disabled:opacity-50";

const sizes = {
  md: "h-12 px-6 text-[15px]",
  sm: "h-10 px-5 text-sm",
} as const;

const variants = {
  primary: {
    ink: "bg-wine text-ivory hover:bg-wine-dark focus-visible:outline-ink",
    ivory: "bg-wine text-ivory hover:bg-wine-dark focus-visible:outline-ivory",
  },
  secondary: {
    ink: "border border-ink/70 text-ink hover:border-ink hover:bg-ink hover:text-ivory focus-visible:outline-ink",
    ivory:
      "border border-ivory/60 text-ivory hover:border-ivory hover:bg-ivory hover:text-ink focus-visible:outline-ivory",
  },
} as const;

const navVariant =
  "border border-(--nav-btn-border) bg-(--nav-btn-bg) text-(--nav-btn-fg) " +
  "hover:border-(--nav-btn-border-hover) hover:bg-(--nav-btn-bg-hover) hover:text-(--nav-btn-fg-hover) " +
  "focus-visible:outline-(--nav-ring) duration-400";

/** Class string for anything that should look like a button. */
export function buttonClasses({
  variant = "primary",
  tone = "ink",
  size = "md",
  className,
}: Omit<StyleProps, "children">) {
  return cn(base, sizes[size], variant === "nav" ? navVariant : variants[variant][tone], className);
}

/**
 * The site's button. With `href` it renders a Next <Link>, otherwise a
 * <button type="button">. Primary is the one wine style; use it once per view.
 */
export function Button(props: ButtonProps) {
  if (props.href !== undefined) {
    const { variant, tone, size, className, children, ...rest } = props;
    return (
      <Link {...rest} className={buttonClasses({ variant, tone, size, className })}>
        {children}
      </Link>
    );
  }

  const { variant, tone, size, className, children, type = "button", ...rest } = props;
  return (
    <button {...rest} type={type} className={buttonClasses({ variant, tone, size, className })}>
      {children}
    </button>
  );
}
