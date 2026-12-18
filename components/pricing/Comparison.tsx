import { Check } from "lucide-react";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal } from "@/components/motion";
import { comparison, packages, type ComparisonCell } from "@/content/site";
import { OfferLine } from "@/components/offer/OfferLine";
import { OfferAmount } from "@/components/offer/OfferSwap";

const columns = comparison.columns.flatMap((id) => packages.filter((pkg) => pkg.id === id));

function Cell({ value }: { value: ComparisonCell | undefined }) {
  if (value === true) {
    return (
      <>
        <Check aria-hidden="true" className="mx-auto size-5 text-wine" />
        <span className="sr-only">Included</span>
      </>
    );
  }
  if (value === false || value === undefined) {
    return (
      <>
        <span aria-hidden="true" className="text-ink/45">
          —
        </span>
        <span className="sr-only">Not included</span>
      </>
    );
  }
  return <>{value}</>;
}

/**
 * Package-by-package table, grouped as on the rate card. Fixed column widths
 * keep all three packages on screen at 390px; the wrapper scrolls sideways
 * only below 320px.
 */
export function Comparison() {
  return (
    <Section aria-labelledby="compare-title" className="pt-0 md:pt-0">
      <Container>
        <SectionIntro id="compare-title" eyebrow="Compare" title="Side by side." />

        <Reveal className="mt-10 max-w-4xl overflow-x-auto md:mt-14">
          <table className="w-full min-w-[20rem] table-fixed border-collapse text-left text-sm md:text-base">
            <caption className="sr-only">What each package includes</caption>
            <thead>
              <tr className="border-b border-ink/15">
                <th scope="col" className="w-[31%] py-4 pr-3 align-bottom md:w-[40%] md:pr-4">
                  <span className="sr-only">Feature</span>
                </th>
                {columns.map((pkg) => (
                  <th
                    key={pkg.id}
                    scope="col"
                    className="px-0.5 py-4 text-center align-bottom md:px-2"
                  >
                    <span className="block font-display text-sm font-semibold tracking-tight md:text-2xl md:tracking-normal">
                      {pkg.name}
                    </span>
                    <span className="mt-1 block text-xs font-semibold text-ink/70 md:text-base">
                      {pkg.priceFrom && "from "}
                      <OfferAmount id={pkg.id} price={pkg.price} />
                    </span>
                    <OfferLine id={pkg.id} compact className="mt-0.5" />
                  </th>
                ))}
              </tr>
            </thead>
            {comparison.groups.map((group) => (
              <tbody key={group.title}>
                <tr>
                  <th
                    scope="colgroup"
                    colSpan={columns.length + 1}
                    className="border-b border-ink pt-10 pb-3 text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase"
                  >
                    {group.title}
                  </th>
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.feature} className="border-b border-ink/10">
                    <th scope="row" className="py-4 pr-3 font-normal md:pr-4">
                      {row.feature}
                    </th>
                    {columns.map((pkg) => (
                      <td key={pkg.id} className="px-1 py-4 text-center font-semibold md:px-2">
                        <Cell value={row[pkg.id]} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </Reveal>

        <Reveal>
          <p className="mt-8 max-w-2xl text-ink/75">{comparison.note}</p>
        </Reveal>
      </Container>
    </Section>
  );
}
