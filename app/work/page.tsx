import type { Metadata } from "next";
import { RevealText, Stagger } from "@/components/motion";
import { clients } from "@/content/site";

export const metadata: Metadata = {
  title: "Work",
  description: `Sites we've built for ${new Intl.ListFormat("en-IN", { type: "conjunction" }).format(clients.map((c) => c.name))}.`,
};

// Placeholder until Phase 3 builds the real /work grid and case studies.
export default function WorkPage() {
  return (
    <section className="w-full min-h-screen bg-ivory text-ink pt-40 pb-24 md:pt-56 md:pb-40 px-6 md:px-20">
      <RevealText
        as="h1"
        split="words"
        className="text-[clamp(2.5rem,8vw,7rem)] font-display font-black tracking-tighter uppercase leading-none"
      >
        Our work
      </RevealText>

      <Stagger as="ul" className="mt-16 md:mt-24 flex flex-col border-t border-ink/10">
        {clients.map((client) => (
          <li key={client.slug} className="border-b border-ink/10">
            <a
              href={client.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col md:flex-row md:items-baseline justify-between gap-2 md:gap-12 py-8 md:py-10"
              data-cursor="VISIT"
            >
              <span className="text-3xl md:text-5xl font-display font-black tracking-tight uppercase group-hover:text-wine transition-colors duration-500">
                {client.name}
              </span>
              <span className="text-base md:text-lg text-ink/70 md:max-w-[460px]">
                {client.summary}
              </span>
            </a>
          </li>
        ))}
      </Stagger>
    </section>
  );
}
