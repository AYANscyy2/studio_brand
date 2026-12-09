@AGENTS.md

# d2a Studio — site rebuild

Marketing site for d2a Studio ("dream to action"), a solo web studio that turns
Instagram-first brands (fashion, jewellery, skincare, bakery/food, cafés) into
proper online stores. Founder: Mohammed Ayan. Domain: d2astudio.in.

## How to work in this repo (read first)

- **Start every session by reading `PROGRESS.md`.** Do only the phase marked
  `← NEXT`, then stop. Don't start the next phase in the same session.
- Don't read the whole repo. Open only the files the current phase touches.
- Before saying a phase is done: `npm run lint` and `npm run build` pass, and the
  changed pages look right at 390px wide and at 1440px.
- End every session by updating `PROGRESS.md`: tick tasks, move `← NEXT`, add a
  short Session log entry, list anything you need from Ayan under
  "Needs from Ayan". Then commit: `phase N: <what changed>`.
- If something is missing (a photo, real client details), don't invent it. Add
  `TODO(ayan)` in `content/site.ts`, hide that UI when the value is empty, and
  list it in PROGRESS.md.
- Ask before adding any new dependency.

## Stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 (`@theme` in
  `app/globals.css`), npm only (`package-lock.json`; no yarn).
- Server Components by default; add `"use client"` only where there is state or
  a browser API.
- Target: static export (`output: "export"`, `images.unoptimized: true`) so the
  site can go on Cloudflare Pages. Every dynamic route needs
  `generateStaticParams`. No route handlers or server actions.
- The only server code is one Cloudflare Pages Function,
  `functions/api/submit.ts` (outside Next). Forms post to it with `fetch`; it
  saves the entry to MongoDB (`mongodb` driver, collection `enquiries`) and
  forwards it to the Google Apps Script web app (`scripts/apps-script.gs`),
  which appends a Sheet row and emails business@d2astudio.in. Secrets
  (`MONGODB_URI`, `APPS_SCRIPT_URL`) live in Cloudflare, never in the client;
  runtime flags in `wrangler.toml`. Field lists: `lib/forms.ts`.

## Motion (keep it — it's part of the brand)

The site's hand-made, creative feel comes from its motion. Keep all of it:
the loader (`components/landing/Loader.tsx`), the custom cursor
(`components/KineticCursor.tsx`), Lenis smooth scroll
(`components/SmoothScroll.tsx`), GSAP + ScrollTrigger + SplitText text reveals,
and framer-motion where it's already used.

- **Reuse, don't reinvent.** Shared motion lives in `components/motion/`
  (built in Phase 0). New sections use those pieces so the whole site moves
  the same way. Match the existing feel: `--ease-kinetic`, the stagger timings
  and the reveal styles already in the landing components.
- Restyle the loader and cursor for the ivory / ink / wine palette.
- GSAP: use `useGSAP` with a scope ref so everything cleans up on route change;
  register plugins once; call `ScrollTrigger.refresh()` after fonts and images
  load.
- Set hidden start states inside GSAP (`gsap.from` / `fromTo`), never in CSS,
  so content is still visible if JavaScript fails.
- `prefers-reduced-motion: reduce` → no loader, no cursor, no smooth scroll,
  and text appears without the reveal.
- Custom cursor only on `(pointer: fine)`; touch devices keep the normal one.
- Loader: short, and only on the first visit of a session (sessionStorage),
  not on every page change.
- On mobile, keep the reveals but make them shorter and cheaper (fewer split
  lines, no pinning).

## Content rules

- **All contact details, links, packages, clients and FAQ live in
  `content/site.ts`.** Components import from there; no hard-coded emails,
  numbers or prices anywhere else.
- Real content only: no invented team members, stats, testimonials, awards or
  projects. The only clients are Bombay Creamery, Unplan and Zharnyx.
- No crossed-out prices, fake urgency or countdowns.
- Tone: warm, plain, confident. Short sentences. Talk to the brand owner
  ("your Instagram", "your customers"), not about "digital experiences".
- Indian English and ₹ prices formatted as `₹17,999`.

## Brand

| Token | Value | Use |
|---|---|---|
| Ink | `#0E0E0E` | dark sections (hero, final CTA, footer), body text on ivory |
| Ivory | `#F7F3EC` | page background, text on ink |
| Wine | `#A84D74` | the "2" in the logo, links, ONE primary button style |

- Layout: ivory pages with ink sections for hero, final CTA and footer.
- Wine on ivory passes contrast. Wine on ink does not for body text: on dark
  sections, use wine only for large text, shapes or buttons with ivory text, or
  use a lighter wine tint that passes 4.5:1.
- Fonts (via `next/font/google`): **Fraunces** for the logo and at most one
  italic accent word per page; **Epilogue** for headings; **Manrope** for body
  and UI.
- Wordmark (`components/Logo.tsx`, the kit's artwork): "d2a" in Fraunces with
  a swash italic "2" in Wine, plus "STUDIO" in Manrope with wide tracking. Minimum 96px wide. Clear space = height of the "a".
- Symbol (crescent moon + upward arrow forming a "d") is for favicon and
  Instagram only; never next to the wordmark.
- Logo files: `assets/d2a-logo-kit/` (wordmark, symbol, social, web icons;
  see its README). `Logo.tsx` uses trimmed copies in `public/brand/`;
  `scripts/brand-images.mjs` builds the favicon, icons and OG image from it.
- Mobile-first. Design at 390px, then scale up.

## Site map

`/` · `/work` · `/work/[slug]` · `/pricing` · `/concept` (free concept request
form) · `/about` · `/contact` · `/terms` · custom 404.
Old `/projects/[slug]` and `/aboutus` are removed.
