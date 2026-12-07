import Image from "next/image";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal, RevealText } from "@/components/motion";
import { about } from "@/content/site";
import { cn } from "@/lib/utils";

/**
 * Who you'll work with. The photo and the story only show once Ayan sends
 * them (about.photo, about.story in content/site.ts).
 */
export function Founder() {
  const { founder, photo, story } = about;

  return (
    <Section aria-labelledby="founder-title" className="pt-0 md:pt-0">
      <Container
        className={cn(
          "grid gap-10 lg:gap-20",
          photo && "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start",
        )}
      >
        {photo && (
          <Reveal variant="image" className="overflow-hidden rounded-[2rem] bg-ink/[0.04]">
            <Image
              src={photo.src}
              width={photo.width}
              height={photo.height}
              alt={photo.alt}
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="h-auto w-full"
            />
          </Reveal>
        )}

        <div className="flex flex-col gap-8">
          <SectionIntro
            id="founder-title"
            eyebrow="Who we are"
            title="Who you’ll work with."
            intro={founder.intro}
          />

          <Reveal className="border-t border-ink/15 pt-5">
            <p className="font-display text-2xl font-semibold tracking-tight">{founder.name}</p>
            <p className="mt-1 text-ink/70">{founder.role}</p>
          </Reveal>

          {story.length > 0 && (
            <div className="flex max-w-2xl flex-col gap-4">
              {story.map((paragraph) => (
                <RevealText key={paragraph} as="p" split="lines" className="text-lg text-ink/75">
                  {paragraph}
                </RevealText>
              ))}
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}
