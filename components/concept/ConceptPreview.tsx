"use client";

import { ShoppingBag } from "lucide-react";
import { PreviewVideo } from "@/components/form/PreviewVideo";
import { Reveal, SwapText } from "@/components/motion";
import { videos } from "@/content/videos";
import { useDebouncedValue } from "@/lib/useDebouncedValue";
import { cn } from "@/lib/utils";

export type PreviewValues = {
  brand: string;
  instagram: string;
  /** What they sell, as written (a niche, or their own words for "Something else"). */
  sells: string;
  price: string;
};

export const EMPTY_PREVIEW: PreviewValues = { brand: "", instagram: "", sells: "", price: "" };

const isEmpty = (v: PreviewValues) => !v.brand && !v.instagram && !v.sells && !v.price;

/** Waits for a pause in typing, so the preview doesn't flicker on every key. */
const TYPING_PAUSE_MS = 250;

/**
 * A tiny storefront that fills in as someone fills in the concept form.
 * While the form is empty, a loop over the sketch shows what a concept is.
 * Decoration only (aria-hidden) apart from the video's pause button: the form
 * itself holds everything.
 */
export function ConceptPreview({ values }: { values: PreviewValues }) {
  const v = useDebouncedValue(values, TYPING_PAUSE_MS);
  const handle = v.instagram ? `@${v.instagram}` : "@yourbrand";
  const brand = v.brand || "Your brand";
  const empty = "text-ink/45";
  // Gone at the first keystroke; back once the sketch has settled to empty.
  const showVideo = isEmpty(values) && isEmpty(v);

  return (
    <Reveal variant="image" className="rounded-[2rem] bg-ink p-4 text-ivory md:p-6">
      <p aria-hidden="true" className="px-1 text-sm text-ivory/70">
        A store concept for{" "}
        <SwapText className={cn("font-semibold text-ivory", !v.instagram && "text-ivory/70")}>
          {handle}
        </SwapText>
      </p>

      <div className="relative mt-4">
        <div aria-hidden="true" className="overflow-hidden rounded-2xl bg-ivory text-ink">
          <div className="flex items-center justify-between gap-4 border-b border-ink/10 px-4 py-3">
            <SwapText className={cn("truncate font-display text-sm font-semibold", !v.brand && empty)}>
              {brand}
            </SwapText>
            <ShoppingBag className="size-4 shrink-0" />
          </div>

          <div className="flex flex-col items-start gap-3 px-4 pt-7 pb-6">
            <SwapText
              className={cn(
                "text-xs font-semibold tracking-[0.2em] uppercase",
                v.sells ? "text-ink/70" : empty,
              )}
            >
              {v.sells || "What you sell"}
            </SwapText>
            <SwapText
              className={cn(
                "max-w-full font-display text-3xl leading-[1.05] font-semibold tracking-[-0.03em] break-words",
                !v.brand && empty,
              )}
            >
              {brand}
            </SwapText>
            {v.price && (
              <SwapText className="rounded-full border border-ink/20 px-3 py-1 text-xs font-semibold">
                {v.price}
              </SwapText>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 px-4 pb-5">
            {[0, 1, 2].map((tile) => (
              <div key={tile}>
                <div className="aspect-[4/5] rounded-xl bg-ink/[0.06]" />
                <div className="mt-2 h-2 w-3/4 rounded-full bg-ink/10" />
                <div className="mt-1.5 h-2 w-1/3 rounded-full bg-ink/10" />
              </div>
            ))}
          </div>
        </div>
        <PreviewVideo video={videos.conceptPreview} show={showVideo} />
      </div>

      <p aria-hidden="true" className="mt-4 px-1 text-sm text-ivory/70">
        A sketch that fills in as you type. Your real concept is designed around your products and
        your Instagram.
      </p>
    </Reveal>
  );
}
