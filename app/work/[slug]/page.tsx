import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/Button";
import { FinalCta } from "@/components/home/FinalCta";
import { Offer } from "@/components/offer/Offer";
import { PageHero } from "@/components/PageHero";
import { CaseStudyDetails } from "@/components/work/CaseStudyDetails";
import { NextCaseStudy } from "@/components/work/NextCaseStudy";
import { LeadScreenshot, ScreenshotGallery } from "@/components/work/Screenshots";
import { clients } from "@/content/site";
import { formatHost } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";

// Static export: only the slugs below exist; anything else is the 404 page.
export const dynamicParams = false;

export function generateStaticParams() {
  return clients.map((client) => ({ slug: client.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const client = clients.find((c) => c.slug === slug);
  if (!client) return {};
  return pageMetadata({ title: client.name, description: client.summary, path: `/work/${client.slug}` });
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = clients.findIndex((c) => c.slug === slug);
  if (index === -1) notFound();

  const client = clients[index];
  const next = clients[(index + 1) % clients.length];
  const [lead, ...more] = client.screenshots;

  return (
    <>
      <PageHero id="case-title" eyebrow={client.kind} title={client.name} intro={client.summary}>
        <Button
          href={client.url}
          target="_blank"
          rel="noopener noreferrer"
          variant="secondary"
          tone="ivory"
          data-cursor="VISIT"
        >
          Visit {formatHost(client.url)}
          <span className="sr-only"> (opens in a new tab)</span>
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Button>
      </PageHero>

      <LeadScreenshot shot={lead} />
      <CaseStudyDetails client={client} />
      <ScreenshotGallery shots={more} name={client.name} />
      <NextCaseStudy client={next} />
      <FinalCta />
      {/* After the case study itself (CaseStudyDetails marks it). */}
      <Offer trigger={{ on: "past", selector: "[data-offer-mark]" }} />
    </>
  );
}
