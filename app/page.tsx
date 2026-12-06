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
import { niches } from "@/content/site";

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee items={niches} />
      <ClientStrip />
      <Problem />
      <WhatYouGet />
      <Work />
      <Packages />
      <Process />
      <FreeConcept />
      <Faq />
      <FinalCta />
    </>
  );
}
