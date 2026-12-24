/**
 * First-visit loader state, on <html data-loader>:
 *
 *   pending  set by the inline head script (first page of the session, motion allowed)
 *   playing  <Loader> has started its timeline
 *   opening  the moon has turned into a window: markLoaderDone() was called
 *   (none)   no loader, or it's gone
 *
 * The attribute also locks scrolling (globals.css) and shows the overlay, so
 * removing it in any path unlocks the page. onLoaderDone() calls back at once
 * unless the loader is still pending or playing (or a flight through a tag
 * is flying: DIVE_ATTR below).
 */

export const LOADER_ATTR = "data-loader";
export const LOADER_SEEN_KEY = "d2a-loader-seen";
const doneEvent = "d2a:loader-done";
/** If the head script itself runs later than this (a slow page), no loader: the visitor has waited enough. */
export const LOADER_LATE_START_MS = 4000;
/** If the bundle never starts the loader, the head script gives up after this. */
export const LOADER_FAILSAFE_MS = 6000;

/**
 * "Compare packages" on home flies through the hole in a price tag into
 * /pricing (components/home/through-tag). The new page's hero waits for it
 * the way it waits for the loader, on <html data-dive>:
 *
 *   flying   the flight has started: onLoaderDone() waits
 *   opening  markDiveDone(): the hero rises inside the hole
 *   (none)   the flight is over: whenLoaderGone() runs
 *
 * Unlike data-loader it never locks scrolling or hides anything: no CSS is
 * keyed on it.
 */
export const DIVE_ATTR = "data-dive";

function state() {
  return typeof document === "undefined" ? null : document.documentElement.getAttribute(LOADER_ATTR);
}

function diveState() {
  return typeof document === "undefined" ? null : document.documentElement.getAttribute(DIVE_ATTR);
}

/** The page is still covered and waiting: the loader is pending or playing, or the flight is flying. */
export function loaderWaiting() {
  const s = state();
  return s === "pending" || s === "playing" || diveState() === "flying";
}

/** The loader's window or the flight's hole is opening: no page-wide re-measuring now. */
export function loaderOpening() {
  return state() === "opening" || diveState() !== null;
}

/** Called by <Loader> as the moon opens (and by every path that skips it). */
export function markLoaderDone() {
  const s = state();
  if (s !== "pending" && s !== "playing") return;
  document.documentElement.setAttribute(LOADER_ATTR, "opening");
  window.dispatchEvent(new Event(doneEvent));
}

/** The flight through the tag has started (before the page changes). */
export function startDive() {
  document.documentElement.setAttribute(DIVE_ATTR, "flying");
}

/** The hole is open enough: the new page's hero starts rising. */
export function markDiveDone() {
  if (diveState() !== "flying") return;
  document.documentElement.setAttribute(DIVE_ATTR, "opening");
  window.dispatchEvent(new Event(doneEvent));
}

/** The flight is over, however it ended: nothing waits for it any more. */
export function endDive() {
  markDiveDone();
  document.documentElement.removeAttribute(DIVE_ATTR);
}

/** Run cb once the loader has opened. Returns an unsubscribe function. */
export function onLoaderDone(callback: () => void) {
  if (!loaderWaiting()) {
    callback();
    return () => {};
  }
  window.addEventListener(doneEvent, callback, { once: true });
  return () => window.removeEventListener(doneEvent, callback);
}

/**
 * When a hero's opening plays: as the loader opens if it's showing,
 * otherwise (a refresh, another page) two frames from now, so the work that
 * follows hydration (measuring, refreshing triggers) lands on frames that
 * still show the start state, not on the first moves. Returns a cancel
 * function.
 */
export function onHeroStart(callback: () => void) {
  if (loaderWaiting()) return onLoaderDone(callback);
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(callback);
  });
  return () => cancelAnimationFrame(frame);
}

/**
 * Run cb once the loader is completely gone, opening included, and no flight
 * through a tag is on (at once if there's neither), for heavier work that
 * would make the opening stutter: starting a video, re-measuring the page.
 * Returns an unsubscribe function.
 */
export function whenLoaderGone(callback: () => void) {
  const root = document.documentElement;
  const busy = () => root.hasAttribute(LOADER_ATTR) || root.hasAttribute(DIVE_ATTR);
  if (!busy()) {
    callback();
    return () => {};
  }
  const observer = new MutationObserver(() => {
    if (busy()) return;
    observer.disconnect();
    callback();
  });
  observer.observe(root, { attributes: true, attributeFilter: [LOADER_ATTR, DIVE_ATTR] });
  return () => observer.disconnect();
}

/**
 * Hero opening, on <html data-intro>, on every full page load (motion
 * allowed). Without it a refresh painted the hero, then hid it once the code
 * ran (0.15–0.25 s later on a phone) and played it in: a blink. Now the
 * head script sets data-intro before the first paint and the hero's pieces
 * wait hidden (globals.css: RevealSequence steps and [data-intro-hold]).
 * RevealSequence calls markIntroReady() as soon as it has set their GSAP
 * start states, in the same frame. If the code never runs, the script's own
 * failsafe shows everything after INTRO_FAILSAFE_MS; with JavaScript off it
 * never runs, so nothing is hidden. Client-side page changes don't need it
 * (nothing is painted before the code runs).
 */
export const INTRO_ATTR = "data-intro";
export const INTRO_FAILSAFE_MS = 3000;

/** The hero has set its own start states: show what was waiting. */
export function markIntroReady() {
  document.documentElement.removeAttribute(INTRO_ATTR);
}

/** Inline script for <head>, before the first paint (see INTRO_ATTR). */
export const introHeadScript = `(() => {
  try {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    root.setAttribute("${INTRO_ATTR}", "");
    setTimeout(() => root.removeAttribute("${INTRO_ATTR}"), ${INTRO_FAILSAFE_MS});
  } catch {}
})();`;

/**
 * Inline script for <head>: runs before first paint and decides whether the
 * loader shows. With JavaScript off it never runs, so the page is never
 * covered or locked. If the bundle never starts the loader, it gives up after
 * LOADER_FAILSAFE_MS (the CSS hides the overlay at the same moment).
 */
export const loaderHeadScript = `(() => {
  try {
    if (sessionStorage.getItem("${LOADER_SEEN_KEY}")) return;
    sessionStorage.setItem("${LOADER_SEEN_KEY}", "1");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || performance.now() > ${LOADER_LATE_START_MS}) return;
    const root = document.documentElement;
    root.setAttribute("${LOADER_ATTR}", "pending");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    setTimeout(() => {
      if (root.getAttribute("${LOADER_ATTR}") !== "pending") return;
      root.removeAttribute("${LOADER_ATTR}");
      history.scrollRestoration = "auto";
      window.dispatchEvent(new Event("${doneEvent}"));
    }, ${LOADER_FAILSAFE_MS});
  } catch {}
})();`;
