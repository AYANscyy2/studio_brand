@AGENTS.md

# d2a Studio — site

Marketing site for d2a Studio ("dream to action"), a small web studio that turns
Instagram-first brands (fashion, jewellery, skincare, bakery/food, cafés) into
proper online stores, and builds sites for creators. Founder: Mohammed Ayan;
co-founders: Shreeya Mahapatra and Dhrutinandan Swain.
Live at d2astudio.in.

## How to work in this repo (read first)

- **Start every session by reading `PROGRESS.md`.** Do only the phase marked
  `← NEXT`, then stop. Don't start the next phase in the same session. If a
  prompt adds a new phase while another is still `← NEXT`, ask which comes first.
- Don't read the whole repo. Open only the files the current phase touches.
- For anything bigger than a small fix: plan first (files you'll add, change
  and delete, and how the pieces fit), show it, and wait for an OK.
- Before saying a phase is done: `npm run lint` and `npm run build` pass, and the
  changed pages look right at 390×844 and 1440×900, judged by what's above the
  fold, plus reduced motion and JavaScript off.
- End every session by updating `PROGRESS.md`: tick tasks, move `← NEXT`, add a
  short Session log entry, list anything you need from Ayan under
  "Needs from Ayan". Then commit: `phase N: <what changed>`.
- If something is missing (a photo, real client details), don't invent it. Add
  `TODO(ayan)` in `content/site.ts`, hide that UI when the value is empty, and
  list it in PROGRESS.md.
- Ask before adding any new dependency.
- **This repo is public.** Keep private business details out of code, comments,
  this file and PROGRESS.md: private or founding rates, other businesses Ayan is
  part of, client results not yet approved for publishing, and any secrets.

## One source of truth

Brand tokens (Ink `#0E0E0E`, Ivory `#F7F3EC`, Wine `#A84D74`; Fraunces logo /
one italic word, Epilogue headings, Manrope body) and all prices, payment terms
and contact details come from one place: tokens in `app/globals.css` (`@theme`),
content in `content/site.ts`, video paths in `content/videos.ts`. When any of
them changes, update every page and component that uses it in the same session.
Never hard-code a one-off colour, font, price, percentage or contact detail.

## Stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 (`@theme` in
  `app/globals.css`), npm only (`package-lock.json`; no yarn).
- Server Components by default; add `"use client"` only where there is state or
  a browser API.
- Static export (`output: "export"`, `images.unoptimized: true`) on Cloudflare
  Pages. Every dynamic route needs `generateStaticParams`. No route handlers or
  server actions.
- The only server code is one Cloudflare Pages Function,
  `functions/api/submit.ts` (outside Next). Forms post to it with `fetch`; it
  saves the entry to MongoDB (`mongodb` driver, collection `enquiries`) and
  forwards it to the Google Apps Script web app (`scripts/apps-script.gs`),
  which appends a Sheet row and emails business@d2astudio.in. Secrets
  (`MONGODB_URI`, `APPS_SCRIPT_URL`) live in Cloudflare, never in the client;
  runtime flags in `wrangler.toml`. Field lists: `lib/forms.ts`. A new form
  needs its entry in `FORMS` in the Apps Script, and Ayan has to redeploy it:
  list that under "Needs from Ayan".

## Motion (keep it — it's part of the brand)

The site's hand-made, creative feel comes from its motion: the first-visit
loader, the custom cursor (`components/KineticCursor.tsx`), Lenis smooth scroll
(`components/SmoothScroll.tsx`), GSAP + ScrollTrigger + SplitText text reveals,
and framer-motion where it's already used.

- **Reuse, don't reinvent.** Shared motion lives in `components/motion/`
  (exported from `components/motion/index.ts`; timings in `presets.ts`). New
  sections use those pieces so the whole site moves the same way. Extend the
  kit rather than forking it.
- GSAP: use `useGSAP` with a scope ref so everything cleans up on route change;
  register plugins once; call `ScrollTrigger.refresh()` after fonts and images
  load.
- Set hidden start states inside GSAP (`gsap.from` / `fromTo`), never in CSS,
  so content is still visible if JavaScript fails. Never hide content with CSS
  keyed on loader attributes. One exception: the hero's sequence steps
  (`[data-reveal-step]`, `[data-intro-hold]`) are hidden from the first paint
  by `html[data-intro]`. A head script sets it (not under reduced motion) and
  clears it after 3 s on its own; `RevealSequence` clears it as soon as its
  timeline is built. This way a refresh never paints the hero and then blinks
  it away to replay it.
- No state inside `:has()` (`:has(:focus)`, `:has(:checked)`,
  `:has(:focus-visible)`, even nested in `:is()`). Chromium then restyles the
  whole page (~1,700 elements) every time an element is inserted, and SplitText
  inserts hundreds at once: refresh and page changes froze for 0.6–2.6 s. Use
  `focus-within:`, `peer-*:` or a sibling selector (`[input:checked+&]:`).
  Attribute-only `:root:has([data-…])` is fine.
