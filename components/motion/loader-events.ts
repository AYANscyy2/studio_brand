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
 * unless the loader is still pending or playing.
 */

export const LOADER_ATTR = "data-loader";
export const LOADER_SEEN_KEY = "d2a-loader-seen";
const doneEvent = "d2a:loader-done";
/** If the head script itself runs later than this (a slow page), no loader: the visitor has waited enough. */
export const LOADER_LATE_START_MS = 4000;
/** If the bundle never starts the loader, the head script gives up after this. */
export const LOADER_FAILSAFE_MS = 6000;

function state() {
  return typeof document === "undefined" ? null : document.documentElement.getAttribute(LOADER_ATTR);
}

/** The page is still covered and waiting: pending or playing. */
export function loaderWaiting() {
  const s = state();
  return s === "pending" || s === "playing";
}

/** Called by <Loader> as the moon opens (and by every path that skips it). */
export function markLoaderDone() {
  const root = document.documentElement;
  if (!loaderWaiting()) return;
  root.setAttribute(LOADER_ATTR, "opening");
  window.dispatchEvent(new Event(doneEvent));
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
 * Run cb once the loader is completely gone, opening included (at once if
 * there's none), for heavier work that would make the opening stutter:
 * starting a video, re-measuring the page. Returns an unsubscribe function.
 */
export function whenLoaderGone(callback: () => void) {
  const root = document.documentElement;
  if (!root.hasAttribute(LOADER_ATTR)) {
    callback();
    return () => {};
  }
  const observer = new MutationObserver(() => {
    if (root.hasAttribute(LOADER_ATTR)) return;
    observer.disconnect();
    callback();
  });
  observer.observe(root, { attributes: true, attributeFilter: [LOADER_ATTR] });
  return () => observer.disconnect();
}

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
