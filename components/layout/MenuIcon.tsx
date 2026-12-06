import { cn } from "@/lib/utils";

const line =
  "h-[2px] w-full rounded-full bg-current transition-[translate,rotate,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

/** Three lines that fold into an X when `open`. Colour follows `currentColor`. */
export function MenuIcon({ open, className }: { open: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex h-4 w-6 flex-col justify-between overflow-hidden", className)}>
      <span className={cn(line, "origin-left", open && "translate-x-[3px] -translate-y-[1px] rotate-45")} />
      <span className={cn(line, open && "translate-x-full opacity-0")} />
      <span className={cn(line, "origin-left", open && "translate-x-[3px] translate-y-[1px] -rotate-45")} />
    </span>
  );
}
