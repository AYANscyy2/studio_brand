"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "tertiary";
  children: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center transition-all duration-500 ease-kinetic focus:outline-none";

    const variants = {
      primary: "rounded-full px-8 py-4 bg-on-surface text-on-primary font-bold hover:scale-[1.02] active:scale-[0.98]",
      secondary: "rounded-full px-8 py-4 ghost-border text-on-background hover:bg-surface-container-low",
      tertiary: "relative p-0 text-on-background after:content-[''] after:absolute after:bottom-0 after:left-1/2 after:w-0 after:h-[1px] after:bg-primary after:transition-all after:duration-500 after:ease-kinetic hover:after:left-0 hover:after:w-full",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };
