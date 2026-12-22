"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { LoopVideoSet } from "@/content/videos";
import { whenLoaderGone } from "./loader-events";
import { cn } from "@/lib/utils";
import { stepAttr, type SequenceStep } from "./sequence-context";
import { useMediaQuery, useReducedMotion } from "./useMediaQuery";

export type LoopVideoProps = {
  video: LoopVideoSet;
  /** While this matches, the tall (phone) cut is used, for poster and video. */
  tallQuery?: string;
  /** The box. Defaults to `relative`; pass `absolute inset-0` for a background. */
  className?: string;
  /** Poster and video: object-position. */
  objectClassName?: string;
  /** The layer holding poster, video and overlay: masks, opacity. */
  layerClassName?: string;
  /** A layer on top of the video, e.g. a gradient that keeps text readable. */
  overlayClassName?: string;
  /** Where the pause button sits inside the box. */
  controlClassName?: string;
  /** Hero: load the poster straight away instead of lazily. */
  priority?: boolean;
  /**
   * Hero: load and play only once the first-visit loader has gone, the page
   * has loaded and the browser is idle, so the video doesn't compete with the
   * page's own code (on phones, mobile data) or make the opening stutter.
   */
  afterLoader?: boolean;
  /**
   * Something else covers the video for now (the offer popup's store sketch):
   * the video isn't loaded or played and its button is hidden; the poster stays.
   */
  paused?: boolean;
  /**
   * Inside a <RevealSequence>: the layer and the pause button become steps of
   * its timeline (heroes: `HERO_PRESET.video`), so they come in with the text.
   */
  steps?: { layer?: SequenceStep; control?: SequenceStep };
};

const noop = () => () => {};

/** afterLoader: start at the latest this long after the page has loaded, idle or not. */
const IDLE_TIMEOUT_MS = 1500;

/** true when the visitor has data saver on (Chrome/Android only). */
function saveDataOn(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return connection?.saveData === true;
}

/**
 * A muted looping background video. The poster is a plain <picture>, so it
 * shows without JS, under reduced motion and with data saver on; then nothing
 * else is loaded. Otherwise the video loads when it's within ~400px of the
 * screen, plays only while on screen and fades in over its poster. The button
 * pauses it (anything moving for more than five seconds needs one) and the
 * choice sticks when it scrolls back into view.
 */
export function LoopVideo({
  video,
  tallQuery = "(max-width: 767px)",
  className,
  objectClassName,
  layerClassName,
  overlayClassName,
  controlClassName,
  priority = false,
  afterLoader = false,
  paused = false,
  steps,
}: LoopVideoProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const reducedMotion = useReducedMotion();
  const tall = useMediaQuery(tallQuery);
  const saveData = useSyncExternalStore(noop, saveDataOn, () => false);

  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [visitorPaused, setVisitorPaused] = useState(false);
  const [shown, setShown] = useState(false);

  const [ready, setReady] = useState(!afterLoader);
  useEffect(() => {
    if (!afterLoader) return;
    const hasIdle = typeof window.requestIdleCallback === "function";
    let idle = 0;
    const start = () => {
      idle = hasIdle
        ? window.requestIdleCallback(() => setReady(true), { timeout: IDLE_TIMEOUT_MS })
        : window.setTimeout(() => setReady(true), 200);
    };
    const afterLoad = () => {
      if (document.readyState === "complete") start();
      else window.addEventListener("load", start, { once: true });
    };
    const stopWaiting = whenLoaderGone(afterLoad);
    return () => {
      stopWaiting();
      window.removeEventListener("load", start);
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, [afterLoader]);

  const active = (!afterLoader || ready) && near && !reducedMotion && !saveData && !paused;
  const file = tall ? video.tall : video.wide;

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    // One callback can carry several changes (out, then back in, between
    // frames): the last entry is the current state.
    const nearObserver = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setNear(true);
        nearObserver.disconnect();
      },
      { rootMargin: "400px 0px" },
    );
    const viewObserver = new IntersectionObserver((entries) =>
      setInView(entries[entries.length - 1].isIntersecting),
    );

    nearObserver.observe(box);
    viewObserver.observe(box);
    return () => {
      nearObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  // `tall` is here because switching cuts mounts a new <video>.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (inView && !visitorPaused) el.play().catch(() => {});
    else el.pause();
  }, [active, tall, inView, visitorPaused]);

  return (
    <div ref={boxRef} className={cn("relative overflow-hidden", className)}>
      {priority && (
        <>
          <link rel="preload" as="image" href={video.tall.poster} media={tallQuery} fetchPriority="high" />
          <link rel="preload" as="image" href={video.wide.poster} media={`not all and ${tallQuery}`} fetchPriority="high" />
        </>
      )}
      <div
        aria-hidden="true"
        className={cn("absolute inset-0", layerClassName)}
        {...(steps?.layer && stepAttr(steps.layer))}
      >
        <picture>
          <source media={tallQuery} srcSet={video.tall.poster} />
          <img
            src={video.wide.poster}
            alt=""
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            decoding="async"
            className={cn("absolute inset-0 size-full object-cover", objectClassName)}
          />
        </picture>

        {active && (
          <video
            key={tall ? "tall" : "wide"}
            ref={videoRef}
            muted
            loop
            playsInline
            disablePictureInPicture
            preload="auto"
            tabIndex={-1}
            onLoadStart={() => setShown(false)}
            onPlaying={() => setShown(true)}
            className={cn(
              "absolute inset-0 size-full object-cover transition-opacity duration-700",
              shown ? "opacity-100" : "opacity-0",
              objectClassName,
            )}
          >
            <source src={file.webm} type='video/webm; codecs="vp9"' />
            <source src={file.mp4} type="video/mp4" />
          </video>
        )}

        {overlayClassName && <div className={cn("absolute inset-0", overlayClassName)} />}
      </div>

      {/* Always in the DOM, hidden until the video can play, so a sequence
          finds it on mount and can time its entrance. */}
      <button
        type="button"
        hidden={!active}
        onClick={() => setVisitorPaused((paused) => !paused)}
        aria-label={visitorPaused ? "Play the background video" : "Pause the background video"}
        className={cn(
          "absolute z-20 flex size-11 items-center justify-center rounded-full border border-ivory/20 bg-ink/75 text-ivory transition-[background-color,scale] duration-500 ease-kinetic hover:bg-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
          controlClassName ?? "right-4 bottom-4",
        )}
        {...(steps?.control && stepAttr(steps.control))}
      >
        {visitorPaused ? (
          <Play aria-hidden="true" className="size-4 translate-x-px" />
        ) : (
          <Pause aria-hidden="true" className="size-4" />
        )}
      </button>
    </div>
  );
}
