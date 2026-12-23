import { Container } from "@/components/Container";
import { Reveal, RevealText } from "@/components/motion";
import { Paper } from "@/components/Paper";
import { Section } from "@/components/Section";
import { about } from "@/content/site";

/**
 * "You see it before you pay.": the free concept and the payment terms as a
 * bill, with three short promises. Phones: heading, bill, points. From lg:
 * heading and points on the left (points at the bottom, level with the
 * bill's foot), the bill on the right. One DOM order, placed by grid areas.
 */
export function SeeBeforePay() {
  const { title, body, bill, points } = about.promise;

  return (
    <Section
      aria-labelledby="promise-title"
      spacing="none"
      className="bg-ivory-deep pt-[4.75rem] pb-[4.75rem] lg:pt-[7.25rem] lg:pb-[7.25rem]"
    >
      <Container className="grid gap-y-9 lg:grid-cols-[minmax(0,1fr)_30rem] lg:grid-rows-[auto_1fr] lg:gap-x-[clamp(3rem,6.7vw,6rem)] lg:gap-y-[4rem] lg:[grid-template-areas:'intro_bill'_'points_bill']">
        <div className="lg:[grid-area:intro]">
          <RevealText
            as="h2"
            id="promise-title"
            className="text-[clamp(2.5rem,12.8vw,3.125rem)] leading-none font-semibold tracking-[-0.05em] md:text-7xl lg:text-[clamp(4rem,6.1vw,5.5rem)] lg:leading-[0.98] lg:tracking-[-0.055em]"
          >
            {title}
          </RevealText>
          <p className="mt-5 max-w-[36.25rem] text-lg text-ink/70 lg:mt-[30px] lg:text-xl">{body}</p>
        </div>

        <Reveal variant="image" className="max-w-[30rem] lg:[grid-area:bill]">
          <Paper tone="bill" paperClassName="px-6 pt-6 pb-8 lg:px-10 lg:pt-10 lg:pb-[3rem]">
            <h3 id="bill-title" className="text-[26px] tracking-[-0.03em] lg:text-[30px]">
              {bill.title}
            </h3>
            <dl aria-labelledby="bill-title" className="mt-[18px] border-y border-dashed border-ink py-2.5">
              {bill.rows.map((row) => (
                <div key={row.label} className="flex justify-between gap-4 py-[11px] leading-[1.35] lg:text-[17px]">
                  <dt>{row.label}</dt>
                  <dd className="font-semibold whitespace-nowrap">{row.value}</dd>
                </div>
              ))}
            </dl>
            <dl className="mt-5 flex items-baseline justify-between gap-4">
              <dt className="font-semibold lg:text-[17px]">{bill.total.label}</dt>
              <dd className="font-display text-[34px] leading-none font-semibold tracking-[-0.035em] lg:text-[38px]">
                {bill.total.value}
              </dd>
            </dl>
          </Paper>
        </Reveal>

        <ul className="mt-3 grid gap-7 lg:mt-0 lg:grid-cols-3 lg:self-end lg:[grid-area:points]">
          {points.map((point) => (
            <li key={point.title}>
              <h3 className="text-2xl tracking-[-0.03em] lg:min-h-[2.4em] lg:text-[22px] lg:leading-[1.2] lg:tracking-[-0.025em]">
                {point.title}
              </h3>
              <p className="mt-2 text-ink/70 lg:mt-2.5">{point.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
