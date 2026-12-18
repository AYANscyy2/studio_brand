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

// India time, so the dates on the site match the ones in the Sheet.
const shortDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
// en-CA writes dates as 2026-12-17.
const isoDay = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Kolkata" });

/** formatShortDate("2027-01-16T08:00:00Z") → "16 Jan" (the offer's expiry under a price) */
export function formatShortDate(iso: string): string {
  return shortDate.format(new Date(iso));
}

/** formatIsoDay("2026-12-17T08:00:00Z") → "2026-12-17", India time (the day an offer was claimed) */
export function formatIsoDay(iso: string): string {
  return isoDay.format(new Date(iso));
}

/** capitalize("domain, basic SEO and analytics") → "Domain, basic SEO and analytics" */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
