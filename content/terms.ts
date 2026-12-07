/**
 * The /terms page, in plain words. Kept apart from content/site.ts only
 * because the worked payment example uses paymentSchedule() (lib/pricing.ts),
 * which itself imports site.ts. Every price, percentage and contact detail
 * still comes from site.ts.
 *
 * Ayan's answers (2026-12-07): 2 rounds of design changes, extra rounds quoted
 * first; payments made aren't refunded and the client keeps the work so far;
 * domain in the client's name, first year included, then renewal at cost
 * (handled on the care plan); care plan: monthly cancels any time from the
 * next month, yearly is paid upfront and not refunded, unused updates don't
 * carry over. Everything else restates content/site.ts.
 */
// TODO(ayan): review all of it, especially "Your domain" and "Other costs".

import {
  bundled,
  carePlan,
  freeConcept,
  packages,
  paymentTerms,
  pricingNotes,
} from "@/content/site";
import { capitalize, formatINR, formatList } from "@/lib/format";
import { paymentSchedule } from "@/lib/pricing";

export type TermsSection = {
  /** Anchor on the page, e.g. /terms#payment. */
  id: string;
  title: string;
  body: string[];
};

const [launch, store, signature] = packages;
const [, payDesign] = paymentTerms;

export const terms: { updated: string; sections: TermsSection[] } = {
  updated: "2026-12-07",
  sections: [
    {
      id: "free-concept",
      title: "The free concept",
      body: [
        "For brands that are a good fit, we design a concept homepage for free, so you can see your store before you decide.",
        freeConcept.noObligation,
      ],
    },
    {
      id: "scope",
      title: "What’s included",
      body: [
        "Each package has a fixed price and a fixed list of what’s included, as set out on our pricing page.",
        `${capitalize(formatList(bundled))} are included in every package.`,
        "If you want something that isn’t included, we’ll tell you the price first, and only start on it once you agree.",
      ],
    },
    {
      id: "payment",
      title: "Payment",
      body: [
        `You pay in three parts: ${formatList(paymentTerms.map((term) => `${term.percent}% ${term.when}`))}.`,
        `For example, ${launch.name} at ${formatINR(launch.price)} is paid as ${formatList(
          paymentSchedule(launch.price).map((part) => `${formatINR(part.amount)} ${part.when}`),
        )}. The first two parts are rounded to whole rupees and the last one makes up the rest.`,
      ],
    },
    {
      id: "timeline",
      title: "Timeline",
      body: [
        pricingNotes.timelineStart,
        `From then, ${launch.name} usually takes ${launch.timeline}, ${store.name} ${store.timeline} and ${signature.name} ${signature.timeline}.`,
      ],
    },
    {
      id: "design-changes",
      title: "Design changes",
      body: [
        "Two rounds of changes to the design are included.",
        `Once you approve the design, the ${payDesign.percent}% is due and we start building.`,
        "If you’d like more rounds, we’ll quote them before we start.",
      ],
    },
    {
      id: "stopping",
      title: "If you stop partway",
      body: [
        "Payments you’ve made aren’t refunded: each one covers work already done.",
        "If you stop, you keep what we’ve made up to that point.",
      ],
    },
    {
      id: "domain",
      title: "Your domain",
      body: [
        "We register your domain in your name, and the first year is included.",
        "After that, you pay the renewal at cost. On the care plan, we take care of renewing it for you.",
      ],
    },
    {
      id: "other-costs",
      title: "Other costs",
      body: [
        pricingNotes.thirdParty,
        "Customers pay through your own Razorpay account, so Razorpay’s fees are charged to that account by Razorpay.",
      ],
    },
    {
      id: "ownership",
      title: "What you own",
      body: [pricingNotes.ownership],
    },
    {
      id: "care-plan",
      title: "Care plan",
      body: [
        `After launch, you can add the care plan for ${formatINR(carePlan.monthly)} a month or ${formatINR(carePlan.yearly)} a year.`,
        `${carePlan.covers} Unused updates don’t carry over to the next month.`,
        "You can cancel the monthly plan any time; it stops from the next month. The yearly plan is paid upfront and isn’t refunded.",
      ],
    },
  ],
};
