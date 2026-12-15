"use client";

import { LoopVideo, Reveal, SwapText } from "@/components/motion";
import type { LoopVideoSet } from "@/content/videos";
import { useDebouncedValue } from "@/lib/useDebouncedValue";
import { cn } from "@/lib/utils";

/** Waits for a pause in typing, so the caption doesn't flicker on every key. */
const TYPING_PAUSE_MS = 250;

export type PreviewPanelProps = {
  video: LoopVideoSet;
  /** "A store concept for" */
  caption: string;
  /** Shown until they type a handle: "@yourbrand". */
  placeholder: string;
  /** Their Instagram handle as typed (cleaned, no "@"). */
  handle: string;
  /** The line at the bottom. */
  note: string;
  /**
   * How much to enlarge poster and video (a literal Tailwind class, e.g.
   * "scale-[1.08]"), to trim the empty ink round the art without cutting it.
   */
  zoomClassName: string;
};

/**
 * The dark box beside a free-concept form: a square loop on ink that shows
 * what a concept is, filling the box and centred both ways, with a caption
 * that picks up their handle as they type. From lg it's a screen-tall panel
 * (sticky in the form); below that a 4:5 box (4:3 on tablets).
 *
 * The art sits in the middle ~60% of the frame's height, so the caption and
 * the note sit on the ink above and below it. Poster and video are enlarged
 * per video (`zoomClassName`): measured on every frame, the art comes within
 * 116px (creators) and 120px (concept) of the left edge of 1440, so ~1.19× is
 * the most before it would be cut. Without JS, under reduced motion and with
 * data saver on, LoopVideo shows the poster (the first frame) only.
 *
 * Decoration (aria-hidden) apart from the video's pause button: the form
 * itself holds everything.
 */
export function PreviewPanel({
  video,
  caption,
  placeholder,
  handle,
  note,
  zoomClassName,
}: PreviewPanelProps) {
  const typed = useDebouncedValue(handle, TYPING_PAUSE_MS);

  return (
    <Reveal
      variant="image"
      className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[2rem] bg-ink p-4 text-ivory md:aspect-[4/3] md:p-6 lg:aspect-auto lg:h-[calc(100svh-var(--spacing-nav)-4rem)]"
    >
      <LoopVideo
        video={video}
        className="absolute inset-0"
        objectClassName={cn("object-contain", zoomClassName)}
        controlClassName="top-3 right-3 md:top-4 md:right-4"
      />

      <p aria-hidden="true" className="relative pr-14 pl-1 text-sm text-ivory/70">
        {caption}{" "}
        <SwapText className={cn("font-semibold text-ivory", !typed && "text-ivory/70")}>
          {typed ? `@${typed}` : placeholder}
        </SwapText>
      </p>

      <p aria-hidden="true" className="relative px-1 text-sm text-ivory/70">
        {note}
      </p>
    </Reveal>
  );
}
