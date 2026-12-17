/**
 * The site's forms and their fields, for the server side
 * (functions/api/submit.ts). Keep in step with the `name`s in
 * components/concept/ConceptForm.tsx, components/creators/CreatorForm.tsx,
 * components/contact/ContactForm.tsx, components/HeroLead.tsx,
 * components/offer/OfferDialog.tsx, and `FORMS` in scripts/apps-script.gs.
 */
import { offer } from "@/content/site";

/** The hidden field bots fill in and people never see (see <Honeypot>). */
export const HONEYPOT_NAME = "website";

/** Longest value kept from any field (same as MAX_LENGTH in the Apps Script). */
export const MAX_LENGTH = 2000;

/** Separators are allowed between digits. The country code counts towards the 15-digit limit. */
export const PHONE_PATTERN = String.raw`\+?[0-9](?:[ \-]*[0-9]){9,14}`;
export const REPLY_PATTERN = String.raw`[^@\s]+@[^@\s]+\.[^@\s]+|${PHONE_PATTERN}`;

/**
 * Instagram's own rules for a handle: letters, numbers, full stops and
 * underscores; 30 characters at most; no full stop at the start or end, and
 * never two in a row. handleProblem() says which rule a handle breaks (the
 * message for each is `handleErrors` in content/site.ts).
 */
export const HANDLE_MAX = 30;

/**
 * The same rules as the `pattern` of the handle fields, "@" optional, for
 * when JS hasn't loaded (with JS, handleProblem() gives a clearer message).
 */
export const INSTAGRAM_PATTERN = `@?(?!\\.)(?!.*\\.\\.)(?!.*\\.$)[A-Za-z0-9._]{1,${HANDLE_MAX}}`;

/**
 * `maxLength` of the handle fields: room to paste a whole profile link
 * (cleanHandle() takes the handle out of it). HANDLE_MAX is checked after.
 */
export const HANDLE_INPUT_MAX = 300;

/** Paths on instagram.com that aren't someone's profile. */
const NOT_PROFILES = new Set(["p", "reel", "reels", "tv", "explore", "accounts", "direct", "stories"]);

/**
 * The handle in an Instagram profile link, or null if `value` isn't one.
 * "https://www.instagram.com/bombay.creamery/?igsh=…" → "bombay.creamery";
 * "instagram.com/stories/bombay.creamery/123" → "bombay.creamery";
 * "instagram.com/p/Cx1…" (a post) → null.
 */
export function handleFromLink(value: string): string | null {
  const match = value
    .trim()
    .match(/^(?:https?:\/\/)?(?:[a-z]+\.)?(?:instagram\.com|instagr\.am)\/+([^?#\s]*)/i);
  if (!match) return null;
  const [first, second] = match[1].split("/").filter(Boolean);
  const handle = first?.toLowerCase() === "stories" ? second : first;
  if (!handle || NOT_PROFILES.has(handle.toLowerCase())) return null;
  return handle.replace(/^@+/, "");
}

/** "@bombay.creamery " or a profile link → "bombay.creamery" */
export function cleanHandle(value: string): string {
  return handleFromLink(value) ?? value.trim().replace(/^@+/, "");
}

export type HandleProblem = "link" | "chars" | "long" | "dotStart" | "dotEnd" | "dots";

/** Which of Instagram's rules a cleaned, non-empty handle breaks; null if none. */
export function handleProblem(handle: string): HandleProblem | null {
  // A link cleanHandle() couldn't use, e.g. to a post.
  if (/^https?:|instagram\.com|instagr\.am/i.test(handle)) return "link";
  if (!/^[A-Za-z0-9._]*$/.test(handle)) return "chars";
  if (handle.length > HANDLE_MAX) return "long";
  if (handle.startsWith(".")) return "dotStart";
  if (handle.endsWith(".")) return "dotEnd";
  if (handle.includes("..")) return "dots";
  return null;
}

/** A cleaned handle Instagram would allow, e.g. from a link's ?instagram=. */
export function isHandle(value: string): boolean {
  return value.length > 0 && handleProblem(value) === null;
}

/** "bombay.creamery" → its Instagram profile. */
export function instagramUrl(handle: string): string {
  return `https://www.instagram.com/${handle}/`;
}

export type FieldDef = {
  /** Must have a value, as the form's own `required` says. */
  required?: boolean;
  /** Ticked checkboxes: sent once per box, kept as a list. */
  multiple?: boolean;
  pattern?: RegExp;
};

/** An email address with a domain: you@brand.com. */
export const EMAIL_PATTERN = String.raw`[^@\s]+@[^@\s]+\.[^@\s]+`;

/** A first-visit offer code: D2A-FIRST-7KQ2 (offer in content/site.ts). */
export const OFFER_CODE_PATTERN = `${offer.codePrefix}[${offer.codeChars}]{${offer.codeLength}}`;

const phone = new RegExp(`^(?:${PHONE_PATTERN})$`);
const reply = new RegExp(`^(?:${REPLY_PATTERN})$`);
const email = new RegExp(`^(?:${EMAIL_PATTERN})$`);
const offerCode = new RegExp(`^(?:${OFFER_CODE_PATTERN})$`);

export const FORMS = {
  concept: {
    name: { required: true },
    brand: { required: true },
    instagram: { required: true },
    site: {},
    niche: { required: true },
    nicheOther: {},
    priceRange: { required: true },
    whatsapp: { required: true, pattern: phone },
    email: {},
    message: {},
    /** The visitor's first-visit offer code, when one is saved (<OfferCodeField>). */
    offerCode: { pattern: offerCode },
  },
  creator: {
    name: { required: true },
    instagram: { required: true },
    followers: { required: true },
    work: { required: true, multiple: true },
    workOther: {},
    domain: {},
    whatsapp: { required: true, pattern: phone },
    email: {},
    message: {},
    offerCode: { pattern: offerCode },
  },
  contact: {
    name: { required: true },
    reply: { required: true, pattern: reply },
    message: { required: true },
    offerCode: { pattern: offerCode },
  },
  /**
   * A hero handle box (components/HeroLead.tsx): saved on the button press,
   * before the full form. lane: "brand" (home → /concept) or "creator" (/creators).
   */
  quick: {
    instagram: { required: true },
    lane: {},
  },
  /**
   * The first-visit offer popup (components/offer/OfferDialog.tsx). The code
   * is made in the browser; the Apps Script works out Expires itself and
   * fills in Repeat. page: where it was opened; shownBy: scroll, exit, timer
   * or tab (the pill).
   */
  offer: {
    instagram: { required: true },
    email: { required: true, pattern: email },
    code: { required: true, pattern: offerCode },
    expires: {},
    page: {},
    shownBy: {},
  },
} satisfies Record<string, Record<string, FieldDef>>;

export type FormName = keyof typeof FORMS;

export function isFormName(value: unknown): value is FormName {
  return typeof value === "string" && Object.hasOwn(FORMS, value);
}
