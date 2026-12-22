import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { WhatsAppIcon } from "@/components/layout/WhatsAppButton";
import { LoopVideo, Reveal, RevealText } from "@/components/motion";
import { contact, nav } from "@/content/site";
import { videos } from "@/content/videos";

export function FinalCta() {
  return (
    <Section
      tone="ink"
      aria-labelledby="cta-title"
      className="relative isolate overflow-hidden max-lg:pt-0"
    >
      {/* Order slips printing for "yourbrand". Below lg: a strip above the
          text (tall cut, printer in view), edges fading into the ink, pause
          button at the top, clear of the WhatsApp button. From lg: the whole
          band, wide cut, printer on the right. */}
      <LoopVideo
        video={videos.receipt}
        tallQuery="(max-width: 1023px)"
        className="aspect-[4/5] max-h-[30rem] w-full lg:absolute lg:inset-0 lg:aspect-auto lg:max-h-none"
        objectClassName="object-[50%_30%] lg:object-right"
        layerClassName="max-lg:[mask-image:linear-gradient(to_bottom,transparent,black_25%,black_85%,transparent)] lg:[mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
        overlayClassName="lg:bg-linear-to-r lg:from-ink/85 lg:via-ink/40 lg:via-50% lg:to-transparent lg:to-75%"
        controlClassName="top-6 right-6 md:right-10 lg:top-auto lg:right-20 lg:bottom-10"
      />

      {/* No border into the footer: the video fades out at the bottom and this
          glow is the mirror of the footer's top glow (same width and colour at
          the shared edge), so the two sections run together as one gradient. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-radial-[ellipse_70%_60%_at_80%_100%] from-wine/30 via-wine/8 via-45% to-transparent to-75%"
      />

      <Container className="relative z-10 flex flex-col items-start gap-8 md:py-12">
        <RevealText
          as="h2"
          id="cta-title"
          split="words"
          className="max-w-5xl text-[clamp(2.5rem,8vw,6.5rem)] leading-[1] tracking-[-0.04em] lg:max-w-[62%]"
        >
          Ready to sell beyond the DMs?
        </RevealText>
        <RevealText as="p" split="lines" className="max-w-xl text-lg text-ivory/75 md:text-xl">
          Tell us about your brand. If it’s a good fit, we’ll design a concept homepage for you,
          free.
        </RevealText>

        <Reveal className="flex flex-wrap gap-3">
          <Button href={nav.cta.href} tone="ivory">
            {nav.cta.label}
          </Button>
          <Button
            href={contact.whatsapp.urlWithMessage}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            tone="ivory"
          >
            <WhatsAppIcon className="size-5" />
            Chat on WhatsApp
          </Button>
        </Reveal>

        <Reveal>
          <p className="text-ivory/70">
            Or email{" "}
            <a
              href={`mailto:${contact.email}`}
              className="font-semibold text-ivory underline decoration-ivory/40 underline-offset-4 transition-colors duration-300 hover:text-wine-light hover:decoration-wine-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
            >
              {contact.email}
            </a>
          </p>
        </Reveal>
      </Container>
    </Section>
  );
}
