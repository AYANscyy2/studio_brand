import Link from "next/link";
import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Logo } from "@/components/Logo";
import { contact, footerCta, nav, socials, studio } from "@/content/site";
import { cn } from "@/lib/utils";
import { CurrentYear } from "./CurrentYear";
import { Eclipse } from "./Eclipse";
import { FooterConceptLink } from "./FooterConceptLink";
import { FooterScene } from "./FooterScene";
import { WhatsAppIcon } from "./WhatsAppButton";

const linkClass =
  "flex min-h-11 items-center rounded-sm transition-colors duration-300 hover:text-wine-light " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * The one ending on every page (the 404 too): a dark moon with a ring of
 * gold and rose light rises over a glowing horizon. The call to action sits
 * inside the moon; the links sit on the dark floor below, over a faint
 * reflection of the sky (from lg). Sizes: .footer-scene in globals.css;
 * motion: FooterScene.
 */
export function Footer() {
  const pages = [...nav.links, ...nav.secondary];
  const terms = nav.legal;

  return (
    <FooterScene className="relative isolate overflow-hidden bg-ink text-ivory">
      {/* Sky */}
      <div data-footer-sky className="footer-sky relative h-(--sky-h) overflow-hidden">
        <Eclipse />
        {/* Centred in the moon on show: from the ring's top down to the horizon. */}
        <div data-footer-cta className="absolute inset-x-5 top-[calc(var(--moon-y)_-_var(--moon-r))] bottom-0 flex flex-col items-center justify-center gap-6 pb-4 text-center lg:gap-[30px]">
          <Link
            href="/"
            data-cta-item
            aria-label={`${studio.name}, home`}
            className="inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory"
          >
            {/* 116px wide on phones, 132px from lg (the wordmark is 2.64:1, 1.5em tall). */}
            <Logo tone="ivory" decorative className="-m-[0.55em] text-[29.3px] lg:text-[33.4px]" />
          </Link>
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
      <Container className="relative pt-9 pb-[max(2rem,env(safe-area-inset-bottom))] lg:flex lg:min-h-[max(190px,calc(100svh_-_var(--sky-h)))] lg:items-end lg:px-[5rem] lg:pt-0">
        <div className="flex flex-col gap-[22px] font-semibold md:grid md:grid-cols-2 md:gap-x-10 lg:flex lg:w-full lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-x-10 lg:gap-y-0 lg:text-[15px] lg:font-medium">
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-4 lg:flex lg:gap-[26px]">
              {pages.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
              {/* Phones: Terms sits with the pages; from lg it's at the far right. */}
              {terms.map((link) => (
                <li key={link.href} className="lg:hidden">
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="flex flex-col border-t border-ivory/15 pt-3.5 font-medium md:border-0 md:pt-0 lg:flex-row lg:gap-[26px]">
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

          <div className="flex items-center gap-[26px] text-sm font-medium text-ivory/70 md:col-span-2 lg:text-[15px]">
            <p>
              © <CurrentYear buildYear={new Date().getFullYear()} /> {studio.name}
            </p>
            {terms.map((link) => (
              <Link key={link.href} href={link.href} className={cn(linkClass, "max-lg:hidden")}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </FooterScene>
  );
}
