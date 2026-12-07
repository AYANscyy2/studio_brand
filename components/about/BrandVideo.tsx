"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { Reveal, useReducedMotion } from "@/components/motion";
import type { AboutVideo } from "@/content/site";

const noop = () => () => {};

/**
 * A muted, looping video band. It loads nothing until it first plays, plays
 * only while half of it is on screen, and never starts by itself under reduced
 * motion. The button pauses or plays it (anything moving for more than five
 * seconds needs one), and that choice sticks when it scrolls back into view.
 * Without JS the poster shows and there's no button.
 */
export function BrandVideo({ video }: { video: AboutVideo }) {
  const ref = useRef<HTMLVideoElement>(null);
  // The visitor's choice from the button; null until they press it.
  const visitorWantsPlay = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const reducedMotion = useReducedMotion();
  const hydrated = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) el.pause();
        else if (visitorWantsPlay.current ?? !reducedMotion) el.play().catch(() => {});
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  function toggle() {
    const el = ref.current;
    if (!el) return;
    visitorWantsPlay.current = el.paused;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  }

  return (
    <Section as="div" className="pt-0 md:pt-0">
      <Container>
        <Reveal variant="image" className="relative overflow-hidden rounded-[2rem] bg-ink">
          <video
            ref={ref}
            src={video.src}
            poster={video.poster}
            width={video.width}
            height={video.height}
            aria-label={video.label}
            muted
            loop
            playsInline
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="block h-auto w-full"
            style={{ aspectRatio: `${video.width} / ${video.height}` }}
          />

          {hydrated && (
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? "Pause the video" : "Play the video"}
              className="absolute right-4 bottom-4 flex size-12 items-center justify-center rounded-full bg-ink/75 text-ivory backdrop-blur-sm transition-[background-color,scale] duration-500 ease-kinetic hover:bg-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory md:right-6 md:bottom-6"
            >
              {playing ? (
                <Pause aria-hidden="true" className="size-5" />
              ) : (
                <Play aria-hidden="true" className="size-5 translate-x-px" />
              )}
            </button>
          )}
        </Reveal>
      </Container>
    </Section>
  );
}
