"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { LoopVideoSet } from "@/content/videos";
import { cn } from "@/lib/utils";
import { onLoaderDone } from "./loader-events";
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
  /** Hero: wait for the loader to finish before playing. */
  afterLoader?: boolean;
  /** Hero: load the poster straight away instead of lazily. */
  priority?: boolean;
  /**
   * Inside a <RevealSequence>: the layer and the pause button become steps of
   * its timeline (heroes: `HERO_PRESET.video`), so they come in after the text.
   */
  steps?: { layer?: SequenceStep; control?: SequenceStep };
};

const noop = () => () => {};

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
  afterLoader = false,
  priority = false,
  steps,
}: LoopVideoProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const reducedMotion = useReducedMotion();
  const tall = useMediaQuery(tallQuery);
  const saveData = useSyncExternalStore(noop, saveDataOn, () => false);

  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [loaderDone, setLoaderDone] = useState(!afterLoader);
  const [visitorPaused, setVisitorPaused] = useState(false);
  const [shown, setShown] = useState(false);

  const active = near && !reducedMotion && !saveData;
  const file = tall ? video.tall : video.wide;

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        nearObserver.disconnect();
      },
      { rootMargin: "400px 0px" },
    );
    const viewObserver = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));

    nearObserver.observe(box);
    viewObserver.observe(box);
    return () => {
      nearObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!afterLoader) return;
    return onLoaderDone(() => setLoaderDone(true));
  }, [afterLoader]);

  // `tall` is here because switching cuts mounts a new <video>.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (inView && loaderDone && !visitorPaused) el.play().catch(() => {});
    else el.pause();
  }, [active, tall, inView, loaderDone, visitorPaused]);

  return (
    <div ref={boxRef} className={cn("relative overflow-hidden", className)}>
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
          "absolute z-20 flex size-11 items-center justify-center rounded-full border border-ivory/20 bg-ink/60 text-ivory backdrop-blur-sm transition-[background-color,scale] duration-500 ease-kinetic hover:bg-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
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
