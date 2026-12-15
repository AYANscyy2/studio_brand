"use client";

import { Lock } from "lucide-react";
import { PreviewVideo } from "@/components/form/PreviewVideo";
import { Reveal, SwapText } from "@/components/motion";
import { creatorCreditLabel } from "@/content/site";
import { videos } from "@/content/videos";
import { useDebouncedValue } from "@/lib/useDebouncedValue";
import { cn } from "@/lib/utils";

export type CreatorPreviewValues = {
  name: string;
  instagram: string;
  /** The domain they'd like, without https:// or www. */
  domain: string;
  /** Link-in-bio buttons for what they do ("Work with me", "Shop", …). */
  links: string[];
};

export const EMPTY_CREATOR_PREVIEW: CreatorPreviewValues = {
  name: "",
  instagram: "",
  domain: "",
  links: [],
};

const isEmpty = (v: CreatorPreviewValues) =>
  !v.name && !v.instagram && !v.domain && v.links.length === 0;

/** Waits for a pause in typing, so the preview doesn't flicker on every key. */
const TYPING_PAUSE_MS = 250;

/**
 * A phone-sized creator homepage that fills in as someone fills in the
 * creator form: their domain, name, handle, link buttons and a media kit.
 * Neutral placeholders only (no made-up numbers). While the form is empty, a
 * loop over the sketch shows what a creator site does. Decoration only
 * (aria-hidden) apart from the video's pause button: the form itself holds
 * everything.
 */
export function CreatorPreview({ values }: { values: CreatorPreviewValues }) {
  const v = useDebouncedValue(values, TYPING_PAUSE_MS);
  const handle = v.instagram ? `@${v.instagram}` : "@yourhandle";
  const empty = "text-ink/45";
  // Gone at the first keystroke; back once the sketch has settled to empty.
  const showVideo = isEmpty(values) && isEmpty(v);

  return (
    <Reveal variant="image" className="rounded-[2rem] bg-ink p-4 text-ivory md:p-6">
      <p aria-hidden="true" className="px-1 text-sm text-ivory/70">
        A site concept for{" "}
        <SwapText className={cn("font-semibold text-ivory", !v.instagram && "text-ivory/70")}>
          {handle}
        </SwapText>
      </p>

      {/* The phone, full box width under the video so a square cut fits. */}
      <div className="relative mt-4">
        <div aria-hidden="true" className="mx-auto max-w-[20rem] overflow-hidden rounded-[1.75rem] bg-ivory text-ink">
          <div className="flex items-center justify-center gap-1.5 border-b border-ink/10 px-4 py-3 text-xs">
            <Lock className="size-3 shrink-0 text-ink/60" />
            <SwapText className={cn("truncate font-semibold", !v.domain && empty)}>
              {v.domain || "yourname.in"}
            </SwapText>
          </div>

          <div className="flex flex-col items-center gap-2 px-5 pt-7 text-center">
            <div className="size-16 rounded-full bg-ink/10" />
            <SwapText
              className={cn(
                "mt-2 max-w-full font-display text-2xl leading-[1.1] font-semibold tracking-[-0.03em] break-words",
                !v.name && empty,
              )}
            >
              {v.name || "Your name"}
            </SwapText>
            <SwapText className={cn("text-sm", v.instagram ? "text-ink/70" : empty)}>{handle}</SwapText>
          </div>

          <ul className="flex flex-col gap-2 px-5 pt-6">
            {v.links.length > 0
              ? v.links.map((link) => (
                  <li key={link}>
                    <SwapText className="block rounded-full border border-ink/20 py-2.5 text-center text-sm font-semibold">
                      {link}
                    </SwapText>
                  </li>
                ))
              : [0, 1, 2].map((bar) => (
                  <li key={bar} className="h-10 rounded-full border border-ink/10 bg-ink/[0.04]" />
                ))}
          </ul>

          <div className="mx-5 mt-6 rounded-2xl bg-ink/[0.05] p-4">
            <p className="text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase">Media kit</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[0, 1, 2].map((tile) => (
                <div key={tile} className="rounded-xl bg-ivory p-2.5">
                  <div className="h-3 w-2/3 rounded-full bg-ink/15" />
                  <div className="mt-2 h-2 w-full rounded-full bg-ink/10" />
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              {[0, 1, 2, 3].map((logo) => (
                <div key={logo} className="h-6 flex-1 rounded-md bg-ink/10" />
              ))}
            </div>
          </div>

          <p className="py-5 text-center text-[11px] text-ink/60">{creatorCreditLabel}</p>
        </div>
        <PreviewVideo video={videos.creatorsPreview} show={showVideo} />
      </div>

      <p aria-hidden="true" className="mt-4 px-1 text-sm text-ivory/70">
        A sketch that fills in as you type. Your real concept is designed around your content and
        your audience.
      </p>
    </Reveal>
  );
}