- `prefers-reduced-motion: reduce` → no loader, no cursor, no smooth scroll,
  text appears without the reveal, videos show their poster only.
- Custom cursor and Lenis only on `(pointer: fine)`; touch devices keep the
  normal cursor and native scrolling.
- Loader: short, first page of a session only (sessionStorage), never an
  overlay that blocks the page, and the navbar is visible from the first frame.
  Anything that waits for it uses `onLoaderDone()` (`loader-events.ts`); heavy
  work (starting a video, re-measuring the page) uses `whenLoaderGone()`, so
  the opening stays smooth. Both also wait for the flight through a price tag
  (`html[data-dive]`). Its intro is CSS (transforms and opacity only), so
  it plays from the first frame while the page's code loads. No number: the
  waxing moon is the progress (a counter stalls while the page loads). The hero
  starts rising just before the moon opens, so it never opens onto an empty hero.
  With no loader (a refresh, a later page), the hero starts two frames after
  it's built (`onHeroStart`), so its first frames aren't lost in hydration.
  The navbar drop-in and `Reveal trigger="loader"` (the WhatsApp button) play
  only behind the loader; without it they're simply there.
- Calm, quick reveals, so nothing on screen waits to appear. On scroll only
  headings (words), images and cards move, in under a second, starting as they
  come on screen (`presets.ts`). Paragraphs, list items, links and buttons are
  simply there: `Reveal` "fade", `RevealText` "lines" and `Stagger` "fade" don't
  animate on scroll (they still play inside a hero's `RevealSequence`).
  Big text rises word by word with `EASE.rise` (power3.out): 0.9 s a word,
  0.05 s apart (hero: 1 s, 0.07 s apart).
- Scroll reveals are set up only when they come within half a screen
  (`whenNear`, `near.ts`), never all at once on load. One that's already on
  screen (a refresh halfway down) is left as painted, never hidden and
  replayed. The same for anything else that plays: a start frame is set
  while it's still off screen (the problem slider), and nothing shows for a
  moment and then goes (the offer pill waits for its first checks).
- Whatever depends on the scroll position must be right on the first frame
  of a refresh: the navbar's look is `html[data-nav-look]`, set by a head
  script (`nav-look.ts`) before the page's code runs, then kept up to date
  by the navbar.
- Split text is put back once its reveal has played. A font face loading makes
  every still-split heading re-split at once, so a component that brings a new
  face (the offer popup's italic) loads it ahead, when the page is idle.
- Nothing pops up mid-scroll: the offer popup waits until scrolling has stopped.
  On phones, one floating button at a time (WhatsApp, or the offer pill at the
  prices). `data-offer-zone` = when the pop-up may open; `data-offer-prices` =
  where "See the prices" goes.
- Sticky layouts use CSS `position: sticky`, not GSAP pinning. On mobile, keep
  the reveals but make them shorter and cheaper (headings still split by
  words, set up near the screen; no pinning; heroes scroll normally on phones).
  Exception to "no pinning" on phones: the home work section uses a sticky
  stage on every screen size.
- Home packages are price tags on a pole (`PackageRail`). On phones they stack
  with CSS sticky; nothing is pinned.
- "Compare packages" flies through the hole in a price tag into /pricing
  (`components/home/through-tag`). The hero behind it has to be ink.
- /pricing: cloth rolls that unroll and pads that tear, with CSS sticky.
  Numbers in `PRICING_PRESET`. Below 540px of height, under reduced motion and
  without JS it's all laid out flat.
- Never tween transforms on an element hidden with `display: none` (e.g. the
  unused one of two layouts that are both in the HTML): GSAP moves it into
  `<html>` to measure it, which restyles the whole page each time. Animate only
  the elements on show (`el.getClientRects().length > 0`).

## Videos

All in `public/video/`, paths in `content/videos.ts`. Every video ships as
`name.webm` (VP9), `name.mp4` (H.264, for iPhones) and `name.webp` (poster).
Nothing is baked into a video that could change: no prices, percentages,
client names or offer terms (put those in HTML over or beside it).

- **Loops** (`LoopVideo`): muted background loops with a wide 1920×1080 cut and
  a tall 1080×1920 `-mobile` cut; poster = first frame. Only where they earn
  it: landing-page heroes (home, /creators). Inner pages get a compact hero and at most the light `ambient` loop.
  /about and /contact use no loop: their night heroes are still images and HTML.
  Loops load near the screen, play only on screen and have a pause button.
- **Step videos** (`StepVideo`, "How it works"): square 1440×1440, 3.6 s, play
  once and hold the last frame; poster = final frame. Their card background
  must be exactly `--color-ivory-deep` (`#EEE7DC`) so the video edge disappears.
- Real content first: never fill empty space with a video where the page's own
  content (prices, the form, contact options, real work) could go.

## Content rules

- **All contact details, links, packages, payment terms, process steps,
  clients and FAQ live in `content/site.ts`.** Components import from there; no
  hard-coded emails, numbers or prices anywhere else.
- Real content only: no invented team members, stats, testimonials, awards or
  projects. The only clients are Bombay Creamery, Unplan and Zharnyx. Show
  client results only once Ayan says the client has approved them.
- Godhuli and Visus are d2a's own builds. They're always labelled "Our own
  build", never shown as clients.
- The problem slider shows example products, always labelled "for example".
  They are not clients.
- Rolls, pads and the quote on /pricing read from `content/site.ts`. Change a
  price there and the whole page follows.
- No crossed-out prices, fake urgency or countdowns. Prices are final with no
  GST added (d2a isn't GST-registered); say "no GST added" where prices appear.
- The main offer is a free concept (`/concept`): no advance, no obligation.
- Tone: warm, plain, confident. Short sentences. Talk to the brand owner
  ("your Instagram", "your customers"), not about "digital experiences".
- Indian English and ₹ prices formatted as `₹17,999`.

## Brand

| Token | Value | Use |
|---|---|---|
| Ink | `#0E0E0E` | dark sections (hero, footer), body text on ivory |
| Ivory | `#F7F3EC` | page background, text on ink |
| Wine | `#A84D74` | the "2" in the logo, links, ONE primary button style, accents |
| Ivory deep | `#EEE7DC` | step-video cards (matches the videos' background), the problem slider's store side, the Store price tag (home) and Store's cloth and pad (/pricing) |
| Plum / plum soft | `#1C1218` / `#35262E` | the problem slider's feed side and its DM bubbles, the Signature price tag (home) and Signature's cloth and pad (/pricing) |
| Tag paper | `#FFFDF9` | the Launch price tag (home), and Launch's cloth and pad, the tear-off strips and the quote's paper (/pricing; `tag-paper`, not the slip's Paper) |
| Foil | `#E3B48C` | Signature only: the price tag's gold text, ticks and thread (home), its gold lettering on /pricing |
| Dusk / dusk deep, sand, flare (+ peach, rose) | `#46293A` / `#24171E`, `#F3DCC4`, `#FFFDF8` | the footer eclipse: sky glow, horizon line, the ring's bright spot; also the night heroes' dust (sand), the slip's glow (rose) and the /about bill's paper (flare) |
| Night / night deep | `#40253A` / `#27191F` | the /about and /contact night heroes' sky only (`NightSky`) |
| Paper | `#FBF6EE` | the order slip on /contact (`Paper`) |

- Layout: ivory pages with ink sections for hero and footer. The footer is
  the one ending on every page: the eclipse scene with the call to action
  inside the moon (`components/layout/Footer.tsx`); pages add no CTA section.
  Full-screen heroes only on landing pages (home, /creators); every other page
  uses the compact `PageHero` so its real content shows in the first screen.
  /about and /contact have their own night heroes (moon phases, order slip)
  instead of `PageHero`, and /pricing opens straight onto its rolls: the
  whole dark part (rolls, pads, quote) is one ink block.
  The home work section (`WorkFlight`): plain ink, one warm light behind the
  screen. No dots, borders, progress bars or coloured glows. The photos that
  fly past are wine, like the wall's posters (`scripts/wine-photos.mjs`);
  the screens and page shots stay in real colour.
  Over an ink hero the navbar is see-through with the ivory logo and an
  outline button; over ivory sections it's an ivory bar with the ink logo and
  the wine button.
- Wine on ivory passes contrast. Wine on ink does not for body text: on dark
  sections, use wine only for large text, shapes or buttons with ivory text, or
  use the lighter `wine-light` tint that passes 4.5:1.
- Fonts (via `next/font/google`): **Fraunces** for the logo and the italic
  accent word; **Epilogue** for headings and big numerals; **Manrope** for
  body and UI. One Fraunces italic word per page; /pricing has three, one per
  part.
- Wordmark (`components/Logo.tsx`, the kit's artwork): "d2a" in Fraunces with
  a swash italic "2" in Wine, plus "STUDIO" in Manrope with wide tracking.
  Minimum 96px wide. Clear space = height of the "a".
- The giant "d2a" in the footer is the one place the name appears without
  STUDIO. It comes from the inline SVG in `FooterName.tsx`.
- Symbol (crescent moon + upward arrow forming a "d") is for favicon and
  Instagram only; never next to the wordmark.
- Logo files: `assets/d2a-logo-kit/` (wordmark, symbol, social, web icons;
  see its README). `Logo.tsx` uses trimmed copies in `public/brand/`;
  `scripts/brand-images.mjs` builds the favicon, icons and OG image from it.
- Every design has a desktop and a phone version. Mobile-first: design at
  390px, then scale up; a change to one is made to both.

## Site map

`/` · `/work` · `/work/[slug]` · `/pricing` · `/concept` (free concept request
form) · `/creators` (creator packages + free creator concept form) · `/about` ·
`/contact` · `/terms` · custom 404.
`/creators` isn't in the main navbar (brands come first); it's linked from the
footer and from /pricing. Old `/projects/[slug]` and `/aboutus` are removed.