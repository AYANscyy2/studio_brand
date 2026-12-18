import { extras, offer, paymentTerms, type Extra, type PaymentTerm } from "@/content/site";

export type Payment = PaymentTerm & { amount: number };

/**
 * A price split into its payments, in whole rupees, as on the rate card:
 * each part is rounded, and the largest part takes the difference (the last
 * of them when parts are equal), so the parts always add up to the total.
 * Without `terms`, the brand packages' 30/40/30.
 * paymentSchedule(20498) → 6,149 to start · 8,200 on design approval · 6,149 before go-live
 * paymentSchedule(17999) → 5,400 · 7,199 · 5,400
 * paymentSchedule(11999, fiftyFifty) → 6,000 to start · 5,999 before go-live
 */
export function paymentSchedule(
  total: number,
  terms: readonly PaymentTerm[] = paymentTerms,
): Payment[] {
  const parts = terms.map((term) => ({
    ...term,
    amount: Math.round((total * term.percent) / 100),
  }));
  const largest = parts.reduce((a, b) => (b.percent >= a.percent ? b : a));
  largest.amount += total - parts.reduce((sum, part) => sum + part.amount, 0);
  return parts;
}

/** Every extra, by id. */
export function findExtra(id: string): Extra | undefined {
  return extras.flatMap((group) => group.items).find((item) => item.id === id);
}

/**
 * A package price with the first-visit offer taken off, in whole rupees
 * (offer.percent in content/site.ts). Once a visitor claims the offer, it's
 * the price their package cards show (components/offer/OfferSwap.tsx).
 * discounted(17999) → 16,199 (Launch, Creator Store) · discounted(34999) → 31,499 (Store)
 * discounted(54999) → 49,499 (Signature, "from") · discounted(11999) → 10,799 (Creator Site)
 */
export function discounted(price: number): number {
  return Math.round((price * (100 - offer.percent)) / 100);
}
