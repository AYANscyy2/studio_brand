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
  /** Buttons under the intro. */
  children?: ReactNode;
};

/**
 * The ink band that opens an inner page (/work, a case study, …). Same
 * timeline as the home hero, so every page opens the same way; it waits for
 * the loader on a first visit and plays straight away after that.
 */
export function PageHero({ id, eyebrow, title, intro, children }: PageHeroProps) {
  return (
    <section aria-labelledby={id} className="bg-ink text-ivory">
      <Container className="pt-12 pb-14 md:pt-20 md:pb-24">
        <RevealSequence
          trigger="loader"
          delay={HERO_PRESET.delay}
          className="flex flex-col items-start gap-6 md:gap-8"
        >
          <Reveal
            as="span"
            className="text-xs font-semibold tracking-[0.2em] text-ivory/70 uppercase"
          >
            {eyebrow}
          </Reveal>

          <RevealText
            as="h1"
            id={id}
            split="words"
            {...HERO_PRESET.heading}
            className="max-w-5xl text-[clamp(2.5rem,9vw,6rem)] leading-[1] font-semibold tracking-[-0.04em]"
          >
            {title}
          </RevealText>

          {intro && (
            <RevealText
              as="p"
              split="lines"
              {...HERO_PRESET.intro}
              className="max-w-[34rem] text-lg text-pretty text-ivory/75 md:text-xl"
            >
              {intro}
            </RevealText>
          )}

          {children && (
            <Reveal {...HERO_PRESET.actions} className="mt-2 flex flex-wrap gap-3">
              {children}
            </Reveal>
          )}
        </RevealSequence>
      </Container>
    </section>
  );
}
