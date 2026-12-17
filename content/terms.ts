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
  brandPackagePricing,
  bundled,
  carePlan,
  creatorCredit,
  creatorPackages,
  designRounds,
  domainRenewal,
  freeConcept,
  offer,
  packages,
  paymentTerms,
  pricingNotes,
  runningCosts,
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
const [creatorSite, creatorStore] = creatorPackages;

const partsInWords = ["", "one", "two", "three"];
/** "two parts: 50% to start and 50% before go-live" */
const paidIn = (terms: readonly { percent: number; when: string }[]) =>
  `${partsInWords[terms.length] ?? terms.length} parts: ${formatList(terms.map((t) => `${t.percent}% ${t.when}`))}`;
const [, payDesign] = paymentTerms;

export const terms: { updated: string; sections: TermsSection[] } = {
  updated: "2026-12-17",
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
        brandPackagePricing,
        `${capitalize(formatList(bundled))} are included in every package.`,
        pricingNotes.quotes,
        pricingNotes.scope,
      ],
    },
    {
      id: "payment",
      title: "Payment",
      body: [
        `You pay in three parts: ${formatList(paymentTerms.map((term) => `${term.percent}% ${term.when}`))}. Nothing is due after.`,
        pricingNotes.prices,
        `For example, ${launch.name} at ${formatINR(launch.price)} is paid as ${formatList(
          paymentSchedule(launch.price).map((part) => `${formatINR(part.amount)} ${part.when}`),
        )}. Each part is rounded to whole rupees, and the design payment makes up the difference.`,
      ],
    },
    // TODO(ayan): review.
    {
      id: "first-project-offer",
      title: "First-project offer",
      body: [...offer.terms],
    },
    {
      id: "creator-packages",
      title: "Creator packages",
      body: [
        `${creatorSite.name} is paid in ${paidIn(creatorSite.payment)}. For example, ${formatINR(creatorSite.price)} is paid as ${formatList(
          paymentSchedule(creatorSite.price, creatorSite.payment).map(
            (part) => `${formatINR(part.amount)} ${part.when}`,
          ),
        )}. ${creatorStore.name} is paid in ${paidIn(creatorStore.payment)}.`,
        `From when your content arrives, ${creatorSite.name} takes ${creatorSite.timeline} and ${creatorStore.name} ${creatorStore.timeline}. Fixes are free for ${creatorSite.fixes} after launch on both.`,
        creatorCredit,
        `The rest of these terms apply to creator packages too. On ${creatorSite.name}, nothing is due on design approval.`,
      ],
    },
    {
      id: "timeline",
      title: "Timeline",
      body: [
        pricingNotes.timelineStart,
        `From then, ${launch.name} takes ${launch.timeline}, ${store.name} ${store.timeline} and ${signature.name} ${signature.timeline}.`,
      ],
    },
    {
      id: "design-changes",
      title: "Design changes",
      body: [
        `${designRounds.included} rounds of changes to the design are included, each sent as one list.`,
        `Once you approve the design, the ${payDesign.percent}% is due and we start building.`,
        `Extra rounds are ${formatINR(designRounds.extraPrice)} each.`,
      ],
    },
    {
      id: "fixes",
      title: "Fixes after launch",
      body: [
        `Fixes are free for ${packages.map((pkg) => `${pkg.fixes.replace(", priority", " with priority")} (${pkg.name})`).join(", ").replace(/, ([^,]*)$/, " or $1")}.`,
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
        `After that, you pay the renewal at cost (about ${formatINR(domainRenewal)} a year). On the care plan, we check the renewal for you.`,
      ],
    },
    {
      id: "other-costs",
      title: "Other costs",
      body: [
        pricingNotes.thirdParty,
        ...runningCosts.map(
          (cost) => `${cost.item}${cost.detail ? ` (${cost.detail})` : ""}: ${cost.cost.charAt(0).toLowerCase()}${cost.cost.slice(1)}.`,
        ),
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
