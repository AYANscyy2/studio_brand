import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { Reveal, ScrubText, Stagger } from "@/components/motion";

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
