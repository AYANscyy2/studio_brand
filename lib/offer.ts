/**
 * The first-visit offer's browser state (content/site.ts `offer` has the
 * deal and the words):
 *
 *   localStorage "d2a-offer"       { code, handle, email, claimedAt, expiresAt }
 *                                  saved only once the lead reached the Sheet
 *   localStorage "d2a-offer-seen"  when the popup first showed (ms); for
 *                                  offer.validDays it doesn't open by itself
 *   <html data-offer>              set before first paint (offerHeadScript)
 *                                  while a valid offer is saved, so the price
 *                                  lines' space is there before React fills it
 *
 * Every storage call is wrapped: private mode or blocked storage just means
 * no saved offer. An expired offer stays saved, so the popup never comes back
 * for that visitor, but it counts as no offer for the prices.
 */
import { offer } from "@/content/site";

export const OFFER_KEY = "d2a-offer";
export const OFFER_SEEN_KEY = "d2a-offer-seen";
export const OFFER_ATTR = "data-offer";
const changeEvent = "d2a:offer";
const DAY_MS = 24 * 60 * 60 * 1000;

export type SavedOffer = {
  code: string;
  handle: string;
  email: string;
  /** ISO times. */
  claimedAt: string;
  expiresAt: string;
};

/** How the popup was opened (the Sheet's "Shown by" column). */
export type ShownBy = "scroll" | "exit" | "timer" | "tab";

/** "D2A-FIRST-7KQ2": the prefix and offer.codeLength characters from offer.codeChars. */
export function makeCode(): string {
  const chars = offer.codeChars;
  // Bytes past the last whole multiple of chars.length are skipped, so every character is equally likely.
  const limit = 256 - (256 % chars.length);
  let code = "";
  while (code.length < offer.codeLength) {
    for (const byte of crypto.getRandomValues(new Uint8Array(8))) {
      if (byte < limit && code.length < offer.codeLength) code += chars[byte % chars.length];
    }
  }
  return offer.codePrefix + code;
}

/** The offer that starts now: expires after offer.validDays. */
export function newOffer(code: string, handle: string, email: string, now = Date.now()): SavedOffer {
  return {
    code,
    handle,
    email,
    claimedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + offer.validDays * DAY_MS).toISOString(),
  };
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Blocked storage: nothing is remembered.
  }
}

/** The raw saved offer (a string, so it's a stable useSyncExternalStore snapshot). */
export function readOfferRaw(): string | null {
  return read(OFFER_KEY);
}

/** The raw seen flag. */
export function readSeenRaw(): string | null {
  return read(OFFER_SEEN_KEY);
}

/** A saved offer of the right shape (expired or not), or null. */
export function parseOffer(raw: string | null): SavedOffer | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const { code, handle, email, claimedAt, expiresAt } = value as Record<string, unknown>;
    if (
      typeof code !== "string" ||
      typeof handle !== "string" ||
      typeof email !== "string" ||
      typeof claimedAt !== "string" ||
      typeof expiresAt !== "string" ||
      Number.isNaN(Date.parse(expiresAt))
    ) {
      return null;
    }
    return { code, handle, email, claimedAt, expiresAt };
  } catch {
    return null;
  }
}

/** The saved offer if it hasn't expired. */
export function validOffer(raw: string | null, now = Date.now()): SavedOffer | null {
  const saved = parseOffer(raw);
  return saved && Date.parse(saved.expiresAt) > now ? saved : null;
}

/**
 * claimed: an offer is saved (valid or expired): no popup, no pill.
 * seen:    shown in the last offer.validDays without a claim: the pill only.
 * new:     the popup may open by itself.
 */
export type OfferStatus = "claimed" | "seen" | "new";

export function offerStatus(offerRaw: string | null, seenRaw: string | null, now = Date.now()): OfferStatus {
  if (parseOffer(offerRaw)) return "claimed";
  const seenAt = Number(seenRaw);
  if (seenRaw && seenAt > 0 && now - seenAt < offer.validDays * DAY_MS) return "seen";
  return "new";
}

function changed() {
  window.dispatchEvent(new Event(changeEvent));
}

/** Save the claimed offer: every price line and the pill update at once. */
export function saveOffer(saved: SavedOffer): void {
  write(OFFER_KEY, JSON.stringify(saved));
  if (validOffer(readOfferRaw())) document.documentElement.setAttribute(OFFER_ATTR, "");
  changed();
}

/** The popup has shown: it won't open by itself again for offer.validDays. */
export function markSeen(now = Date.now()): void {
  write(OFFER_SEEN_KEY, String(now));
  changed();
}

/** For useSyncExternalStore: this tab's changes and other tabs'. */
export function subscribeOffer(callback: () => void): () => void {
  window.addEventListener(changeEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(changeEvent, callback);
    window.removeEventListener("storage", callback);
  };
}

/**
 * Inline script for <head>: marks <html data-offer> before first paint when a
 * valid offer is saved, so the space for the price lines is already there
 * (globals.css) and filling them in moves nothing. Without JS it never runs.
 */
export const offerHeadScript = `(() => {
  try {
    const saved = JSON.parse(localStorage.getItem("${OFFER_KEY}") || "null");
    if (saved && Date.parse(saved.expiresAt) > Date.now()) document.documentElement.setAttribute("${OFFER_ATTR}", "");
  } catch {}
})();`;
