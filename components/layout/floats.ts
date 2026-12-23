import { WHATSAPP_FLOAT } from "./WhatsAppButton";

/** The "10% off" pill (components/offer/Offer.tsx). */
export const OFFER_FLOAT = "[data-offer-float]";

/**
 * Set on the floating buttons (WhatsApp, the offer pill) while the home work
 * flight's dark stage fills the screen: they fade out and can't be focused.
 * Owned by the flight alone (components/home/work-flight/engine.ts), like
 * data-at-footer is by the footer. On the buttons themselves, not on <html>,
 * so it never restyles the page.
 */
export const AT_WORK_ATTR = "data-at-work";

let atWork = false;

export function setAtWork(on: boolean) {
  if (on === atWork) return;
  atWork = on;
  document
    .querySelectorAll(`${WHATSAPP_FLOAT}, ${OFFER_FLOAT}`)
    .forEach((el) => el.toggleAttribute(AT_WORK_ATTR, on));
}

/** The dark stage fills the screen (a pill appearing now starts hidden; the offer popup waits). */
export function isAtWork() {
  return atWork;
}
