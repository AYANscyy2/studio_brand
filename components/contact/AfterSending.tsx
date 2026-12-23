import { Container } from "@/components/Container";
import { RevealText } from "@/components/motion";
import { Section } from "@/components/Section";
import { contactPage } from "@/content/site";

/** "What happens after you send it.": three steps, no promised reply time. */
export function AfterSending() {
  const { title, steps } = contactPage.after;

  return (
    <Section
      aria-labelledby="after-title"
      spacing="none"
      className="pt-[4.75rem] pb-[4.75rem] lg:pt-[7.25rem] lg:pb-[7.25rem]"
    >
      <Container className="grid gap-8 lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] lg:gap-[clamp(3rem,6.7vw,6rem)]">
        <RevealText
          as="h2"
          id="after-title"
          className="max-w-[26rem] text-balance text-[clamp(2.25rem,11.3vw,2.75rem)] leading-[1.02] font-semibold tracking-[-0.05em] md:text-6xl lg:max-w-none lg:text-[4rem] lg:leading-none"
        >
          {title}
        </RevealText>

        <ol>
          {steps.map((step) => (
            <li
              key={step.title}
              className="border-t border-ink/15 pt-[22px] pb-6 lg:grid lg:min-h-[8.25rem] lg:grid-cols-[minmax(0,18.75rem)_minmax(0,1fr)] lg:items-center lg:gap-6 lg:py-6"
            >
              <h3 className="text-[25px] tracking-[-0.035em] lg:text-[28px] lg:leading-[1.1]">{step.title}</h3>
              <p className="mt-1.5 text-ink/70 lg:mt-0 lg:text-[17px]">{step.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
