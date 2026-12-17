import type { Metadata } from "next";
import { ClientStrip } from "@/components/home/ClientStrip";
import { Faq } from "@/components/home/Faq";
import { FinalCta } from "@/components/home/FinalCta";
import { FreeConcept } from "@/components/home/FreeConcept";
import { Hero } from "@/components/home/Hero";
import { Packages } from "@/components/home/Packages";
import { Problem } from "@/components/home/Problem";
import { Process } from "@/components/home/Process";
import { WhatYouGet } from "@/components/home/WhatYouGet";
import { Work } from "@/components/home/Work";
import { Marquee } from "@/components/motion";
import { Offer } from "@/components/offer/Offer";
import { niches, studio } from "@/content/site";
import { openGraphBase, twitterBase } from "@/lib/metadata";

// Title and description are the layout's defaults; this adds the home page's
// canonical URL and og:url (see pageMetadata() for the other pages).
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { ...openGraphBase, url: "/", title: studio.name, description: studio.description },
  twitter: { ...twitterBase, title: studio.name, description: studio.description },
};

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee items={niches} />
      <ClientStrip />
      <Problem />
      <Process />
      <Packages />
      <Work />
      <WhatYouGet />
      <FreeConcept />
      <Faq />
      <FinalCta />
      <Offer trigger={{ on: "scroll" }} />
    </>
  );
}
