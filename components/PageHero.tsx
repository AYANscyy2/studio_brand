import type { ReactNode } from "react";
import { Container } from "@/components/Container";
import {
  HERO_PRESET,
  LoopVideo,
  Reveal,
  RevealSequence,
  RevealText,
  ScrollFog,
} from "@/components/motion";
import type { LoopVideoSet } from "@/content/videos";

type PageHeroProps = {
  /** id of the h1, for the section's aria-labelledby. */
  id: string;
  /** Small label above the heading. */
  eyebrow: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  /** Buttons beside the intro. */
  children?: ReactNode;
  /**
   * A handle box (`<HeroLead>`) in place of the buttons: laid out like the home
   * hero's, under the intro below xl and on the right from xl.
   */
  lead?: ReactNode;
  /** Background loop (from `content/videos.ts`); its art sits in the top half. */
  video?: LoopVideoSet;
};

/**
 * The ink band that opens an inner page (/work, a case study, …). Same
 * full-screen layout and timeline as the home hero (`components/home/Hero.tsx`),
 * so every page opens the same way: eyebrow at the top, heading at the
 * bottom, intro and buttons in a row under it. It waits for the loader on a
 * first visit and plays straight away after that. With a `video`, the loop
 * fills the band behind the text (tall cut in portrait), and a gradient from
 * the bottom keeps the heading readable. The whole band is one timeline: the
 * video starts with the text, fading up from ink and settling as the words rise.
 * A page that asks for a handle passes `lead` instead of buttons.
 */
export function PageHero({
  id,
  eyebrow,
  title,
  intro,
  children,
  lead,
  video,
}: PageHeroProps) {
  return (
    <ScrollFog>
      <RevealSequence
        as="section"
        trigger="loader"
        delay={HERO_PRESET.delay}
        aria-labelledby={id}
        className="relative isolate flex min-h-first-screen overflow-hidden bg-ink text-ivory"
      >
        {/* Runs behind the see-through navbar: its height on top of the padding. */}
        <Container className="relative z-10 flex pt-[calc(var(--spacing-nav)+2.5rem)] pb-12 md:pt-[calc(var(--spacing-nav)+3.5rem)] md:pb-16">
          <div className="flex flex-1 flex-col justify-between gap-16">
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
                // With a handle box, the home hero's sizes (9.4vw phones, 9vw from lg):
                // a line shorter, so the box's button makes the first screen.
                className={
                  "max-w-6xl leading-[1] font-semibold tracking-[-0.04em] " +
                  (lead
                    ? "text-[clamp(2rem,9.4vw,7rem)] md:text-[clamp(2.5rem,10.5vw,7rem)] lg:text-[clamp(2.5rem,9vw,7rem)]"
                    : "text-[clamp(2.5rem,10.5vw,7rem)]")
                }
              >
                {title}
              </RevealText>

              {lead ? (
                // As the home hero: one column below xl; from xl the intro on the left
                // and the box on the right, tops aligned (the box is the taller one).
                <div className="grid gap-8 xl:grid-cols-[32rem_minmax(0,36rem)] xl:items-start xl:justify-between xl:gap-x-16">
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
                  <Reveal
                    {...HERO_PRESET.actions}
                    className="w-full max-w-[36rem] min-w-0 xl:col-start-2"
                  >
                    {lead}
                  </Reveal>
                </div>
              ) : (intro || children) && (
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
                    <Reveal
                      {...HERO_PRESET.actions}
                      className="flex flex-wrap gap-3"
                    >
                      {children}
                    </Reveal>
                  )}
                </div>
              )}
            </div>
          </div>
        </Container>

        {video && (
          <LoopVideo
            video={video}
            tallQuery="(orientation: portrait)"
            afterLoader
            priority
            steps={HERO_PRESET.video}
            className="absolute inset-0"
            // Portrait tablets are wider than the tall cut, so it scales up and its
            // art drops behind the heading; lift it (the gap is under solid ink).
            objectClassName="object-center portrait:object-top md:portrait:-translate-y-[14%]"
            overlayClassName="bg-linear-to-t from-ink from-20% via-ink/60 via-45% to-transparent to-70% portrait:from-35% portrait:via-55% portrait:to-80%"
            controlClassName="top-[calc(var(--spacing-nav)+1.75rem)] right-6 md:top-[calc(var(--spacing-nav)+2.5rem)] md:right-10 lg:right-20"
          />
        )}
      </RevealSequence>
    </ScrollFog>
  );
}
