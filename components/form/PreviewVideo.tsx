"use client";

import { useEffect, useState } from "react";
import { LoopVideo, useMediaQuery } from "@/components/motion";
import type { LoopVideoSet } from "@/content/videos";
import { cn } from "@/lib/utils";

/**
 * A square loop laid over a form's preview sketch (absolute, so the box never
 * changes size) while the form is still empty: it shows what a concept is,
 * then crossfades away so the sketch can become theirs. Ink background and
 * object-contain, so it fits any height with no visible edge.
 *
 * Only rendered once JS runs and motion is allowed: without JS and under
 * reduced motion the box is just the sketch, and nothing is requested. It
 * fades in once its poster has loaded, so there's no ink flash over the sketch.
 */
export function PreviewVideo({ video, show }: { video: LoopVideoSet; show: boolean }) {
  // false on the server and before JS, so the static HTML has no layer.
  const motionOk = useMediaQuery("(prefers-reduced-motion: no-preference)");
  const [posterReady, setPosterReady] = useState(false);

  // The same request as LoopVideo's poster <img>, so it costs nothing extra.
  // These sets use one square cut for every size, so the wide poster is it.
  useEffect(() => {
    if (!motionOk) return;
    const poster = new Image();
    poster.onload = () => setPosterReady(true);
    poster.src = video.wide.poster;
    return () => {
      poster.onload = null;
    };
  }, [motionOk, video.wide.poster]);

  if (!motionOk) return null;

  const visible = show && posterReady;

  return (
    <div
      inert={!visible}
      className={cn(
        "absolute inset-0 bg-ink transition-opacity duration-400 ease-out",
        visible ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <LoopVideo
        video={video}
        paused={!show}
        className="absolute inset-0"
        objectClassName="object-contain"
        controlClassName="right-3 bottom-3"
      />
    </div>
  );
}
