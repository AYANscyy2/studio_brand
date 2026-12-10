"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { StepVideoFile } from "@/content/videos";
import { cn } from "@/lib/utils";
import { STEP_PRESET } from "./presets";
import { useReducedMotion } from "./useMediaQuery";

export type StepVideoProps = {
  video: StepVideoFile;
  /**
   * Controlled (the sticky card): turning true plays it from the start,
   * turning false pauses it. Leave it out and the video plays once when
   * `STEP_PRESET.playThreshold` of the box is in view (phone cards).
   */
  active?: boolean;
  /** The box. Defaults to `relative`; pass `absolute inset-0` to fill a card. */
  className?: string;
  /** Poster and video: object-fit / object-position. Defaults to cover. */
  objectClassName?: string;
};

const noop = () => () => {};

/** true when the visitor has data saver on (Chrome/Android only). */
function saveDataOn(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return connection?.saveData === true;
}

/**
 * A short square clip that plays once and holds its last frame ("How it
 * works"). The poster, the settled final frame, is a plain <img>, so it shows
 * without JS, under reduced motion and with data saver on; then no <video>
 * is rendered at all. Otherwise the video loads when it's within ~400px of
 * the screen and never plays while off screen.
 *
 * No pause button: each clip moves for under five seconds and doesn't loop,
 * so it stops by itself (WCAG 2.2.2 only asks for one past five seconds).
 */
export function StepVideo({ video, active, className, objectClassName }: StepVideoProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlled = active !== undefined;

  const reducedMotion = useReducedMotion();
  const saveData = useSyncExternalStore(noop, saveDataOn, () => false);

  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  /** Self-triggered: 60% of the box is in view. */
  const [inPlayZone, setInPlayZone] = useState(false);
  /** The video has a frame to show, so it can cover the poster. */
  const [loaded, setLoaded] = useState(false);

  const enabled = near && !reducedMotion && !saveData;

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        nearObserver.disconnect();
      },
      { rootMargin: STEP_PRESET.loadMargin },
    );
    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        setInPlayZone(entry.isIntersecting && entry.intersectionRatio >= STEP_PRESET.playThreshold);
      },
      { threshold: [0, STEP_PRESET.playThreshold] },
    );

    nearObserver.observe(box);
    viewObserver.observe(box);
    return () => {
      nearObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  /** Played since it last became active (controlled) or came into view (self). */
  const started = useRef(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (controlled) {
      if (!active) {
        el.pause();
        started.current = false;
        return;
      }
      if (!inView) {
        el.pause();
        return;
      }
      if (!started.current) {
        started.current = true;
        el.currentTime = 0;
        el.play().catch(() => {});
      } else if (el.paused && !el.ended) {
        el.play().catch(() => {});
      }
      return;
    }

    // Self-triggered: once per visit to the screen. Leaving rewinds it, so
    // coming back shows the first frame and plays it again.
    if (!inView) {
      el.pause();
      if (started.current) el.currentTime = 0;
      started.current = false;
    } else if (inPlayZone && !started.current) {
      started.current = true;
      el.currentTime = 0;
      el.play().catch(() => {});
    }
  }, [controlled, active, inView, inPlayZone, enabled]);

  return (
    <div ref={boxRef} aria-hidden="true" className={cn("relative overflow-hidden", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export (images.unoptimized); a plain poster */}
      <img
        src={video.poster}
        alt=""
        width={video.width}
        height={video.height}
        loading="lazy"
        decoding="async"
        className={cn("absolute inset-0 size-full object-cover", objectClassName)}
      />

      {enabled && (
        <video
          ref={videoRef}
          muted
          playsInline
          disablePictureInPicture
          preload="auto"
          tabIndex={-1}
          width={video.width}
          height={video.height}
          onLoadedData={() => setLoaded(true)}
          className={cn(
            "absolute inset-0 size-full object-cover",
            loaded ? "opacity-100" : "opacity-0",
            objectClassName,
          )}
        >
          <source src={video.webm} type='video/webm; codecs="vp9"' />
          <source src={video.mp4} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
