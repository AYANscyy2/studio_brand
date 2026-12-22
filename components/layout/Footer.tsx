import Link from "next/link";
import { Container } from "@/components/Container";
import { Logo } from "@/components/Logo";
import { Reveal, Stagger } from "@/components/motion";
import { contact, nav, socials, studio } from "@/content/site";
import { CurrentYear } from "./CurrentYear";

const linkBase =
  "transition-colors duration-300 hover:text-wine-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory";
const linkClass = `${linkBase} font-semibold text-ivory`;
const labelClass = "text-xs font-semibold uppercase tracking-[0.2em] text-ivory/60";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-ink text-ivory">
      {/* Same palette as the final CTA's receipt video: ink with a soft wine
          glow. It sits top-right so it reads as the CTA's glow carrying on
          below it, plus a fainter one bottom-left so the base isn't flat. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-radial-[ellipse_70%_80%_at_80%_0%] from-wine/30 via-wine/8 via-45% to-transparent to-75%"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-radial-[ellipse_60%_70%_at_0%_100%] from-wine/10 to-transparent to-70%"
      />
      {/* Extra bottom room on mobile so the floating WhatsApp button doesn't sit on the last row. */}
      <Container className="pt-16 pb-28 md:pt-24 md:pb-10">
        <div className="grid gap-14 md:grid-cols-[1.5fr_1fr_1fr] md:gap-10">
          <Reveal>
            <Link
              href="/"
              aria-label="d2a Studio, home"
              className="inline-block rounded-sm focus-visible:outline-2 focus-visible:outline-ivory"
            >
              <Logo tone="ivory" className="-mt-[0.55em] -ml-[0.55em] text-5xl md:text-6xl" />
            </Link>
            <p className="mt-4 max-w-sm text-ivory/75">{studio.description}</p>
          </Reveal>

          <Stagger className="flex flex-col items-start gap-4">
            <p className={labelClass}>Talk to us</p>
            <a href={`mailto:${contact.email}`} className={linkClass}>
              {contact.email}
            </a>
            <a href={contact.whatsapp.urlWithMessage} {...external} className={linkClass}>
              WhatsApp <span className="font-normal text-ivory/75">{contact.whatsapp.display}</span>
            </a>
            <a href={socials.instagram.url} {...external} className={linkClass}>
              Instagram <span className="font-normal text-ivory/75">{socials.instagram.handle}</span>
            </a>
          </Stagger>

          <nav aria-label="Footer">
            <Stagger className="flex flex-col items-start gap-4">
              <p className={labelClass}>Pages</p>
              {[...nav.links, nav.cta, ...nav.secondary].map((link) => (
                <Link key={link.href} href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              ))}
            </Stagger>
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-ivory/15 pt-6 text-sm text-ivory/60 sm:flex-row sm:items-center sm:justify-between md:mt-24">
          <p>
            © <CurrentYear buildYear={new Date().getFullYear()} /> {studio.name}
          </p>
          <ul className="flex gap-6">
            {nav.legal.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkBase}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
