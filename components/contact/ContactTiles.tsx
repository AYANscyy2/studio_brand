import type { ReactNode } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { WhatsAppIcon } from "@/components/layout/WhatsAppButton";
import { Stagger } from "@/components/motion";
import { contact, socials } from "@/content/site";

/** Instagram glyph (lucide v1 has no brand icons; this is its old outline). */
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z" />
      <path d="M17.5 6.5h.01" />
    </svg>
  );
}

type Tile = {
  label: string;
  value: ReactNode;
  href: string;
  icon: ReactNode;
  cursor: string;
  external: boolean;
};

const [emailUser, emailDomain] = contact.email.split("@");

const tiles: Tile[] = [
  {
    label: "WhatsApp",
    value: contact.whatsapp.display,
    href: contact.whatsapp.urlWithMessage,
    icon: <WhatsAppIcon className="size-7" />,
    cursor: "CHAT",
    external: true,
  },
  {
    label: "Email",
    // Lets the address wrap after the "@" when the tile is narrow.
    value: (
      <>
        {emailUser}@<wbr />
        {emailDomain}
      </>
    ),
    href: `mailto:${contact.email}`,
    icon: <Mail aria-hidden="true" strokeWidth={1.75} className="size-7" />,
    cursor: "EMAIL",
    external: false,
  },
  {
    label: "Instagram",
    value: socials.instagram.handle,
    href: socials.instagram.url,
    icon: <InstagramIcon className="size-7" />,
    cursor: "FOLLOW",
    external: true,
  },
];

/** The three ways to reach us, as large tiles. */
export function ContactTiles() {
  return (
    <Stagger as="ul" variant="card" className="grid gap-4 md:gap-5 lg:grid-cols-3">
      {tiles.map((tile) => (
        <li key={tile.label}>
          <a
            href={tile.href}
            data-cursor={tile.cursor}
            {...(tile.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="group flex h-full flex-col gap-10 rounded-3xl bg-ink/[0.04] p-6 transition-colors duration-500 ease-kinetic hover:bg-ink hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:gap-16 md:p-8"
          >
            <span className="flex items-start justify-between">
              {tile.icon}
              <ArrowUpRight
                aria-hidden="true"
                className="size-6 transition-transform duration-500 ease-kinetic group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </span>
            <span className="flex flex-col gap-1">
              <span className="text-sm font-semibold tracking-[0.2em] text-ink/70 uppercase transition-colors duration-500 group-hover:text-ivory/70">
                {tile.label}
              </span>
              <span className="font-display text-2xl font-semibold tracking-[-0.02em] break-words md:text-[1.75rem]">
                {tile.value}
              </span>
              {tile.external && <span className="sr-only">(opens in a new tab)</span>}
            </span>
          </a>
        </li>
      ))}
    </Stagger>
  );
}
