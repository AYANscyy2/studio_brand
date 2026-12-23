import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { HERO_PRESET, Reveal, RevealSequence, RevealText } from "@/components/motion";
import { NightSky } from "@/components/night/NightSky";
import { about } from "@/content/site";
import { MoonPhases } from "./MoonPhases";

/**
 * /about's opening: the night sky with d2a's process as five moon phases.
 * Phones: heading, intro, the phases as a list, then "See our work".
 * From lg: heading, the five phases in a row, then the intro on the left and
 * the button on the right (grid areas, so the reading order stays the same).
 * At least the first screen tall; it grows on short screens (1366×650)
 * rather than squashing the moons.
 *
 * data-ink-hero: the navbar is see-through over it and the hero runs behind
 * it to the top of the screen. No ScrollFog: it simply scrolls away.
 */
export function AboutHero() {
  return (
    <RevealSequence
      as="section"
      trigger="loader"
      delay={HERO_PRESET.delay}
      aria-labelledby="about-title"
      data-ink-hero
      className="relative isolate flex min-h-first-screen bg-ink text-ivory"
    >
      <NightSky className="[--glow:520px_640px_at_70%_46%] lg:[--glow:900px_760px_at_76%_44%]" />

      <Container className="flex pt-[calc(var(--spacing-nav)+2.75rem)] pb-[3.25rem] lg:pt-[calc(var(--spacing-nav)+2.625rem)] lg:pb-[3.25rem]">
        <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:grid-rows-[auto_auto_1fr] lg:[grid-template-areas:'title_title'_'moons_moons'_'intro_action']">
          <RevealText
            as="h1"
            id="about-title"
            split="words"
            {...HERO_PRESET.heading}
            className="text-[clamp(3rem,16.9vw,4.125rem)] leading-none font-semibold tracking-[-0.05em] md:text-[6rem] lg:[grid-area:title] lg:text-[clamp(5rem,8.6vw,7.75rem)]"
          >
            Dream to{" "}
            {/* nowrap keeps the full stop with its word once SplitText splits them. */}
            <span className="whitespace-nowrap">
              {/* The page's one Fraunces accent word. wine-light: 6.2:1 on ink. */}
              <span className="font-serif font-normal tracking-[-0.03em] text-wine-light italic">action</span>.
            </span>
          </RevealText>

          <RevealText
            as="p"
            split="lines"
            {...HERO_PRESET.intro}
            className="mt-[22px] max-w-[27.5rem] text-lg text-pretty text-ivory/80 lg:mt-0 lg:self-end lg:text-xl lg:[grid-area:intro]"
          >
            {about.intro}
          </RevealText>

          <MoonPhases className="mt-6 lg:mt-6 lg:mb-10 lg:[grid-area:moons]" />

          <Reveal {...HERO_PRESET.actions} className="mt-6 lg:mt-0 lg:self-end lg:[grid-area:action]">
            <Button
              href={about.workLink.href}
              variant="secondary"
              tone="ivory"
              className="h-14 w-full text-[17px] lg:h-15 lg:w-auto lg:px-[30px]"
            >
              {about.workLink.label}
            </Button>
          </Reveal>
        </div>
      </Container>
    </RevealSequence>
  );
}
