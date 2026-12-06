const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** formatINR(17999) → "₹17,999" (Indian digit grouping). */
export function formatINR(amount: number): string {
  return `₹${inr.format(amount)}`;
}
