"use client";

import { useRef, useState, type CSSProperties } from "react";
import { Reveal, STEP_PRESET, StepVideo, SwapText } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, ScrollTrigger, useGSAP } from "@/components/motion/gsap";
import type { ProcessStep } from "@/content/site";
import { stepVideos } from "@/content/videos";
import { cn } from "@/lib/utils";

/** Where the sticky card appears (Tailwind's lg). */
const DESKTOP = "(min-width: 1024px)";

const twoDigits = (n: number) => String(n).padStart(2, "0");

/**
 * The steps of "How it works", each with its own short video.
 *
 * Desktop: a sticky card on the left plays the active step's video under its
 * number, title and a progress dot scrubbed by scroll; the steps scroll past
 * on the right, and the one crossing the middle of the screen is active.
 * Phone and tablet: each step has its own card, whose video plays once when
 * it comes into view.
 *
 * Without JS every step is full ink and the card shows step 1's poster.
 * Under reduced motion: posters only, nothing dimmed, and the dot jumps to
 * the active step instead of following the scroll.
 */
export function ProcessSteps({ steps }: { steps: readonly ProcessStep[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  /** Inactive steps fade back: desktop only, after JS, not under reduced motion. */
  const [dim, setDim] = useState(false);

  const total = steps.length;
  const current = steps[active];
  // Without the scrub (no JS, reduced motion) the dot sits at the active step.
  const progress = total > 1 ? active / (total - 1) : 0;

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add(DESKTOP, () => {
        root.querySelectorAll<HTMLElement>("[data-step]").forEach((item, i) => {
          ScrollTrigger.create({
            trigger: item,
            start: STEP_PRESET.active.start,
            end: STEP_PRESET.active.end,
            // Scrolling back up reactivates the earlier step as it re-enters.
            onToggle: (self) => {
              if (self.isActive) setActive(i);
            },
          });
        });

        if (prefersReducedMotion()) return;
        setDim(true);

        const list = root.querySelector("[data-step-list]");
        const fill = root.querySelector("[data-step-fill]");
        const dot = root.querySelector("[data-step-dot]");
        if (list && fill && dot) {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: list,
                start: STEP_PRESET.progress.start,
                end: STEP_PRESET.progress.end,
                scrub: true,
              },
            })
            .fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0)
            .fromTo(dot, { xPercent: 0 }, { xPercent: 100, ease: "none" }, 0);
        }

        return () => setDim(false);
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  const crossfade = { transitionDuration: `${STEP_PRESET.crossfadeMs}ms` };

  return (
    <div
      ref={ref}
      className="mt-14 md:mt-20 lg:grid lg:grid-cols-[5fr_6fr] lg:gap-16 xl:gap-24"
    >
      {/* Desktop: the sticky card. Decorative: the list on the right carries the text. */}
      <div className="hidden lg:block">
        <div
          aria-hidden="true"
          className="sticky top-[calc(var(--spacing-nav)+2rem)] flex h-[min(78svh,760px)] flex-col gap-6 overflow-hidden rounded-[2rem] bg-ivory-deep p-7 xl:p-9"
        >
          <div className="flex items-start justify-between gap-6">
            <p className="flex items-baseline gap-2">
              <SwapText className="font-display text-[clamp(3.5rem,9svh,6rem)] leading-none font-light tracking-[-0.04em]">
                {twoDigits(active + 1)}
              </SwapText>
              <span className="text-sm font-semibold text-ink/60">/{twoDigits(total)}</span>
            </p>
            <div className="flex max-w-[15rem] flex-col items-end pt-2 text-right">
              <SwapText className="text-lg font-semibold">{current.title}</SwapText>
              <SwapText className="mt-1 text-sm text-ink/60">{current.tag}</SwapText>
            </div>
          </div>

          {/* The videos, between the header and the progress line: one square
              as big as the space allows (container units), never under the text. */}
          <div className="relative min-h-0 flex-1 [container-type:size]">
            {steps.map((step, i) => (
              <div
                key={step.id}
                style={crossfade}
                className={cn(
                  "absolute inset-0 flex items-center justify-center transition-opacity motion-reduce:transition-none",
                  i === active ? "opacity-100" : "opacity-0",
                )}
              >
                <StepVideo
                  video={stepVideos[step.id]}
                  active={i === active}
                  className="size-[min(100cqw,100cqh)] rounded-2xl"
                />
              </div>
            ))}
          </div>

          {/* Progress: solid ink up to the wine dot, dotted after it. Without
              GSAP (no JS, reduced motion) both sit at the active step via
              --step-progress; while scrubbing, GSAP's inline transform wins. */}
          <div
            className="relative h-3.5 shrink-0"
            style={{ "--step-progress": progress } as CSSProperties}
          >
            <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dotted border-ink/35" />
            <span
              data-step-fill
              className="absolute inset-x-0 top-1/2 h-0.5 origin-left -translate-y-1/2 bg-ink [transform:scaleX(var(--step-progress))]"
            />
            <span
              data-step-dot
              className="absolute inset-0 [transform:translateX(calc(var(--step-progress)*100%))]"
            >
              <span className="absolute top-1/2 left-0 size-3.5 -translate-1/2 rounded-full bg-wine ring-6 ring-wine/20" />
            </span>
          </div>
        </div>
      </div>

      <ol data-step-list className="flex flex-col gap-16 md:gap-20 lg:gap-0">
        {steps.map((step, i) => {
          const dimmed = dim && i !== active;
          const last = i === total - 1;
          return (
            <li
              key={step.id}
              data-step
              className={cn(
                "md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:items-center md:max-lg:gap-10",
                last ? "lg:min-h-[50svh]" : "lg:min-h-[70svh]",
              )}
            >
              {/* Phone and tablet: the step's own card. */}
              <Reveal variant="image" className="lg:hidden" aria-hidden="true">
                <div className="flex flex-col gap-4 rounded-3xl bg-ivory-deep p-5 md:p-6">
                  <p className="flex items-baseline gap-1.5">
                    <span className="font-display text-5xl leading-none font-light tracking-[-0.04em]">
                      {twoDigits(i + 1)}
                    </span>
                    <span className="text-sm font-semibold text-ink/60">/{twoDigits(total)}</span>
                  </p>
                  <StepVideo video={stepVideos[step.id]} className="aspect-square rounded-2xl" />
                </div>
              </Reveal>

              <Reveal className="mt-6 md:max-lg:mt-0">
                <p
                  aria-hidden="true"
                  style={crossfade}
                  className={cn(
                    "hidden font-display text-sm font-semibold tracking-[0.08em] transition-colors lg:block",
                    dimmed ? "text-ink/45" : "text-wine",
                  )}
                >
                  {twoDigits(i + 1)}
                </p>
                <h3
                  style={crossfade}
                  className={cn(
                    "text-3xl transition-colors md:text-4xl lg:mt-3 xl:text-5xl",
                    dimmed && "text-ink/45",
                  )}
                >
                  {step.title}
                </h3>
                <p className="mt-4">
                  {step.payment ? (
                    <span className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-3 py-1 text-sm font-semibold">
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-wine" />
                      {step.tag}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink/70">
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-wine" />
                      {step.tag}
                    </span>
                  )}
                </p>
                <p
                  style={crossfade}
                  className={cn(
                    "mt-4 max-w-md text-ink/75 transition-colors lg:text-lg",
                    dimmed && "text-ink/55",
                  )}
                >
                  {step.body}
                </p>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
