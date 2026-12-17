import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { CreatorFeatures } from "@/components/creators/CreatorFeatures";
import { CreatorForm } from "@/components/creators/CreatorForm";
import { CreatorPackages } from "@/components/creators/CreatorPackages";
import { CreatorProcess, type ProcessStepView } from "@/components/creators/CreatorProcess";
import { Segments } from "@/components/creators/Segments";
import { WhyOwnSite } from "@/components/creators/WhyOwnSite";
import { Faq } from "@/components/home/Faq";
import { HeroLead } from "@/components/HeroLead";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { CaseStudyGrid } from "@/components/work/CaseStudyGrid";
import {
  clients,
  creatorConcept,
  creatorFaq,
  creatorPackages,
  creatorProcessSteps,
} from "@/content/site";
import { Offer } from "@/components/offer/Offer";
import { formatINR } from "@/lib/format";
import { videos } from "@/content/videos";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "For creators",
  description: `${creatorPackages
    .map((pkg) => `${pkg.name} ${formatINR(pkg.price)}`)
    .join(" and ")}: a media kit brands can open, link-in-bio on your own domain, and sales paid into your own Razorpay account. Free concept first.`,
  path: "/creators",
});

/** Each step's payment, per package: "Creator Site: 50% to start". */
const steps: ProcessStepView[] = creatorProcessSteps.map((step) => ({
  title: step.title,
  body: step.body,
  payments: step.when
    ? creatorPackages.flatMap((pkg) =>
        pkg.payment
          .filter((term) => term.when === step.when)
          .map((term) => `${pkg.name}: ${term.percent}% ${term.when}`),
      )
    : [],
}));

const [site, store] = creatorPackages;
const unplan = clients.find((client) => client.slug === "unplan");

export default function CreatorsPage() {
  return (
    <>
      <PageHero
        id="creators-title"
        video={videos.creators}
        eyebrow="For creators"
        title={
          <>
            Your audience, turned into{" "}
            {/* The page's one Fraunces accent word. wine-light: 6.2:1 on ink. */}
            <span className="font-serif font-light text-wine-light italic">income.</span>
          </>
        }
        // TODO(ayan): review.
        intro="Your own site for brand deals, your own email list, and sales paid straight into your own account."
        // The creator's handle: saved as a lead, then filled into the form at the bottom.
        lead={<HeroLead lane="creator" />}
      />

      <Segments />
      <CreatorFeatures />
      <WhyOwnSite />
      <CreatorPackages />

      <CreatorProcess
        steps={steps}
        plans={creatorPackages.map((pkg) => ({ name: pkg.name, terms: pkg.payment }))}
        intro={`You see your design before the build starts. ${site.name} is paid in two parts, ${store.name} in three.`}
      />

      {unplan && (
        <Section aria-labelledby="creator-work-title">
          <Container>
            <SectionIntro
              id="creator-work-title"
              eyebrow="Work"
              title="Built for a creator-led brand."
            />
            <CaseStudyGrid slugs={[unplan.slug]} headingAs="h3" className="mt-12 md:mt-16" />
          </Container>
        </Section>
      )}

      <Faq items={creatorFaq} />

      {/* No FinalCta: the form is this page's call to action. id: the hero's handle box. */}
      {/* overflow-x-clip: the form's video panel bleeds to the screen edge (clip keeps sticky working). */}
      <Section id="creator-concept" aria-labelledby="creator-concept-title" className="overflow-x-clip">
        <Container>
          <SectionIntro
            id="creator-concept-title"
            eyebrow="Free concept"
            title="See your site first."
            intro={creatorConcept.what}
          />
          <div className="mt-12 md:mt-16">
            <CreatorForm />
          </div>
        </Container>
      </Section>
      {/* Pill only (it never opens by itself here), and none over the form. */}
      <Offer hideWhileVisible="#creator-concept" />
    </>
  );
}
