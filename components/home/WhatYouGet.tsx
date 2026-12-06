import { BellRing, CreditCard, LayoutGrid, MessageCircle, ShoppingBag, SwatchBook } from "lucide-react";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal, Stagger } from "@/components/motion";
import { bundled, features, type Feature } from "@/content/site";
import { formatList } from "@/lib/format";

const icons: Record<Feature["id"], typeof LayoutGrid> = {
  products: LayoutGrid,
  variants: SwatchBook,
  bag: ShoppingBag,
  checkout: CreditCard,
  whatsapp: MessageCircle,
  alerts: BellRing,
};

export function WhatYouGet() {
  return (
    <Section aria-labelledby="features-title">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        {/* Desktop: the intro stays in view while the cards scroll past
            (the old pinned header, done with CSS; nothing pins on mobile). */}
        <div className="lg:sticky lg:top-[calc(var(--spacing-nav)+2rem)] lg:self-start">
          <SectionIntro
            id="features-title"
            eyebrow="What you get"
            title="From your feed to a real checkout."
            intro="Your products move from Instagram into a store where customers can browse, choose and pay on their own."
          />
          <Reveal className="mt-8">
            <p className="max-w-md border-l-2 border-wine pl-4 text-ink/75">
              Every package includes {formatList(bundled)}.
            </p>
          </Reveal>
        </div>

        <Stagger as="ul" variant="card" className="grid gap-4 sm:grid-cols-2 md:gap-5">
          {features.map((feature) => {
            const Icon = icons[feature.id];
            return (
              <li key={feature.id} className="flex flex-col gap-4 rounded-3xl bg-ink/[0.04] p-6 md:p-8">
                <Icon aria-hidden="true" strokeWidth={1.5} className="size-7 text-wine" />
                <h3 className="text-xl md:text-2xl">{feature.title}</h3>
                <p className="text-ink/75">{feature.body}</p>
              </li>
            );
          })}
        </Stagger>
      </Container>
    </Section>
  );
}
