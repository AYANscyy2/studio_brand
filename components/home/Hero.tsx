import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { HERO_PRESET, Reveal, RevealSequence, RevealText } from "@/components/motion";
import { nav, studio } from "@/content/site";

// Same timeline as the old hero (HERO_PRESET, shared with PageHero): the label
// at the top fades in, heading words rise, then the paragraph lines and the
// buttons overlap in.

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="flex min-h-[calc(100svh-var(--spacing-nav))] bg-ink text-ivory"
    >
      <Container className="flex pt-10 pb-12 md:pt-14 md:pb-16">
        <RevealSequence
          trigger="loader"
          delay={HERO_PRESET.delay}
          className="flex flex-1 flex-col justify-between gap-16"
        >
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
                <span className="font-serif font-light text-wine-light italic">store</span>.
              </span>
            </RevealText>

            <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-12">
              <RevealText
                as="p"
                split="lines"
                {...HERO_PRESET.intro}
                className="max-w-[34rem] text-lg text-ivory/75 md:text-xl"
              >
                {studio.description}
              </RevealText>

              <Reveal {...HERO_PRESET.actions} className="flex flex-wrap gap-3">
                <Button href={nav.cta.href} tone="ivory">
                  {nav.cta.label}
                </Button>
                <Button href="/work" variant="secondary" tone="ivory">
                  See our work
                </Button>
              </Reveal>
            </div>
          </div>
        </RevealSequence>
      </Container>
    </section>
  );
}
