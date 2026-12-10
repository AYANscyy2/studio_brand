/** Only the first home visit holds the hero sequence. Other routes reveal immediately. */
const doneEvent = "d2a:headline-done";
const seenKey = "d2a-loader-seen";

export function homeIntroPending() {
  return document.documentElement.dataset.loader === location.pathname;
}

export function markLoaderDone() {
  if (!document.documentElement.hasAttribute("data-loader")) return;
  delete document.documentElement.dataset.loader;
  window.dispatchEvent(new Event(doneEvent));
}

export function onLoaderDone(callback: () => void) {
  if (!homeIntroPending()) {
    callback();
    return () => {};
  }
  window.addEventListener(doneEvent, callback, { once: true });
  return () => window.removeEventListener(doneEvent, callback);
}

// Keep the deadline independent of hydration: even a missing heading cannot hold the page.
export const loaderHeadScript = `(() => {
  try {
    if (sessionStorage.getItem("${seenKey}")) return;
    sessionStorage.setItem("${seenKey}", "1");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || performance.now() > 4000) return;
    const root = document.documentElement;
    const path = location.pathname;
    if (path === "/" || path === "/index.html") {
      root.dataset.loader = path;
      setTimeout(() => {
        if (!root.hasAttribute("data-loader")) return;
        delete root.dataset.loader;
        window.dispatchEvent(new Event("${doneEvent}"));
      }, 3500);
    } else {
      root.dataset.firstVisit = path;
      setTimeout(() => delete root.dataset.firstVisit, 4000);
    }
  } catch {}
})();`;
