import type { ReactNode } from "react";
import { Container } from "@/components/Container";
import { HERO_PRESET, Reveal, RevealSequence, RevealText } from "@/components/motion";

type PageHeroProps = {
  /** id of the h1, for the section's aria-labelledby. */
  id: string;
  /** Small label above the heading. */
  eyebrow: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  /** Buttons beside the intro. */
  children?: ReactNode;
};

/**
 * The ink band that opens an inner page (/work, a case study, …). Same
 * full-screen layout and timeline as the home hero (`components/home/Hero.tsx`),
 * so every page opens the same way: eyebrow at the top, heading at the
 * bottom, intro and buttons in a row under it. It waits for the loader on a
 * first visit and plays straight away after that.
 */
export function PageHero({ id, eyebrow, title, intro, children }: PageHeroProps) {
  return (
    <section
      aria-labelledby={id}
      className="relative isolate flex min-h-[calc(100svh-var(--spacing-nav))] overflow-hidden bg-ink text-ivory"
    >
      <Container className="relative z-10 flex pt-10 pb-12 md:pt-14 md:pb-16">
        <RevealSequence
          trigger="loader"
          delay={HERO_PRESET.delay}
          className="flex flex-1 flex-col justify-between gap-16"
        >
          <Reveal
            as="span"
            className="text-xs font-semibold tracking-[0.2em] text-ivory/70 uppercase"
          >
            {eyebrow}
          </Reveal>

          <div className="flex flex-col gap-8 md:gap-12">
            <RevealText
              as="h1"
              id={id}
              split="words"
              {...HERO_PRESET.heading}
              className="max-w-6xl text-[clamp(2.5rem,10.5vw,7rem)] leading-[1] font-semibold tracking-[-0.04em]"
            >
              {title}
            </RevealText>

            {(intro || children) && (
              <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-12">
                {intro && (
                  <RevealText
                    as="p"
                    split="lines"
                    {...HERO_PRESET.intro}
                    // A fixed flex basis: with "auto", the split lines would set
                    // the width, the row would shrink it, and the lines would wrap again.
                    className="max-w-[34rem] text-lg text-pretty text-ivory/75 md:basis-[34rem] md:text-xl"
                  >
                    {intro}
                  </RevealText>
                )}

                {children && (
                  <Reveal {...HERO_PRESET.actions} className="flex flex-wrap gap-3">
                    {children}
                  </Reveal>
                )}
              </div>
            )}
          </div>
        </RevealSequence>
      </Container>
    </section>
  );
}
