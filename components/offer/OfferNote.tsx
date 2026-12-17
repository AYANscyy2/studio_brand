"use client";

import { offer } from "@/content/site";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CopyCode } from "./CopyCode";
import { useOffer } from "./useOffer";

const CODE_ID = "offer-note-code";

/**
 * Once on /pricing, above the packages, for a visitor with a valid code:
 * "Your code D2A-FIRST-7KQ2 takes 10% off your first project. Valid till
 * 16 Jan." with a Copy button. Its space is reserved like <OfferPrice>'s.
 */
export function OfferNote({ className }: { className?: string }) {
  const saved = useOffer();
  const note = saved && offer.note(saved.code, formatShortDate(saved.expiresAt));

  return (
    // Heights match the content at each width (one line from md, the button below the text on phones).
    <div data-offer-slot className={cn("min-h-[9.75rem] md:min-h-[4.875rem]", className)}>
      {note && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-wine/60 px-4 py-4 md:flex-row md:items-center md:justify-between md:gap-6 md:px-6 md:py-4">
          <p className="text-ink/80">
            {note.before}{" "}
            <span id={CODE_ID} className="font-display font-semibold tracking-[0.04em] text-wine">
              {note.code}
            </span>{" "}
            {note.after}
          </p>
          <CopyCode code={note.code} targetId={CODE_ID} />
        </div>
      )}
    </div>
  );
}
