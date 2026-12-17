import type { Metadata } from "next";
import { BrandVideo } from "@/components/about/BrandVideo";
import { Founder } from "@/components/about/Founder";
import { HowWeWork } from "@/components/about/HowWeWork";
import { NameMeaning } from "@/components/about/NameMeaning";
import { Button } from "@/components/Button";
import { ClientStrip } from "@/components/home/ClientStrip";
import { FinalCta } from "@/components/home/FinalCta";
import { Offer } from "@/components/offer/Offer";
import { PageHero } from "@/components/PageHero";
import { about, studio } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { videos } from "@/content/videos";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: `${studio.name} (“${studio.meaning}”) is a web design and development studio founded by ${studio.founder} and ${studio.cofounder}. ${studio.description}`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        id="about-title"
        video={videos.about}
        eyebrow="About"
        title={
          <>
            Dream to{" "}
            {/* nowrap keeps the full stop with its word once SplitText splits them. */}
            <span className="whitespace-nowrap">
              {/* The page's one Fraunces accent word. wine-light: 6.2:1 on ink. */}
              <span className="font-serif font-light text-wine-light italic">action</span>.
            </span>
          </>
        }
        intro={studio.description}
      >
        <Button href="/work" variant="secondary" tone="ivory">
          See our work
        </Button>
      </PageHero>

      <NameMeaning />
      <Founder />
      {about.video && <BrandVideo video={about.video} />}
      <HowWeWork />
      <ClientStrip className="pt-0 md:pt-0" />
      <FinalCta />
      <Offer trigger={{ on: "scroll" }} />
    </>
  );
}
