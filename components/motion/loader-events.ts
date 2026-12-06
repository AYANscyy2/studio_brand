/**
 * Replaces the old `window` "loaderComplete" event.
 *
 * The loader only runs on the first visit of a session, so anything waiting
 * for it (hero reveal, navbar slide-in) must also run when there's no loader.
 * onLoaderDone() calls back straight away if the loader isn't showing or has
 * already finished, otherwise it waits for markLoaderDone().
 */

export const LOADER_ATTR = "data-loader";
export const LOADER_SEEN_KEY = "d2a-loader-seen";

let done = false;
const listeners = new Set<() => void>();

function loaderShowing(): boolean {
  return (
    typeof document !== "undefined" &&
    document.documentElement.hasAttribute(LOADER_ATTR)
  );
}

/** Run cb once the loader is gone. Returns an unsubscribe function. */
export function onLoaderDone(cb: () => void): () => void {
  if (done || !loaderShowing()) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Called by <Loader> as its exit animation finishes. */
export function markLoaderDone(): void {
  if (done) return;
  done = true;
  listeners.forEach((cb) => cb());
  listeners.clear();
}

/**
 * Inline script for <head>: runs before first paint and decides whether the
 * loader shows (first visit this session, motion allowed). If JavaScript is
 * off, this never runs and the page is never covered.
 */
export const loaderHeadScript = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!sessionStorage.getItem("${LOADER_SEEN_KEY}")){document.documentElement.setAttribute("${LOADER_ATTR}","")}}catch(e){}`;
