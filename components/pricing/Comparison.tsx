import { Check } from "lucide-react";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal } from "@/components/motion";
import { comparison, packages, type ComparisonCell } from "@/content/site";
import { formatINR } from "@/lib/format";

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
 * Package-by-package table. With two packages it fits at 390px; the wrapper
 * scrolls sideways if a third column ever makes it too wide.
 */
export function Comparison() {
  return (
    <Section aria-labelledby="compare-title" className="pt-0 md:pt-0">
      <Container>
        <SectionIntro id="compare-title" eyebrow="Compare" title="Side by side." />

        <Reveal className="mt-10 max-w-4xl overflow-x-auto md:mt-14">
          <table className="w-full min-w-[20rem] border-collapse text-left text-[15px] md:text-base">
            <caption className="sr-only">What each package includes</caption>
            <thead>
              <tr className="border-b border-ink/15">
                <th scope="col" className="py-4 pr-4 align-bottom">
                  <span className="sr-only">Feature</span>
                </th>
                {columns.map((pkg) => (
                  <th
                    key={pkg.id}
                    scope="col"
                    className="w-[26%] px-2 py-4 text-center align-bottom md:w-1/4"
                  >
                    <span className="block font-display text-lg font-semibold md:text-2xl">
                      {pkg.name}
                    </span>
                    <span className="mt-1 block text-sm font-semibold text-ink/70 md:text-base">
                      {pkg.priceFrom && "from "}
                      {formatINR(pkg.price)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map((row) => (
                <tr key={row.feature} className="border-b border-ink/10">
                  <th scope="row" className="py-4 pr-4 font-normal">
                    {row.feature}
                  </th>
                  {columns.map((pkg) => (
                    <td key={pkg.id} className="px-2 py-4 text-center font-semibold">
                      <Cell value={row[pkg.id]} />
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row" className="py-4 pr-4 font-normal">
                  Usually takes
                </th>
                {columns.map((pkg) => (
                  <td key={pkg.id} className="px-2 py-4 text-center font-semibold whitespace-nowrap">
                    {pkg.timeline}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </Reveal>

        {!comparison.columns.includes("signature") && (
          <Reveal>
            <p className="mt-8 max-w-2xl text-ink/75">{comparison.note}</p>
          </Reveal>
        )}
      </Container>
    </Section>
  );
}
