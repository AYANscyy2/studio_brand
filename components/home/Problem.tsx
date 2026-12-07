import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { LoopVideo, Reveal, ScrubText, Stagger } from "@/components/motion";
import { videos } from "@/content/videos";

const points = [
  {
    title: "Your customers wait",
    body: "Every order starts with a DM and a wait for your reply. Some customers don’t wait.",
  },
  {
    title: "There’s nothing to check out",
    body: "Prices, sizes and payment all happen in chat, one message at a time.",
  },
  {
    title: "New customers hold back",
    body: "Someone who has just found you has no store to browse and no checkout to trust.",
  },
];

export function Problem() {
  return (
    <Section aria-labelledby="problem-title">
      <Container>
        <div className="grid gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end md:gap-12 lg:gap-16">
          <div>
            <Reveal
              as="span"
              className="block text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase"
            >
              The problem
            </Reveal>
            {/* Words brighten as you scroll (the old Craft heading). */}
            <ScrubText
              id="problem-title"
              className="mt-5 max-w-5xl text-[clamp(2.5rem,7vw,6rem)] leading-[1] tracking-[-0.04em]"
            >
              &ldquo;DM for price&rdquo; loses you customers.
            </ScrubText>
          </div>

          {/* The "DM for price" shutter rolls up on a stocked shop. Always the
              tall cut: its shop is centred in the upper half, which fits this
              box (the wide cut's shop hugs the right edge). Pause button at
              the top: the WhatsApp button covers bottom-right on phones. */}
          <Reveal variant="image" className="overflow-hidden rounded-[2rem] bg-ink">
            <LoopVideo
              video={videos.dukaan}
              tallQuery="all"
              className="aspect-[4/5] md:aspect-square"
              objectClassName="object-[50%_10%]"
              controlClassName="top-4 right-4"
            />
          </Reveal>
        </div>

        <Stagger as="ol" className="mt-12 grid gap-8 md:mt-20 md:grid-cols-3 md:gap-10">
          {points.map((point, i) => (
            <li key={point.title} className="border-t border-ink/15 pt-5">
              <span className="font-display text-sm font-semibold text-ink/70">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 text-xl md:text-2xl">{point.title}</h3>
              <p className="mt-2 text-ink/75">{point.body}</p>
            </li>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}
