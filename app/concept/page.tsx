import type { Metadata } from "next";
import { ConceptForm } from "@/components/concept/ConceptForm";
import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { freeConcept } from "@/content/site";
import { videos } from "@/content/videos";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Free concept",
  description: `${freeConcept.what} ${freeConcept.noObligation}`,
  path: "/concept",
});

export default function ConceptPage() {
  return (
    <>
      <PageHero
        id="concept-title"
        eyebrow="Free concept"
        title={
          <>
            See your store{" "}
            {/* nowrap keeps the full stop with its word once SplitText splits them. */}
            <span className="whitespace-nowrap">
              {/* The page's one Fraunces accent word. wine-light: 6.2:1 on ink. */}
              <span className="font-serif font-light text-wine-light italic">first</span>.
            </span>
          </>
        }
        intro={freeConcept.what}
        video={videos.concept}
      />

      {/* No FinalCta: this page is the call to action. */}
      {/* overflow-x-clip: the form's video panel bleeds to the screen edge (clip keeps sticky working). */}
      <Section as="div" id="concept-request" className="overflow-x-clip">
        <Container>
          <ConceptForm />
        </Container>
      </Section>
    </>
  );
}
