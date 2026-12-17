import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { FinalCta } from "@/components/home/FinalCta";
import { Offer } from "@/components/offer/Offer";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { CaseStudyGrid } from "@/components/work/CaseStudyGrid";
import { clients } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { videos } from "@/content/videos";

export const metadata: Metadata = pageMetadata({
  title: "Work",
  description: `Sites we've built for ${new Intl.ListFormat("en-IN", { type: "conjunction" }).format(clients.map((c) => c.name))}.`,
  path: "/work",
});

export default function WorkPage() {
  return (
    <>
      <PageHero
        id="work-title"
        video={videos.work}
        eyebrow="Work"
        title={
          <>
            Our{" "}
            {/* nowrap keeps the full stop with its word once SplitText splits them. */}
            <span className="whitespace-nowrap">
              {/* The page's one Fraunces accent word. wine-light: 6.2:1 on ink. */}
              <span className="font-serif font-light text-wine-light italic">work</span>.
            </span>
          </>
        }
        intro="Real projects for real brands. Open one to see what we built, or visit the live site."
      />

      <Section as="div">
        <Container>
          <CaseStudyGrid headingAs="h2" />
        </Container>
      </Section>

      <FinalCta />
      {/* After the first case study (CaseStudyGrid marks it). */}
      <Offer trigger={{ on: "past", selector: "[data-offer-mark]" }} />
    </>
  );
}
