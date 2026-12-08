import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactTiles } from "@/components/contact/ContactTiles";
import { Container } from "@/components/Container";
import { Reveal } from "@/components/motion";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { contact, nav, socials } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { videos } from "@/content/videos";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: `WhatsApp ${contact.whatsapp.display}, email ${contact.email}, Instagram ${socials.instagram.handle}, or send a message.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <PageHero
        id="contact-title"
        video={videos.contact}
        eyebrow="Contact"
        title={
          <>
            Let’s{" "}
            {/* nowrap keeps the full stop with its word once SplitText splits them. */}
            <span className="whitespace-nowrap">
              {/* The page's one Fraunces accent word. wine-light: 6.2:1 on ink. */}
              <span className="font-serif font-light text-wine-light italic">talk</span>.
            </span>
          </>
        }
        intro="Tell us about your brand and what you need, on WhatsApp, by email, or with the form below."
      />

      <Section aria-label="Ways to reach us">
        <Container>
          <ContactTiles />
        </Container>
      </Section>

      {/* No FinalCta: every way to reach us is already on this page. */}
      <Section aria-labelledby="message-title" className="pt-0 md:pt-0">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div className="flex flex-col gap-6">
            <SectionIntro
              id="message-title"
              eyebrow="Message"
              title="Or send a message."
              intro="Leave your details and we’ll get back to you."
            />
            <Reveal>
              <p className="text-ink/75">
                Want to see your store first?{" "}
                <Link
                  href={nav.cta.href}
                  className="font-semibold text-wine underline decoration-wine/40 underline-offset-4 transition-colors duration-300 hover:decoration-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {nav.cta.label}
                </Link>
                .
              </p>
            </Reveal>
          </div>
          <ContactForm />
        </Container>
      </Section>
    </>
  );
}
