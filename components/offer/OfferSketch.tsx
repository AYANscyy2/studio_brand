import { ShoppingBag } from "lucide-react";
import { offer } from "@/content/site";
import { cn } from "@/lib/utils";

/** "bombay.creamery" → "Bombay Creamery" */
export function brandFromHandle(handle: string): string {
  return handle
    .replace(/[._]+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** "bombay.creamery" → "bombaycreamery.in" */
export function domainFromHandle(handle: string): string {
  return `${handle.replace(/[^A-Za-z0-9]/g, "").toLowerCase() || "yourbrand"}.in`;
}

const tile = "rounded-[10px] bg-ink/[0.07]";

/**
 * The live store sketch in the offer popup: their handle as a brand name, an
 * address bar with "{handle}.in", three product tiles and a wine "Shop the
 * drop" pill. `mini`: the phone sheet's short strip. Decoration only.
 */
export function OfferSketch({ handle, mini = false }: { handle: string; mini?: boolean }) {
  const { popup } = offer;
  const brand = brandFromHandle(handle) || popup.sketchBrand;
  const domain = domainFromHandle(handle);

  if (mini) {
    return (
      <div aria-hidden="true" className="flex size-full p-2.5">
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[10px] bg-ivory text-ink">
          <div className="truncate bg-ink/[0.08] px-2 py-1 text-center text-[11px] leading-[14px] font-semibold">
            {domain}
          </div>
          <div className="flex items-end justify-between gap-2 px-2.5 pt-2.5 pb-2">
            <span className="min-w-0 font-display text-[19px] leading-[1.05] font-semibold tracking-[-0.02em] [overflow-wrap:anywhere]">
              {brand}
            </span>
            <span className="flex h-5 shrink-0 items-center rounded-full bg-wine px-2.5 text-[9px] font-semibold text-ivory">
              {popup.sketchButtonShort}
            </span>
          </div>
          <div className="mt-auto grid grid-cols-3 gap-1.5 px-2.5 pb-2.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className={cn(tile, "aspect-[3/2] rounded-md")} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="flex size-full items-center">
      <div className="w-full overflow-hidden rounded-[18px] bg-ivory text-ink">
        <div className="flex items-center gap-2.5 bg-ink/[0.08] px-3.5 py-2.5">
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2 rounded-full bg-ink/20" />
            ))}
          </div>
          <div className="flex h-6 min-w-0 flex-1 items-center justify-center truncate rounded-full bg-ivory px-3 text-xs font-semibold">
            {domain}
          </div>
        </div>
        <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
          <span className="min-w-0 truncate font-display text-sm font-semibold">{brand}</span>
          <ShoppingBag className="size-4 shrink-0" />
        </div>
        <div className="px-4 pt-5 pb-3.5">
          <div className="text-[10px] font-bold tracking-[0.2em] text-ink/70 uppercase">{popup.sketchEyebrow}</div>
          <div className="mt-2 font-display text-3xl leading-[1.02] font-semibold tracking-[-0.03em] [overflow-wrap:anywhere]">
            {brand}
          </div>
          <div className="mt-3 inline-flex h-7 items-center rounded-full bg-wine px-3.5 text-[11px] font-semibold text-ivory">
            {popup.sketchButton}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 px-4 pb-4">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <div className={cn(tile, "aspect-[4/5]")} />
              <div className="mt-1.5 h-1.5 w-3/4 rounded-full bg-ink/[0.12]" />
              <div className="mt-1 h-1.5 w-2/5 rounded-full bg-wine/45" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
