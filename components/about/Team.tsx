import { Container } from "@/components/Container";
import { RevealText } from "@/components/motion";
import { Section } from "@/components/Section";
import { about } from "@/content/site";
import { cn } from "@/lib/utils";

/**
 * The people on your store: the three founders, and you. Names in large
 * type that scales with the screen and never wraps ("Dhrutinandan Swain"
 * fits on one line at 360 wide); from lg the role sits in a column beside.
 */
export function Team() {
  const { title, people, you } = about.team;
  const rows = [...people.map((person) => ({ ...person, isYou: false })), { ...you, isYou: true }];

  return (
    <Section aria-labelledby="team-title" spacing="none" className="pt-[4.75rem] pb-[4.75rem] lg:pt-[7.25rem] lg:pb-[7.25rem]">
      <Container>
        <RevealText
          as="h2"
          id="team-title"
          className="mb-[34px] max-w-[48rem] text-[clamp(1.75rem,9vw,2.1875rem)] leading-[1.12] font-medium tracking-[-0.04em] md:text-[2.75rem] lg:mb-[58px] lg:text-[3.25rem]"
        >
          {title.map((line, i) => (
            <span key={line} className="lg:block">
              {line}
              {i < title.length - 1 && " "}
            </span>
          ))}
        </RevealText>

        <ul className="border-b border-ink/15">
          {rows.map((person) => (
            <li
              key={person.name}
              className="border-t border-ink/15 pt-6 pb-[22px] lg:grid lg:min-h-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,23.75rem)] lg:items-center lg:gap-8 lg:py-0"
            >
              <span
                className={cn(
                  "block font-display font-semibold tracking-[-0.05em] whitespace-nowrap lg:pt-2.5",
                  person.isYou
                    ? "text-[3.625rem] leading-none text-wine lg:text-[clamp(3.5rem,5.3vw,4.75rem)] lg:leading-none"
                    : "text-[clamp(1.875rem,9.2vw,2.25rem)] leading-none md:text-5xl md:leading-none lg:text-[clamp(3.5rem,5.3vw,4.75rem)] lg:leading-none",
                )}
              >
                {person.name}
              </span>
              <span className={cn("mt-2 block lg:mt-0 lg:text-lg", person.isYou ? "text-ink" : "text-ink/70")}>
                {person.role}
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
