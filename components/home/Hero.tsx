import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/Container";
import { HeroLead } from "@/components/HeroLead";
import {
  HERO_PRESET,
  LoopVideo,
  Reveal,
  RevealSequence,
  RevealText,
  ScrollFog,
} from "@/components/motion";
import { creatorTeaser, studio } from "@/content/site";
import { videos } from "@/content/videos";

// Same timeline as the old hero (HERO_PRESET, shared with PageHero): the label
// at the top fades in, heading words rise, then the paragraph lines and the
// handle box (<HeroLead>) overlap in. Behind it, the spark loop: wide cut on the right in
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
        className="relative isolate flex min-h-first-screen overflow-hidden bg-ink text-ivory"
      >
        {/* Runs behind the see-through navbar: its height on top of the padding. */}
        <Container className="relative z-10 flex pt-[calc(var(--spacing-nav)+2.5rem)] pb-12 md:pt-[calc(var(--spacing-nav)+3.5rem)] md:pb-16">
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
                // Sized so "turned into a store." stays on one line: 9.4vw on phones (at
                // 10.5vw "store." took a third line below ~410px, pushing the handle box
                // off short screens), 10.5vw on tablets. From lg, width and height both
                // count (7rem cap), so "store." stops short of the Spark shape on the
                // right. home-hero-title: the mobile scrim behind it (globals.css).
                className="home-hero-title text-[clamp(2rem,9.4vw,7rem)] leading-[1] font-semibold tracking-[-0.04em] md:text-[clamp(2.5rem,10.5vw,7rem)] lg:text-[min(6.7vw,11.2svh,7rem)]"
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

              {/* Below xl, one column: paragraph, handle box, creator line. From xl, a grid:
                  paragraph and creator line on the left, the box on the right, all
                  bottom-aligned (as the buttons were). The creator line moves left so the
                  box stays below the video's captions ("02 A real bag"). */}
              <div className="grid gap-8 xl:grid-cols-[32rem_minmax(0,36rem)] xl:grid-rows-[1fr_auto] xl:items-end xl:justify-between xl:gap-x-16 xl:gap-y-5">
                <RevealText
                  as="p"
                  split="lines"
                  {...HERO_PRESET.intro}
                  className="max-w-[34rem] text-lg text-ivory/75 md:text-xl xl:col-start-1 xl:row-start-1"
                >
                  {studio.description}
                </RevealText>

                <Reveal {...HERO_PRESET.actions} className="w-full max-w-[36rem] min-w-0 xl:col-start-2 xl:row-span-2 xl:row-start-1">
                  {/* The brand's handle: saved as a lead, then the rest on /concept. */}
                  <HeroLead />
                </Reveal>

                {/* The one way into the creators lane from here: a quiet line, not a third button. */}
                <Reveal
                  {...HERO_PRESET.actions}
                  className="-mt-3 xl:col-start-1 xl:row-start-2 xl:mt-0"
                >
                  <p className="text-[15px] text-ivory/75">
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
          // Bottom: on screens wider than 16:9 the crop comes off the top, which keeps
          // the video's captions up, clear of the handle box (e.g. 1366×768).
          // hero-fit (1024–1279, landscape): the whole frame, full width at the
          // bottom, so the Spark shape stays right of the headline and paragraph;
          // the layer's mask fades the frame's top edge (at 100% - 56.25vw) into ink.
          objectClassName="object-right-bottom portrait:object-top hero-fit:object-contain"
          layerClassName="hero-fit:[mask-image:linear-gradient(to_bottom,transparent_calc(100%-56.25vw),#000_calc(100%-56.25vw+10rem))]"
          overlayClassName="bg-linear-to-r from-ink/85 via-ink/35 via-45% to-transparent to-70% portrait:bg-linear-to-t portrait:from-ink portrait:from-35% portrait:via-ink/60 portrait:via-55% portrait:to-transparent portrait:to-80%"
          controlClassName="top-[calc(var(--spacing-nav)+1.75rem)] right-6 md:top-[calc(var(--spacing-nav)+2.5rem)] md:right-10 lg:right-20"
        />
      </RevealSequence>
    </ScrollFog>
  );
}
