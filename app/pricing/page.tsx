import type { Metadata } from "next";
import { FloatsAside } from "@/components/pricing/FloatsAside";
import { Pads } from "@/components/pricing/Pads";
import { PricingQuestions } from "@/components/pricing/PricingQuestions";
import { Quote } from "@/components/pricing/Quote";
import { Rolls } from "@/components/pricing/Rolls";
import { bundled, packages, paymentTerms } from "@/content/site";
import { formatINR, formatList } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description: `${packages
    .map((pkg) => `${pkg.name} ${pkg.priceFrom ? "from " : ""}${formatINR(pkg.price)}`)
    .join(", ")}. Fixed scope, paid ${paymentTerms.map((t) => t.percent).join("/")}, with ${formatList(bundled)} included.`,
  path: "/pricing",
});

/**
 * /pricing: three rolls of cloth cut to each package's length, the same
 * questions on three tear-off pads, and a quote you write yourself; then
 * three questions on ivory. Every price from content/site.ts.
 */
export default function PricingPage() {
  return (
    <>
      {/* The dark part of the page, one block: the navbar stays dark over all
          of it (data-ink-hero) until the ivory below reaches it. overflow-x:
          clip, not hidden, so sticky still works inside. */}
      <div data-ink-hero className="overflow-x-clip bg-ink text-base leading-normal text-ivory lg:text-[17px]">
        <Rolls />
        <Pads />
        <Quote />
      </div>
      <FloatsAside />
      <PricingQuestions />
    </>
  );
}
