import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

type ContainerProps = {
  as?: "div" | "nav" | "header" | "footer";
} & ComponentPropsWithoutRef<"div">;

/**
 * Page width and side padding. Note: the theme sets --spacing-20 to 7rem,
 * so lg:px-20 is 112px.
 */
export function Container({ as: Tag = "div", className, ...rest }: ContainerProps) {
  return (
    <Tag
      className={cn("mx-auto w-full max-w-[1600px] px-6 md:px-10 lg:px-20", className)}
      {...rest}
    />
  );
}
