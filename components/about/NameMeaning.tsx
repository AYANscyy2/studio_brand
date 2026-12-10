import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal, Stagger } from "@/components/motion";
import { about } from "@/content/site";
import { cn } from "@/lib/utils";

/** d · 2 · a → dream · to · action, in the wordmark's type: Fraunces, with a wine italic "2". */
export function NameMeaning() {
  return (
    <Section aria-labelledby="name-title">
      <Container>
        <SectionIntro id="name-title" eyebrow="The name" title="What d2a stands for." />

        <Stagger
          as="dl"
          variant="card"
          className="mt-12 grid grid-cols-3 gap-3 md:mt-16 md:gap-5"
        >
          {about.name.map(({ letter, word }) => (
            <div
              key={letter}
              className="flex flex-col items-start gap-4 rounded-[2rem] bg-ink/[0.04] px-4 pt-4 pb-6 md:gap-6 md:p-10"
            >
              <dt
                className={cn(
                  "text-[clamp(5rem,22vw,13rem)] leading-[0.9] tracking-[-0.01em]",
                  letter === "2" ? "font-serif font-light text-wine italic" : "font-(family-name:--font-fraunces-upright) font-normal",
                )}
              >
                {letter}
              </dt>
              <dd className="font-display text-xl font-semibold tracking-tight md:text-3xl">
                {word}
              </dd>
            </div>
          ))}
        </Stagger>

        <Reveal>
          <p className="mt-10 max-w-2xl text-lg text-pretty text-ink/75 md:mt-12 md:text-xl">
            {about.nameLine}
          </p>
        </Reveal>
      </Container>
    </Section>
  );
}
