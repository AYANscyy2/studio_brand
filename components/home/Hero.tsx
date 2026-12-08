import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import {
  HERO_PRESET,
  LoopVideo,
  Reveal,
  RevealSequence,
  RevealText,
  ScrollFog,
} from "@/components/motion";
import { creatorTeaser, nav, studio } from "@/content/site";
import { videos } from "@/content/videos";

// Same timeline as the old hero (HERO_PRESET, shared with PageHero): the label
// at the top fades in, heading words rise, then the paragraph lines and the
// buttons overlap in. Behind it, the spark loop: wide cut on the right in
// landscape, tall cut above the text in portrait. It is on the same timeline
// and starts with the text: it fades up from ink and settles as the words rise.
// On scroll, <ScrollFog> holds it in place and sinks it into fog as the page covers it.

export function Hero() {
  return (
    <ScrollFog>
      <RevealSequence
        as="section"
        trigger="loader"
        delay={HERO_PRESET.delay}
        aria-labelledby="hero-title"
        className="relative isolate flex min-h-[calc(100svh-var(--spacing-nav))] overflow-hidden bg-ink text-ivory"
      >
        <Container className="relative z-10 flex pt-10 pb-12 md:pt-14 md:pb-16">
          <div className="flex flex-1 flex-col justify-between gap-16">
            <Reveal
              as="span"
              className="text-xs font-semibold tracking-[0.2em] text-ivory/70 uppercase"
            >
              {/* What "d2a" stands for. */}
              {studio.meaning}
            </Reveal>

            <div className="flex flex-col gap-8 md:gap-12">
              <RevealText
                as="h1"
                id="hero-title"
                split="words"
                {...HERO_PRESET.heading}
                className="text-[clamp(2.5rem,10.5vw,7rem)] leading-[1] font-semibold tracking-[-0.04em]"
              >
                Your Instagram, <br className="hidden md:block" />
                turned into a{" "}
                {/* nowrap keeps the full stop with its word once SplitText splits them. */}
                <span className="whitespace-nowrap">
                  {/* The page's one Fraunces accent word. wine-light: 6.2:1 on ink. */}
                  <span className="font-serif font-light text-wine-light italic">
                    store
                  </span>
                  .
                </span>
              </RevealText>

              <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-12">
                <RevealText
                  as="p"
                  split="lines"
                  {...HERO_PRESET.intro}
                  // A fixed flex basis: with "auto", the split lines would set the
                  // width, the row would shrink it, and the lines would wrap again.
                  className="max-w-[34rem] text-lg text-ivory/75 md:basis-[34rem] md:text-xl"
                >
                  {studio.description}
                </RevealText>

                <Reveal
                  {...HERO_PRESET.actions}
                  className="flex flex-col items-start gap-5"
                >
                  <div className="flex flex-wrap gap-3">
                    <Button href={nav.cta.href} tone="ivory">
                      {nav.cta.label}
                    </Button>
                    <Button href="/work" variant="secondary" tone="ivory">
                      See our work
                    </Button>
                  </div>
                  {/* The one way into the creators lane from here: a quiet line, not a third button. */}
                  {/* nowrap: at 768 the column is a pixel narrower than the line. */}
                  <p className="text-[15px] whitespace-nowrap text-ivory/75">
                    {creatorTeaser.lead}{" "}
                    <Link
                      href={creatorTeaser.href}
                      className="group inline-flex items-center gap-1.5 font-semibold text-ivory underline decoration-ivory/40 underline-offset-4 transition-colors duration-300 hover:text-wine-light hover:decoration-wine-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
                    >
                      {creatorTeaser.label}
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 transition-[translate] duration-500 ease-kinetic group-hover:translate-x-0.5"
                      />
                    </Link>
                  </p>
                </Reveal>
              </div>
            </div>
          </div>
        </Container>

        <LoopVideo
          video={videos.spark}
          tallQuery="(orientation: portrait)"
          afterLoader
          priority
          steps={HERO_PRESET.video}
          className="absolute inset-0"
          objectClassName="object-right portrait:object-top"
          overlayClassName="bg-linear-to-r from-ink/85 via-ink/35 via-45% to-transparent to-70% portrait:bg-linear-to-t portrait:from-ink portrait:from-35% portrait:via-ink/60 portrait:via-55% portrait:to-transparent portrait:to-80%"
          controlClassName="top-7 right-6 md:top-10 md:right-10 lg:right-20"
        />
      </RevealSequence>
    </ScrollFog>
  );
}
