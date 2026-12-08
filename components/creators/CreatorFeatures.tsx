import { CalendarCheck, Inbox, Link2, Mail, Presentation, ShoppingBag } from "lucide-react";
import { Container } from "@/components/Container";
import { FeatureCards } from "@/components/FeatureCards";
import { Reveal } from "@/components/motion";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { bundled, creatorFeatures, creatorPackages, type CreatorFeature } from "@/content/site";
import { formatList } from "@/lib/format";

const icons: Record<CreatorFeature["id"], typeof Mail> = {
  "media-kit": Presentation,
  "link-in-bio": Link2,
  enquiries: Inbox,
  "email-list": Mail,
  sell: ShoppingBag,
  calls: CalendarCheck,
};

const store = creatorPackages.find((pkg) => pkg.id === "creator-store");

/** "What you get" for creators: the same layout as the home page's. */
export function CreatorFeatures() {
  return (
    <Section aria-labelledby="creator-features-title">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-[calc(var(--spacing-nav)+2rem)] lg:self-start">
          <SectionIntro
            id="creator-features-title"
            eyebrow="What you get"
            title="Everything your bio link can’t do."
            intro="One site for brand deals, your links and your list. On Creator Store, it sells for you too."
          />
          <Reveal className="mt-8">
            <p className="max-w-md border-l-2 border-wine pl-4 text-ink/75">
              Both packages include {formatList(bundled)}.
            </p>
          </Reveal>
        </div>

        <FeatureCards
          items={creatorFeatures.map((feature) => ({
            ...feature,
            icon: icons[feature.id],
            badge: feature.storeOnly ? store?.name : undefined,
          }))}
        />
      </Container>
    </Section>
  );
}
