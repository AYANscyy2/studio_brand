import type { Metadata } from "next";
import { AboutHero } from "@/components/about/AboutHero";
import { SeeBeforePay } from "@/components/about/SeeBeforePay";
import { Team } from "@/components/about/Team";
import { founderNames, studio } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: `${studio.name} (“${studio.meaning}”) is a web design and development studio founded by ${founderNames}. ${studio.description}`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <Team />
      <SeeBeforePay />
    </>
  );
}
