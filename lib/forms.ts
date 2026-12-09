/**
 * The site's three forms and their fields, for the server side
 * (functions/api/submit.ts). Keep in step with the `name`s in
 * components/concept/ConceptForm.tsx, components/creators/CreatorForm.tsx,
 * components/contact/ContactForm.tsx, and `FORMS` in scripts/apps-script.gs.
 */

/** The hidden field bots fill in and people never see (see <Honeypot>). */
export const HONEYPOT_NAME = "website";

/** Longest value kept from any field (same as MAX_LENGTH in the Apps Script). */
export const MAX_LENGTH = 2000;

export type FieldDef = {
  /** Must have a value, as the form's own `required` says. */
  required?: boolean;
  /** Ticked checkboxes: sent once per box, kept as a list. */
  multiple?: boolean;
};

export const FORMS = {
  concept: {
    name: { required: true },
    brand: { required: true },
    instagram: { required: true },
    site: {},
    niche: { required: true },
    nicheOther: {},
    priceRange: { required: true },
    whatsapp: { required: true },
    email: {},
    message: {},
  },
  creator: {
    name: { required: true },
    instagram: { required: true },
    followers: { required: true },
    work: { required: true, multiple: true },
    workOther: {},
    domain: {},
    whatsapp: { required: true },
    email: {},
    message: {},
  },
  contact: {
    name: { required: true },
    reply: { required: true },
    message: { required: true },
  },
} satisfies Record<string, Record<string, FieldDef>>;

export type FormName = keyof typeof FORMS;

export function isFormName(value: unknown): value is FormName {
  return typeof value === "string" && Object.hasOwn(FORMS, value);
}
