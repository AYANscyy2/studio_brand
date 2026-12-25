import { hasOffer } from "@/components/offer/OfferSwap";
import { carePlan, contact, nav, offer, packages, pricingPage, type Extra, type Package } from "@/content/site";
import { formatINR } from "@/lib/format";
import { discounted, findExtra, paymentSchedule } from "@/lib/pricing";

const { quote } = pricingPage;

export type CareChoice = "none" | "monthly" | "yearly";

/** The care plan's choices: never part of the total. */
export const cares: { id: CareChoice; amount: number | null; unit: string }[] = [
  { id: "none", amount: null, unit: quote.care.none.note },
  { id: "monthly", amount: carePlan.monthly, unit: quote.care.monthly },
  { id: "yearly", amount: carePlan.yearly, unit: quote.care.yearly },
];

export type Strip = Extra & { label: string };

/** The extras as tear-off strips, in their order on the page (and on the paper). */
export const strips: Strip[] = quote.extras.order.map((id) => {
  const extra = findExtra(id);
  if (!extra) throw new Error(`pricingPage.quote.extras.order: there's no extra "${id}" in extras`);
  return { ...extra, label: quote.extras.labels[id] ?? extra.name };
});

export type Choice = { pkg: Package["id"]; torn: readonly string[]; care: CareChoice };

/** What the page starts with: the first package, nothing torn off, no care plan. */
export const firstChoice: Choice = { pkg: packages[0].id, torn: [], care: "none" };

/**
 * The quote for these choices, with the first-visit offer taken off the
 * package (`withOffer`, if it covers it) or not. Extras keep their price.
 * "From" once the package or an extra is priced "from".
 */
export function quoteFor(choice: Choice, withOffer: boolean) {
  const pkg = packages.find((p) => p.id === choice.pkg) ?? packages[0];
  const offerOn = withOffer && hasOffer(pkg.id);
  const base = offerOn ? discounted(pkg.price) : pkg.price;
  const lines = strips.filter((strip) => choice.torn.includes(strip.id));
  const total = base + lines.reduce((sum, strip) => sum + strip.price, 0);
  const from = pkg.priceFrom || lines.some((strip) => strip.priceFrom);
  const care = cares.find((c) => c.id === choice.care) ?? cares[0];
  return { pkg, offerOn, base, lines, total, from, payments: paymentSchedule(total), care };
}

export type Quote = ReturnType<typeof quoteFor>;

/** "from ₹4,999" or "₹4,999". */
export const price = (amount: number, from: boolean | undefined) => `${from ? "from " : ""}${formatINR(amount)}`;

/** A strip's name, without the soft hyphens that only matter on a narrow strip. */
const plain = (text: string) => text.replace(/\u00AD/g, "");

/** "Care plan after launch, ₹999 a month." or "". */
export function careSentence(q: Quote): string {
  return q.care.amount === null ? "" : `${quote.care.paper} ${formatINR(q.care.amount)} ${q.care.unit}.`;
}

/**
 * The quote written out, as on the paper: the first line of the WhatsApp
 * message (`whatsapp`) or of /concept's "Anything else we should know?".
 */
export function quoteText(q: Quote, lead: keyof typeof quote.message): string {
  const { paper } = quote;
  return [
    quote.message[lead],
    `${q.pkg.name} ${paper.package}: ${price(q.base, q.pkg.priceFrom)}${q.offerOn ? ` (${offer.priceLine.applied})` : ""}`,
    ...q.lines.map((strip) => `${plain(strip.label)}: ${price(strip.price, strip.priceFrom)}${strip.note ? `. ${strip.note}` : ""}`),
    `${paper.total}: ${price(q.total, q.from)}. ${q.from ? paper.notFinal : paper.final}`,
    careSentence(q),
  ]
    .filter(Boolean)
    .join("\n");
}

/** WhatsApp, with the quote written out. */
export const whatsappHref = (q: Quote) => `${contact.whatsapp.url}?text=${encodeURIComponent(quoteText(q, "whatsapp"))}`;

/** The free concept form, with the quote filled into "Anything else we should know?" (ConceptForm reads ?quote=). */
export const conceptHref = (q: Quote) => `${nav.cta.href}?quote=${encodeURIComponent(quoteText(q, "concept"))}`;
