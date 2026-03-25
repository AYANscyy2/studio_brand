"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, label, ...props }, ref) => {
    return (
      <div className="group relative w-full flex flex-col gap-2">
        {label && (
          <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant group-focus-within:text-primary transition-colors duration-500 ease-kinetic">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            "w-full bg-transparent border-b border-outline-variant py-4 outline-none transition-all duration-500 ease-kinetic",
            "focus:border-primary focus:ring-0",
            error ? "border-error bg-surface-container-highest/20" : "",
            className
          )}
          {...props}
        />
        {error && (
          <span className="text-[10px] font-bold uppercase tracking-widest text-error animate-in fade-in slide-in-from-top-1 duration-500">
            {error}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
