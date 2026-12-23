import type { ReactNode } from "react";
import { Container } from "@/components/Container";
import { HERO_PRESET, Reveal, RevealSequence, RevealText } from "@/components/motion";
import { NightSky } from "@/components/night/NightSky";
import { contact, contactPage, socials } from "@/content/site";
import { OrderSlip } from "./OrderSlip";

type Row = { label: string; value: ReactNode; href: string; cursor: string; external: boolean };

const [emailUser, emailDomain] = contact.email.split("@");

const rows: Row[] = [
  {
    label: contactPage.rows.whatsapp,
    value: contact.whatsapp.display,
    href: contact.whatsapp.urlWithMessage,
    cursor: "CHAT",
    external: true,
  },
  {
    label: contactPage.rows.email,
    // Lets the address wrap after the "@" on the narrowest phones.
    value: (
      <>
        {emailUser}@<wbr />
        {emailDomain}
      </>
    ),
    href: `mailto:${contact.email}`,
    cursor: "EMAIL",
    external: false,
  },
  {
    label: contactPage.rows.instagram,
    value: socials.instagram.handle,
    href: socials.instagram.url,
    cursor: "FOLLOW",
    external: true,
  },
];

const introClass = "mt-5 max-w-[25rem] text-lg text-pretty text-ivory/80 md:text-xl xl:mt-[30px]";

/**
 * /contact's opening: the night sky, "Let's talk.", the three ways to reach
 * us as rows, and the order slip with the form.
 * Phones, tablets and small laptops (below xl): heading, intro, rows, then
 * the slip (at most 40rem wide). Side by side, the slip would cover the
 * heading between 1024 and 1280.
 * From xl: heading and intro at the top left, the rows at the bottom left,
 * the slip on the right, hanging from just under the navbar. The heading's
 * column is never narrower than the heading (it doesn't wrap), so the slip
 * gives way instead; its labels sit above the fields until it has room for
 * the label column (Input "line").
 *
 * data-ink-hero: the navbar is see-through over it. No ScrollFog: a form
 * shouldn't stick or sink into fog while someone types.
 */
export function ContactHero() {
  return (
    <RevealSequence
      as="section"
      trigger="loader"
      delay={HERO_PRESET.delay}
      aria-labelledby="contact-title"
      data-ink-hero
      className="relative isolate flex min-h-first-screen bg-ink text-ivory"
    >
      <NightSky className="[--glow:520px_700px_at_50%_64%] xl:[--glow:900px_760px_at_71%_46%]" />

      <Container className="grid pb-[4rem] xl:grid-cols-[minmax(max-content,1fr)_minmax(0,40rem)] xl:gap-x-[4vw] xl:pb-11">
        <div className="flex flex-col pt-[calc(var(--spacing-nav)+2.75rem)] xl:justify-between xl:gap-[3rem] xl:pt-[calc(var(--spacing-nav)+3.5rem)]">
          <div>
            <RevealText
              as="h1"
              id="contact-title"
              split="words"
              {...HERO_PRESET.heading}
              className="text-[clamp(3.5rem,19.5vw,4.75rem)] leading-none font-semibold tracking-[-0.05em] whitespace-nowrap md:text-[6rem] xl:text-[clamp(5rem,8.6vw,7.75rem)]"
            >
              Let’s{" "}
              {/* nowrap keeps the full stop with its word once SplitText splits them. */}
              <span className="whitespace-nowrap">
                {/* The page's one Fraunces accent word. wine-light: 6.2:1 on ink. */}
                <span className="font-serif font-normal tracking-[-0.03em] text-wine-light italic">talk</span>.
              </span>
            </RevealText>
            {/* The rows come before the slip below xl; from xl the slip is beside them, on the right. */}
            <RevealText as="p" split="lines" {...HERO_PRESET.intro} className={`${introClass} xl:hidden`}>
              {contactPage.intro.narrow}
            </RevealText>
            <RevealText as="p" split="lines" {...HERO_PRESET.intro} className={`${introClass} max-xl:hidden`}>
              {contactPage.intro.wide}
            </RevealText>
          </div>

          <Reveal {...HERO_PRESET.actions} className="mt-[26px] md:max-w-[40rem] xl:mt-0 xl:max-w-[29.375rem]">
            <ul className="border-b border-ivory/20 xl:border-b-0">
              {rows.map((row) => (
                <li key={row.label}>
                  <a
                    href={row.href}
                    data-cursor={row.cursor}
                    {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex min-h-[58px] items-center justify-between gap-4 border-t border-ivory/20 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory xl:grid xl:min-h-[68px] xl:grid-cols-[120px_minmax(0,1fr)]"
                  >
                    <span className="text-ivory/70">{row.label}</span>
                    <span className="pt-1 text-right font-display text-lg font-medium tracking-[-0.02em] transition-colors duration-300 group-hover:text-wine-light md:text-xl xl:text-left xl:text-[25px]">
                      {row.value}
                      {row.external && <span className="sr-only"> (opens in a new tab)</span>}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Hangs from the navbar's bottom edge. */}
        <div className="mt-11 xl:mt-0 xl:pt-(--spacing-nav)">
          <OrderSlip className="max-w-[40rem]" />
        </div>
      </Container>
    </RevealSequence>
  );
}
