import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { Reveal, ScrubText, Stagger } from "@/components/motion";
import { ProblemSlider } from "./ProblemSlider";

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
        {/* Words brighten as you scroll (the old Craft heading). Three lines
            on phones, one from lg. */}
        <ScrubText
          id="problem-title"
          className="mt-5 text-[2.6rem] leading-[1.04] tracking-[-0.035em] md:text-[3.25rem] lg:text-[min(4.4vw,4rem)]"
        >
          &ldquo;DM for price&rdquo; loses you customers.
        </ScrubText>

        {/* The same photo as a feed full of DMs and as a product page, through the five niches. */}
        <ProblemSlider />

        <Stagger as="ol" className="mt-10 grid gap-8 md:mt-11 md:grid-cols-3 md:gap-10">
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
