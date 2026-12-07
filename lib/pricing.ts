import { extras, paymentTerms, type Extra, type PaymentTerm } from "@/content/site";

export type Payment = PaymentTerm & { amount: number };

/**
 * The 30/40/30 split of a price in whole rupees, as on the rate card: each
 * part is rounded, and the largest part (the design payment) takes the
 * difference, so the parts always add up to the total.
 * paymentSchedule(20498) → 6,149 to start · 8,200 on design approval · 6,149 before go-live
 * paymentSchedule(17999) → 5,400 · 7,199 · 5,400
 */
export function paymentSchedule(total: number): Payment[] {
  const parts = paymentTerms.map((term) => ({
    ...term,
    amount: Math.round((total * term.percent) / 100),
  }));
  const largest = parts.reduce((a, b) => (b.percent > a.percent ? b : a));
  largest.amount += total - parts.reduce((sum, part) => sum + part.amount, 0);
  return parts;
}

/** Every extra, by id. */
export function findExtra(id: string): Extra | undefined {
  return extras.flatMap((group) => group.items).find((item) => item.id === id);
}
