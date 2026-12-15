"use client";

import { Immerse, LoopVideo, SwapText } from "@/components/motion";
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
 * The dark panel beside a free-concept form: a square loop on ink that shows
 * what a concept is, centred, with a caption that picks up their handle as
 * they type. It bleeds past the form's column to the edge of the screen and,
 * as you scroll to it, opens from a rounded card to the full panel
 * (<Immerse>); the video grows with it. From lg it's sticky at the top and as
 * tall as the screen: the navbar hides as you scroll down, and when it comes
 * back it covers the panel's top, so caption and button sit below its height.
 * Below lg it's a full-width 4:5 box (4:3 on tablets). Caption, note and pause
 * button stay inside the card's area throughout.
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
    <Immerse
      track="[data-immerse-track]"
      fit=".js-immerse-fit"
      className={cn(
        "relative flex flex-col overflow-hidden bg-ink text-ivory",
        // How far it bleeds past its column: the Container's side padding, plus
        // the margin beyond its 1600px on wider screens.
        "[--bleed:1.5rem] md:[--bleed:2.5rem] lg:[--bleed:calc(7rem_+_max(0px,(100vw_-_1600px)_/_2))]",
        "mx-[calc(-1*var(--bleed))] aspect-[4/5] md:aspect-[4/3]",
        "lg:mr-[calc(-1*var(--bleed))] lg:ml-0 lg:aspect-auto lg:h-svh",
      )}
    >
      <LoopVideo
        video={video}
        className="absolute inset-0"
        layerClassName="js-immerse-fit"
        objectClassName={cn("object-contain", zoomClassName)}
        controlClassName="top-3 right-[calc(var(--bleed)+0.75rem)] md:top-4 md:right-[calc(var(--bleed)+1rem)] lg:top-[calc(var(--spacing-nav)+1rem)]"
      />

      {/* Inside the card's area: clear of the bleed at the sides, and on lg of the navbar. */}
      <div className="relative flex flex-1 flex-col justify-between gap-6 px-[calc(var(--bleed)+1rem)] py-4 md:px-[calc(var(--bleed)+1.5rem)] md:py-6 lg:pt-[calc(var(--spacing-nav)+1.5rem)] lg:pl-6">
        <p aria-hidden="true" className="relative pr-14 pl-1 text-sm text-ivory/70">
          {caption}{" "}
          <SwapText className={cn("font-semibold text-ivory", !typed && "text-ivory/70")}>
            {typed ? `@${typed}` : placeholder}
          </SwapText>
        </p>

        <p aria-hidden="true" className="relative px-1 text-sm text-ivory/70">
          {note}
        </p>
      </div>
    </Immerse>
  );
}
