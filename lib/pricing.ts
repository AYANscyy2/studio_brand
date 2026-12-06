import { paymentTerms, type PaymentTerm } from "@/content/site";

export type Payment = PaymentTerm & { amount: number };

/**
 * The 30/40/30 split of a price in whole rupees. The first payments are
 * rounded; the last is what's left, so the parts always add up to the total.
 * paymentSchedule(17999) → 5,400 to start · 7,200 on design approval · 5,399 at launch
 */
export function paymentSchedule(total: number): Payment[] {
  let paid = 0;
  return paymentTerms.map((term, i) => {
    const last = i === paymentTerms.length - 1;
    const amount = last ? total - paid : Math.round((total * term.percent) / 100);
    paid += amount;
    return { ...term, amount };
  });
}
