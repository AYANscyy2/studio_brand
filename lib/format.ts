const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** formatINR(17999) → "₹17,999" (Indian digit grouping). */
export function formatINR(amount: number): string {
  return `₹${inr.format(amount)}`;
}

const list = new Intl.ListFormat("en-IN", { style: "long", type: "conjunction" });

/** formatList(["Domain", "Basic SEO", "Analytics"]) → "domain, basic SEO and analytics" */
export function formatList(items: readonly string[]): string {
  return list.format(items.map((item) => item.charAt(0).toLowerCase() + item.slice(1)));
}

/** formatHost("https://bombaycreamery.co/") → "bombaycreamery.co" */
export function formatHost(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
}

// UTC, so an ISO date never shifts a day with the build machine's time zone.
const longDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** formatDate("2026-12-07") → "7 December 2026" */
export function formatDate(isoDate: string): string {
  return longDate.format(new Date(isoDate));
}

/** capitalize("domain, basic SEO and analytics") → "Domain, basic SEO and analytics" */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
