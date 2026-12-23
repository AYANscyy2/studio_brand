import Link from "next/link";
import { Button } from "@/components/Button";
import { contact, footerCta, nav, socials, studio } from "@/content/site";
import { cn } from "@/lib/utils";
import { CurrentYear } from "./CurrentYear";
import { Eclipse } from "./Eclipse";
import { FooterConceptLink } from "./FooterConceptLink";
import { FooterName } from "./FooterName";
import { FooterScene } from "./FooterScene";
import { WhatsAppIcon } from "./WhatsAppButton";

const linkClass =
  "flex min-h-11 items-center rounded-sm transition-colors duration-300 hover:text-wine-light " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * The one ending on every page (the 404 too): a dark moon with a ring of
 * gold and rose light rises over a glowing horizon, the call to action
 * inside it. Below the horizon: the links, then a giant "d2a" lit by the
 * moon, bright at the top and fading into the dark (cut off by the bottom
 * of the page from 768), over a faint reflection of the sky (from lg).
 * Sizes: .footer-scene in globals.css; motion: FooterScene (the name stays
 * still).
 */
export function Footer() {
  const pages = [...nav.links, ...nav.secondary];
  const terms = nav.legal;

  return (
    <FooterScene className="relative isolate overflow-hidden bg-ink text-ivory">
      {/* Sky */}
      <div data-footer-sky className="footer-sky relative h-(--sky-h) overflow-hidden">
        <Eclipse />
        {/* Centred in the moon on show (from the ring's top down to the horizon),
            a little above the middle: 1440×900 the headline starts 296px
            down the sky, 390 at 222px. */}
        <div data-footer-cta className="absolute inset-x-5 top-[calc(var(--moon-y)_-_var(--moon-r))] bottom-0 flex flex-col items-center justify-center gap-7 pb-3 text-center lg:gap-[34px] lg:pb-0">
          {/* Each line rises through its own mask (FooterScene); the padding keeps the descenders in it. */}
          <h2 className="text-(length:--cta-size) leading-none font-semibold tracking-[-0.04em]">
            {footerCta.title.map((line, i) => (
              <span key={line} className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
                <span data-cta-line className="block">
                  {line}
                </span>
                {i < footerCta.title.length - 1 && " "}
              </span>
            ))}
          </h2>
          <div data-cta-buttons className="flex w-70 flex-col gap-3 sm:w-auto sm:flex-row">
            <FooterConceptLink />
            <Button href={contact.whatsapp.urlWithMessage} {...external} variant="secondary" tone="ivory">
              <WhatsAppIcon className="size-5" />
              {footerCta.whatsappLabel}
            </Button>
          </div>
        </div>
      </div>

      {/* Moonlight on the floor, from the horizon down: under the reflection and the text. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-(--sky-h) bottom-0 bg-radial-[ellipse_110%_70%_at_50%_0%] from-wine/26 to-transparent lg:bg-radial-[ellipse_60%_74%_at_50%_0%]"
      />

      {/* The sky's reflection on the floor, from lg. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-(--sky-h) hidden h-[190px] overflow-hidden mask-[linear-gradient(rgb(0_0_0/0.5),transparent_92%)] lg:block"
      >
        <div className="footer-sky absolute inset-x-0 top-0 h-(--sky-h) -scale-y-100 blur-[5px]">
          <Eclipse />
        </div>
      </div>

      {/* Horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[calc(var(--sky-h)_-_1px)] h-0.5 bg-[linear-gradient(90deg,transparent,var(--color-wine-light)_14%,var(--color-sand)_50%,var(--color-wine-light)_86%,transparent)]"
      />

      {/* Floor */}
      <div className="relative">
        {/* Links. Phones: pages + Terms in two columns, a line, the contacts.
            768–1023: pages | contacts. From lg one row (66px under the
            horizon at 1440), 15px text 1024–1279 so it stays on one line. */}
        <div className="px-6 pt-8 md:px-10 lg:px-[48px] lg:pt-14 xl:px-[80px]">
          <div className="flex flex-col gap-[18px] font-semibold md:grid md:grid-cols-2 md:gap-x-10 lg:flex lg:flex-row lg:items-center lg:justify-between lg:text-[15px] xl:text-lg">
            <nav aria-label="Footer">
              <ul className="grid grid-cols-2 gap-x-4 lg:flex lg:gap-5 xl:gap-8">
                {pages.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
                {/* Below lg Terms sits with the pages; from lg it's bottom right. */}
                {terms.map((link) => (
                  <li key={link.href} className="lg:hidden">
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <ul className="flex flex-col border-t border-wine-light/30 pt-3.5 md:border-0 md:pt-0 lg:flex-row lg:gap-5 xl:gap-8">
              <li>
                <a href={`mailto:${contact.email}`} className={linkClass}>
                  {contact.email}
                </a>
              </li>
              <li>
                <a
                  href={contact.whatsapp.urlWithMessage}
                  {...external}
                  aria-label={`WhatsApp ${contact.whatsapp.display}`}
                  className={linkClass}
                >
                  {contact.whatsapp.display}
                </a>
              </li>
              <li>
                <a
                  href={socials.instagram.url}
                  {...external}
                  aria-label={`Instagram ${socials.instagram.handle}`}
                  className={linkClass}
                >
                  {socials.instagram.handle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* The name. Phones: the whole letters, 12px from each side, 35px
            under the contacts. From 768 the footer ends at 79% of its height
            (this box), so the bottom of the letters is cut off (whole, it
            made tablets two screens tall); from lg 40px from each side (at
            most 1840px), its top 174px under the horizon. The link covers the part on show above the last row, so
            its focus ring is never cut off; the letters run on below it. */}
        <div className="relative mx-auto mt-[35px] mb-[5px] aspect-[675/389] w-[calc(100%_-_24px)] md:mb-0 md:aspect-[675/307.31] lg:mt-[74px] lg:w-[calc(100%_-_80px)] lg:max-w-[1840px]">
          <Link
            href="/"
            aria-label={`${studio.name}, home`}
            className="absolute inset-x-0 top-0 bottom-12 block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory md:bottom-16 lg:bottom-[4.5rem]"
          >
            <FooterName className="absolute inset-x-0 top-0" />
          </Link>
        </div>
      </div>

      {/* Fade to Ink at the bottom: over the letters, under the last row. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[84px] bg-linear-to-b from-transparent to-ink to-74% lg:h-[130px] lg:to-78%"
      />

      {/* Last row: © (and Terms from lg), over the faded letters. */}
      <div className="absolute inset-x-6 bottom-[18px] flex items-center justify-between text-sm font-medium text-ivory/70 md:inset-x-10 lg:inset-x-[48px] lg:bottom-3 lg:text-[15px] xl:inset-x-[80px]">
        <p>
          © <CurrentYear buildYear={new Date().getFullYear()} /> {studio.name}
        </p>
        {terms.map((link) => (
          <Link key={link.href} href={link.href} className={cn(linkClass, "max-lg:hidden")}>
            {link.label}
          </Link>
        ))}
      </div>
    </FooterScene>
  );
}
