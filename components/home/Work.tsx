import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal } from "@/components/motion";
import { CaseStudyGrid } from "@/components/work/CaseStudyGrid";

/** Case-study cards (the same grid as /work). */
export function Work() {
  return (
    // id="work": /about links to /#work.
    <Section id="work" aria-labelledby="work-title">
      <Container>
        <SectionIntro
          id="work-title"
          eyebrow="Work"
          title="Sites we’ve built."
          intro="Real projects for real brands. Each one has the full story behind it."
        />

        <CaseStudyGrid headingAs="h3" className="mt-12 md:mt-16" />

        <Reveal className="mt-10">
          <Button href="/work" variant="secondary">
            See all work
          </Button>
        </Reveal>
      </Container>
    </Section>
  );
}
