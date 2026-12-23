/**
 * The navbar's look (globals.css, "Navbar looks"): "top" at the top of the
 * page, "hero" while still over the ink hero, "page" once the section after
 * the hero has reached the navbar.
 *
 * It sits on <html>, not the header, so the head script can set it on the
 * very first frame, from the scroll position the browser has put back: a
 * refresh halfway down the page used to show the see-through hero look over
 * ivory (only the wine "2" visible) until the page's code ran. The navbar
 * (Navbar.tsx) takes over once it runs, with the same rule (navLook).
 */
export const NAV_LOOK_ATTR = "data-nav-look";

/**
 * Set with each look the head script sets, for one frame: that change lands
 * at once. The browser has already styled the navbar once (no look yet) to
 * put the scroll back, so without it the colours would fade in over 0.4 s.
 */
export const NAV_INSTANT_ATTR = "data-nav-instant";

/** scrollY at or under which the navbar has its "top" look. */
export const NAV_TOP_Y = 8;

export type NavLook = "top" | "hero" | "page";

/**
 * The look for the current scroll. The hero is held still while the section
 * after it slides over (ScrollFog), so this reads that section's position,
 * not the scroll. Keep in step with navLookHeadScript.
 */
export function navLook(nav: HTMLElement, hero: Element | null): NavLook {
  if (window.scrollY <= NAV_TOP_Y) return "top";
  const next = hero?.nextElementSibling ?? null;
  if (hero && (!next || next.getBoundingClientRect().top > nav.offsetHeight)) return "hero";
  return "page";
}

export function setNavLook(look: NavLook) {
  const root = document.documentElement;
  if (root.getAttribute(NAV_LOOK_ATTR) !== look) root.setAttribute(NAV_LOOK_ATTR, look);
}

/**
 * Inline script for <head>: sets the look before the first paint (in the
 * first animation frame, once the navbar is parsed) and again on each scroll
 * until the page has loaded (by then the browser has put the scroll back and
 * the navbar's own code runs), each time at once (NAV_INSTANT_ATTR). Without
 * JavaScript nothing sets it, which reads as "top". Same rule as navLook.
 */
export const navLookHeadScript = `(() => {
  try {
    const root = document.documentElement;
    let frame = 0;
    let loaded = false;
    const set = () => {
      frame = 0;
      const nav = document.querySelector("[data-nav]");
      if (!nav) {
        if (!loaded) schedule();
        return;
      }
      const hero = document.querySelector("[data-ink-hero]");
      const next = hero && hero.nextElementSibling;
      const look = scrollY <= ${NAV_TOP_Y} ? "top"
        : hero && (!next || next.getBoundingClientRect().top > nav.offsetHeight) ? "hero"
        : "page";
      if (root.getAttribute("${NAV_LOOK_ATTR}") === look) return;
      root.setAttribute("${NAV_LOOK_ATTR}", look);
      root.setAttribute("${NAV_INSTANT_ATTR}", "");
      requestAnimationFrame(() => root.removeAttribute("${NAV_INSTANT_ATTR}"));
    };
    const schedule = () => {
      frame = frame || requestAnimationFrame(set);
    };
    schedule();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("load", () => {
      loaded = true;
      removeEventListener("scroll", schedule);
      schedule();
    }, { once: true });
  } catch {}
})();`;
