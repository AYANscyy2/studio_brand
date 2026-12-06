import Image from "next/image";
import Link from "next/link";
import { Reveal, RevealText, Stagger } from "@/components/motion";
import { clients, type Client } from "@/content/site";

// Header copy is unchanged until Phase 2 rewrites this section. Data now comes
// from the real clients in content/site.ts. Screenshot blocks render only once
// Ayan has sent screenshots (TODO(ayan) in content/site.ts).

const host = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");
const number = (i: number) => String(i + 1).padStart(2, "0");

function Screenshot({ client, className }: { client: Client; className: string }) {
  const src = client.screenshots[0];
  if (!src) return null;
  return (
    <Reveal variant="image" className={`relative w-full rounded-3xl overflow-hidden bg-surface-container-low ${className}`}>
      <Image
        src={src}
        alt={`${client.name} website`}
        fill
        className="object-cover transition-transform duration-1000 group-hover:scale-105"
      />
    </Reveal>
  );
}

export const Works = () => {
  const featured = clients.filter((c) => c.lead);
  const others = clients.filter((c) => !c.lead);

  return (
    <section className="w-full bg-ivory py-24 md:py-40 px-6 md:px-20 flex flex-col items-center">
      <div className="w-full flex flex-col gap-16 md:gap-24">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 md:gap-12">
          <RevealText
            as="h2"
            split="words"
            className="text-[clamp(2.5rem,8vw,7rem)] font-display font-black tracking-tighter text-ink uppercase leading-none"
          >
            Selected<br />Works
          </RevealText>
          <RevealText
            as="p"
            split="lines"
            className="text-base md:text-xl font-body text-ink/70 max-w-[400px] leading-relaxed"
          >
            A curation of our latest digital products, focusing on architectural precision and cinematic storytelling across design and code.
          </RevealText>
        </div>

        {/* Featured (lead case study) */}
        {featured.map((client) => (
          <Link href="/work" key={client.slug} className="flex flex-col gap-12 group" data-cursor="VIEW WORK">
            <Screenshot client={client} className="aspect-video" />

            <Stagger className="flex flex-col md:flex-row justify-between items-start gap-8 md:gap-12">
              <div className="flex flex-col gap-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-ink/70">
                  {number(clients.indexOf(client))} / {client.summary}
                </span>
                <RevealText
                  as="h3"
                  split="words"
                  duration={1.0}
                  stagger={0.055}
                  start="top 85%"
                  className="text-4xl md:text-6xl lg:text-7xl font-display font-black tracking-tight text-ink uppercase group-hover:text-wine transition-colors duration-500"
                >
                  {client.name}
                </RevealText>
              </div>

              <span className="mt-2 text-[10px] font-bold uppercase tracking-widest text-ink/70">
                {host(client.url)}
              </span>
            </Stagger>
          </Link>
        ))}

        {/* Other clients */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-24 mt-12">
          {others.map((client) => (
            <Link href="/work" key={client.slug} className="flex flex-col gap-8 group" data-cursor="VIEW WORK">
              <Screenshot client={client} className="aspect-4/3" />

              <div className="flex flex-col gap-4">
                <Reveal from={{ opacity: 0, y: 12 }} duration={0.7} delay={0.25} start="top 85%">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-ink/70">
                    {number(clients.indexOf(client))} / {client.summary}
                  </span>
                </Reveal>
                <div className="flex justify-between items-end gap-6">
                  <RevealText
                    as="h3"
                    split="words"
                    duration={0.9}
                    stagger={0.055}
                    delay={0.15}
                    start="top 85%"
                    className="text-3xl md:text-4xl font-display font-black tracking-tight text-ink uppercase group-hover:text-wine transition-colors duration-500"
                  >
                    {client.name}
                  </RevealText>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-ink/70 mb-1">
                    {host(client.url)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
};
