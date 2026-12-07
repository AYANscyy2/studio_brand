# PROGRESS — d2a site rebuild

How to use: read this at the start of every session. Do only the phase marked
`← NEXT`. At the end, tick what's done, move `← NEXT`, add a Session log entry,
and commit.

---

## Phase 0 — Clean up and set foundations ✓ (2026-12-06)

- [x] Delete `yarn.lock` (keep npm and `package-lock.json`)
- [x] Build the motion kit in `components/motion/`: pull the repeated GSAP code
      (SplitText reveals, ScrollTrigger fade-ups, staggers, marquee) out of the
      landing / about / project components into reusable pieces, e.g.
      `RevealText`, `Reveal`, `Stagger`, `Marquee`, plus a `useReducedMotion`
      hook. Same look and timings as now.
- [x] Keep `Loader`, `KineticCursor`, `SmoothScroll`; restyle them for ivory /
      ink / wine; loader once per session; cursor only on `(pointer: fine)`;
      all three off under `prefers-reduced-motion`
- [x] Delete `app/aboutus/` (duplicate of `/about`)
- [x] Delete the invented projects in `types/project.ts` (Aether, Lumina,
      Liquid Dynamics, Core Archive) and the hard-coded ones in `app/work/page.tsx`
- [x] Remove `console.log(slug)` in `app/projects/[slug]/page.tsx`
- [x] `next.config.ts`: `output: "export"`, `images.unoptimized: true`; drop the
      deprecated `images.domains`
- [x] `globals.css`: replace the grey theme with Ink / Ivory / Wine tokens (see
      CLAUDE.md); ivory default background
- [x] `app/layout.tsx`: add Fraunces; metadata to `d2astudio.in`, title
      "d2a Studio", honest description; remove `@d2astudio` twitter creator
- [x] Create `content/site.ts` (contact, socials, nav, packages, clients, FAQ)
      with the values under "Facts" below
- [x] Create `components/Logo.tsx` (wordmark, horizontal + stacked variants)
- [x] Replace boilerplate README with a short one (what this is, how to run,
      where content lives, how to deploy)
- [x] `npm run lint && npm run build` pass (pages may look bare; that's fine)

## Phase 1 — Layout shell ✓ (2026-12-06)

- [x] Navbar: wordmark, links (Work, Pricing, About, Contact), wine button
      "Get a free concept" → `/concept`; sticky, ivory
- [x] Mobile menu: keep the current animated menu, restyled; closes on route
      change and Escape; focus trapped
- [x] Footer (ink): wordmark, email, WhatsApp, Instagram, links, `© {current year}`
- [x] Floating WhatsApp button on mobile only (prefilled message from content)
- [x] 404 page in the new style
- [x] Shared `Section`, `Container`, `Button` (primary wine / secondary outline)

## Phase 2 — Home page ✓ (2026-12-06)

Notes from Phase 1:
- The navbar is now `position: sticky` and sits in the page flow, 72px tall
  (`h-nav`, `--spacing-nav`). Pages no longer need top padding to clear it;
  the old `pt-40` offsets on /work, /about and /contact now add extra space,
  so drop them as each page is rebuilt.
- The old Hero's height is a temporary `calc(100svh - var(--spacing-nav))`
  so it fits under the nav. The new hero should do the same.
- Build sections from `components/Section.tsx` (`tone="ivory" | "ink"`),
  `components/Container.tsx` and `components/Button.tsx` (`href` → Link;
  `variant="primary"` wine, `variant="secondary"` outline;
  `tone="ivory"` on ink sections).
- Shell parts live in `components/layout/`; nav and menu timings are
  `NAV_PRESET` and `MENU_PRESET` in `components/motion/presets.ts`.

Order (from the plan):
- [x] Hero (ink): "Your Instagram, turned into a store." + one line on what d2a
      does; primary CTA free concept, secondary "See our work"
- [x] Proof strip: the 3 real clients (name + what they are), linked to case studies
- [x] Problem: "DM for price" — customers drop off in DMs; no checkout, no trust
- [x] What you get: Instagram → store (products, variants, bag, Razorpay checkout,
      WhatsApp ordering, order alerts)
- [x] Work: 3 case-study cards
- [x] Packages: summary of the 3 tiers → `/pricing`
- [x] Process: steps + 30/40/30 payment
- [x] Free concept explainer: what it is, who qualifies, no obligation
- [x] FAQ (from content)
- [x] Final CTA (ink) + WhatsApp
- [x] Every section uses the motion kit (text reveals on headings, staggered
      cards, marquee for the client names or niches)
- [x] Delete old landing components only after their animations live in the
      motion kit (Craft, Capabilities, etc.)

Notes from Phase 0:
- Hero and Works already use the kit (`RevealSequence`, `RevealText`,
  `Reveal`, `Stagger`); Marquee lives in `components/motion/`.
- Old sections with hard-coded black backgrounds (Capabilities, Process,
  Pricing, Faq, Contact) are hard to read now that the legacy colour tokens
  map to ink. They get replaced here; then remove the legacy aliases block
  in `globals.css`.

## Phase 3 — Work ✓ (2026-12-07)

Notes from Phase 2:
- Home sections live in `components/home/`. The home Work cards and the
  proof strip already link to `/work/[slug]`, so those URLs must match
  `clients[].slug`. Reuse the card markup in `components/home/Work.tsx`
  (screenshot slot shows only when `screenshots[0]` exists).
- `components/SectionIntro.tsx` = eyebrow + h2 + intro with the standard
  reveals; use it for page sections. `Client.kind` is a short "what they are".
- Section headings: Epilogue semibold, sentence case, `text-4xl md:text-6xl`.
  Eyebrows are `text-ink/70`, not wine: small wine text on the `bg-ink/[0.04]`
  cards is 4.4:1 and fails AA.
- `/about` still links to `/#work`; the home Work section keeps `id="work"`.

- [x] `/work`: grid of the 3 clients from `content/site.ts`
- [x] `/work/[slug]` with `generateStaticParams`: overview, what we built,
      results, screenshots, live link. Hide any block whose content is a TODO
- [x] Rewrite `types/project.ts` to the new, smaller case-study shape
- [x] Delete old `components/project/*` (`app/projects/` was already removed
      in Phase 0)
- [x] `public/_redirects`: `/projects/*  /work/:splat  301`, `/aboutus  /about  301`

## Phase 4 — Pricing, concept form, contact ✓ (2026-12-07)

Direction (agreed with Ayan 2026-12-07, picked from three options): a plain,
easy-to-compare pricing page, and a one-page concept form with a live preview
card. No new dependencies.
- `/pricing`: `PageHero` → three package cards (`Stagger` card; stacked on
  mobile, 3 columns on `lg`): name, price via `formatINR` ("from" for
  Signature), `summary` as the "best for" line, what's included, Launch's
  "not included", a button to `/concept`. No "most popular" badge or any
  other claim we can't back up. → comparison table (must fit 390px without
  page overflow: scroll inside the table or stack rows per feature) →
  30/40/30 terms (`paymentTerms`) + "timeline starts when your content
  arrives" → bundled (domain, basic SEO, analytics), third-party costs at
  cost, you own everything → care plan → sample quote, labelled "Sample",
  built only from real prices → FAQ (`Accordion` + `faq`) → `FinalCta`.
- `/concept`: `PageHero`, then one page with the form in three groups:
  "Your brand" (name, brand, Instagram handle with a fixed "@" prefix,
  current site), "What you sell" (what you sell — the `niches` plus
  "Something else" — and price range), "How to reach you" (WhatsApp, email,
  message). Honeypot, client-side validation, success and error states.
  Beside it on `lg` (sticky), above the submit button on mobile: a preview
  card that fills in as they type ("A store concept for @handle", brand,
  what they sell), with a short fade when the text changes; it's
  `aria-hidden`, since the form already holds everything. No `FinalCta`.
  If simple, also give the form a plain `action`/`method="post"` to the
  Apps Script URL so it still sends without JS.
- `/contact`: `PageHero` → three large tiles (WhatsApp, email, Instagram,
  from `content/site.ts`) → short form (name, email or WhatsApp, message) on
  the same endpoint, with a honeypot.
- Form fields: rebuild `components/Input.tsx` in the new style (it still
  uses the legacy colour aliases), shared by both forms.
- Content ready in `content/site.ts` (2026-12-07): `packages[].timeline`,
  `carePlan.covers` / `updatesPerMonth`, `priceRanges` (concept form),
  `sampleQuote` (Launch for a 20-product jewellery brand + yearly care plan
  as an optional extra; build its lines from the real prices).
  `paymentSchedule(total)` in `lib/pricing.ts` gives the 30/40/30 amounts in
  whole rupees (₹5,400 + ₹7,200 + ₹5,399 = ₹17,999). Still `TODO(ayan)`,
  UI hidden: Signature inclusions.

Notes from Phase 3:
- Inner pages open with `components/PageHero.tsx` (ink band: eyebrow, h1,
  intro, buttons as children). It runs on `HERO_PRESET`
  (`components/motion/presets.ts`), the same timeline as the home hero, and
  waits for the loader. Use it for /pricing, /concept and /contact; end pages
  with `FinalCta` from `components/home/FinalCta.tsx` where it fits (not on
  /concept, which is the form itself).
- On ivory pages the old `pt-40` offsets go; a `Section` after `PageHero`
  needs no extra top space.
- The theme's spacing overrides make `py-16` = 88px and `py-24` = 136px.
  Two `Section`s in a row stack their padding; trim one side
  (`pb-0 md:pb-0`) when a section continues the one before.
- External links: `target="_blank" rel="noopener noreferrer"` plus a
  `sr-only` "(opens in a new tab)".

Notes from Phase 1:
- `app/contact/page.tsx` renders its own `<main>`, which now sits inside the
  layout's `<main id="main">`. Remove it when rebuilding the page.

- [x] `/pricing`: 3 packages, "best for" line, what's included, comparison table,
      30/40/30 terms, timeline starts when content arrives, third-party costs at
      cost, client owns everything, care plan, sample quote
- [x] `/concept`: form (name, brand, Instagram handle, what you sell, price range,
      current site if any, WhatsApp, email, message) with honeypot, client-side
      validation, success and error states
- [x] `scripts/apps-script.gs` (append to Sheet + email to business@d2astudio.in)
      and setup steps in README
- [x] `/contact`: email, WhatsApp, Instagram, short form (same endpoint)

## Phase 5 — About, terms, polish ← NEXT

Notes from Phase 4:
- Forms: fields come from `components/Input.tsx` (`Input`, `Textarea`,
  `Choices`); each field carries its own error text (`missing` / `invalid`).
  `useFormSubmit()` in `components/form/` does validation (the fields' HTML
  rules), the honeypot, sending and status; `FormParts.tsx` has `Honeypot`,
  `FormSent`, `FormError`. Field `name`s must match `FORMS` in
  `scripts/apps-script.gs`.
- `PackageCard` (`components/PackageCard.tsx`) is shared by home and /pricing.
  /pricing data: `comparison` and `pricingNotes` in `content/site.ts`.
- New kit piece: `SwapText` (fade-up when text changes, `SWAP_PRESET`).
- `--color-error` is now a brand token (form errors only, 5.9:1 on ivory).
  Every other legacy alias is now used only by /about.
- `capitalize()` is in `lib/format.ts`.
- The theme's `h-12` is 64px (spacing override); inputs use `h-14` (56px).
- Inner pages without a FinalCta: /concept and /contact (both are the CTA).

- [ ] `/about`: the old `/aboutus` page now lives in `app/about/page.tsx`. It
      still has invented stats ("99+", "12+") and the "Curators" team
      section; remove both here
- [ ] `/about`: solo founder, real story (d2a = dream to action), how I work;
      founder photo slot hidden until provided
- [ ] `/terms`: plain-language terms (payment 30/40/30, scope, revisions,
      ownership, third-party costs, care plan)
- [ ] Favicon + OG image (use the symbol once its SVG exists; until then, a
      simple "d2a" text OG image)
- [ ] `sitemap.ts`, `robots.ts`
- [ ] Remove the rest of the legacy colour aliases and the `.text-display-lg`,
      `.glass-surface`, `.ghost-border`, `.ambient-shadow` utilities from
      `globals.css` once /about no longer uses them (it's the last user)

## Phase 6 — QA and launch

- [ ] Every page checked at 390px, 768px, 1440px
- [ ] Contrast (WCAG AA), keyboard nav, alt text, one `h1` per page
- [ ] Motion check: no jank on a mid-range Android, no layout jumps after
      reveals, nothing stuck hidden, reduced-motion mode shows everything,
      ScrollTrigger positions right after navigating between pages
- [ ] Lighthouse mobile: performance ≥ 85, accessibility and SEO ≥ 90
- [ ] Search repo for leftover fake content, old emails, `d2astudio.dev`
- [ ] Deploy to Cloudflare Pages (`out/`), connect d2astudio.in, set
      `NEXT_PUBLIC_FORM_ENDPOINT`, send a test form

---

## Facts (source of truth for `content/site.ts`)

- Studio: d2a Studio — "dream to action". Solo founder: Mohammed Ayan.
- Domain: d2astudio.in · Email: business@d2astudio.in
- WhatsApp: +91 77499 77352 → `https://wa.me/917749977352`
- Instagram: @d2astudio.in
- Who it's for: Instagram-first brands across India selling fashion, jewellery,
  skincare, food/bakery, cafés.
- Offer: free concept homepage for qualified brands; fixed scope; pay
  30% to start / 40% on design approval / 30% at launch.
- Packages:
  - **Launch — ₹17,999**: up to 25 products, size/colour variants (no stock
    tracking), bag, Razorpay Checkout on the client's own account, order alerts
    by email/WhatsApp + Google Sheet, WhatsApp ordering, domain, mobile-first.
    Not included: customer accounts, stock, COD, courier integration, order panel.
  - **Store — ₹34,999**: Launch + accounts, stock, COD, courier integration,
    order panel.
  - **Signature — from ₹54,999**: custom design and build for larger catalogues
    and brand-led stores. TODO(ayan): confirm exact inclusions.
  - Care plan: ₹999/month or ₹9,999/year. Covers 4–5 updates a month
    (shown on the site as "up to 5 updates a month").
  - Usual timelines, counted from when the client's content arrives:
    Launch 1–2 weeks, Store 2–4 weeks, Signature 3–5 weeks.
  - Domain, basic SEO and analytics are bundled in all packages.
- Clients (case studies):
  - **Bombay Creamery** — bombaycreamery.co — premium ice-cream brand;
    partner/distributor enquiry site. Lead case study.
  - **Unplan** — gounplan.com — creator-led group travel platform: trip search,
    host dashboard, chat.
  - **Zharnyx** — zharnyx.com — cybersecurity academy: large multi-page site
    with student login.

## Needs from Ayan

- [ ] For each client: overview, results (if any), 3–5 screenshots with their
      pixel sizes (width × height), permission to show
- [ ] Review "What we built" in `content/site.ts` (`clients[].built`). It was
      written only from the Facts above, so it's thin (Bombay Creamery has one
      line); add what else was built
- [ ] Founder photo
- [ ] Symbol (moon + arrow) as SVG, for favicon and OG image
- [ ] Signature package inclusions (its /pricing comparison column stays
      hidden until then: add `"signature"` to `comparison.columns`)
- [ ] Deploy the form script (README → "Forms"), set
      `NEXT_PUBLIC_FORM_ENDPOINT` (`.env.local` + Cloudflare Pages) and send a
      test from /concept. Until then both forms show the error with WhatsApp
      and email links. (Without JS and without the URL, the forms can't send
      at all.)
- [ ] Review the Phase 4 copy (all new, written by Claude): `comparison.note`
      and `pricingNotes` in `content/site.ts` ("we agree what Signature
      includes with you", "no markup", "you own your domain, store and
      content"); page headings ("Know the price first.", "See your store
      first.", "Let's talk."); the form success messages ("We'll look at your
      brand and reply on WhatsApp") and the preview card's note
- [ ] Review the FAQ in `content/site.ts` (written only from the Facts above)
- [ ] Confirm the prefilled WhatsApp message in `content/site.ts`
- [ ] Review the new home page copy in `content/site.ts` (all marked
      `TODO(ayan)`): package one-liners, "What you get" features, process
      steps, free concept wording
- [x] Care plan inclusions and timelines per package (2026-12-07)
- [ ] Review what Claude decided on 2026-12-07 (all in `content/site.ts`):
      examples of a care-plan "update" (new products, price changes, photos,
      text), concept-form price bands (under ₹500 / ₹500–₹1,500 /
      ₹1,500–₹5,000 / over ₹5,000), sample quote example brand, and the
      payment rounding (last payment takes the remainder)
- [ ] Free concept: who qualifies? Any minimum (followers, catalogue size)?
      (`freeConcept.whoFor` in `content/site.ts`)
- [ ] The old brand video (ImageKit `D_A_STUDIO___BRAND_VIDEO…mp4`) was dropped
      from the home page. Want it on /about in Phase 5?

## Decisions

- 2026-12-06: Ivory pages + ink sections, wine accent. Static export →
  Cloudflare Pages (Vercel Hobby is non-commercial). Forms → Apps Script.
- 2026-12-06: Keep all motion (loader, custom cursor, Lenis, GSAP SplitText +
  ScrollTrigger, framer-motion) — it's what makes the site feel hand-made.
  Consolidate it into a shared motion kit and restyle for the new palette.
- 2026-12-06: Navbar is sticky and in the flow, not fixed over the page, so
  no content hides under it. Below `lg` the nav shows only the wordmark and
  the menu button; "Get a free concept" sits inside the menu. Menu panel is
  ink. Floating WhatsApp button is wine with an ivory glyph.
- 2026-12-06: Added `@gsap/react` (official `useGSAP`). Loader progress
  shortened from 3.0s to 1.4s (exit unchanged). Reveals keep their old timings;
  on mobile they split by lines only and run at 0.75× duration.

- 2026-12-06: Home page has no background media: the AI-generated hero image
  and the brand video are gone (faster on mobile, real content only). The
  hero's top label is `studio.meaning` ("dream to action").
- 2026-12-06: Two new motion-kit pieces carry the old landing animations:
  `Timeline` (old Process: scrubbed line, marker pop, connector, card rise)
  and `Accordion` (old FAQ: 0.4s expo.out open/close, one open at a time).
  `Accordion` is built on `<details>` with GSAP, not framer-motion, so the
  answers still open without JS. Capabilities' pinned header became CSS
  `sticky` on `lg` (no GSAP pin, nothing pins on mobile). Craft's
  word-brighten scrub is `ScrubText` on the Problem heading.

- 2026-12-07: Case studies show only real content. `built` was pre-filled from
  the Facts (Ayan's choice); overview, results and screenshots stay hidden
  until sent. Screenshots carry their real pixel size and show uncropped on
  the case study (phone shots capped at `max-w-sm`); the cards crop the first
  one from the top. The case-study "Visit" button is secondary: the wine
  primary stays on the final CTA.

- 2026-12-07: Phase 4 direction (Ayan's pick of three): the pricing page stays
  plain and side by side so packages are quick to compare; the concept form is
  one page with a live preview card, the one playful touch. Rejected: a
  "which package fits?" quiz with a multi-step form (more code), and one
  scrolling band per package (hard to compare).

- 2026-12-07: Ayan gave the care plan (4–5 updates a month) and timelines,
  and left the rest to Claude. Care plan shown as a clear cap, "up to 5".
  Timelines shown as "usually". Payments: first two rounded to whole rupees,
  last one is the remainder, so the parts always equal the price. Price bands
  span bakery/skincare (under ₹500) to jewellery (over ₹5,000). The sample
  quote is Launch, since it's the package most enquiries will start from.

- 2026-12-07: Phase 4 (Ayan's answers): Store also shows "Up to 25"
  products; the comparison table has Launch and Store only until Signature's
  inclusions are known (a note under the table describes Signature); on the
  concept form WhatsApp is required and email optional (used as reply-to).
  Claude's calls: the package cards' buttons are secondary (the wine primary
  is FinalCta's, or the submit button on the form pages); the concept form
  keeps the browser's own validation and posts natively when JS is off; the
  "Something else" field opens in CSS (`:has`), so it isn't required; the
  care plan card shows the yearly saving (₹1,989, worked out from the prices);
  the Apps Script escapes values starting with = + - @ so Sheets doesn't run
  them as formulas.

## Session log

<!-- newest first; 2–3 lines each: date, phase, what changed, anything left -->

- 2026-12-07 · Phase 4: `/pricing` (cards, comparison table, terms, care plan, sample quote, FAQ), `/concept`
  (3-group form + live preview), `/contact` rebuilt (tiles + short form), shared form kit, `PackageCard`,
  `SwapText`, `scripts/apps-script.gs` + README setup. Lint (0 errors) + build pass. Checked /pricing, /concept,
  /contact and home at 390/1440 in normal, reduced-motion and no-JS modes (no overflow, one h1, nothing left
  hidden, no console errors) and 63 scripted form checks against a mock endpoint (validation, focus,
  preview, sticky, error, success, honeypot, no-JS post). The Apps Script was tested with stubbed Google services
  only; it still needs a real deploy.

- 2026-12-07 · Content: package timelines, care plan coverage, concept-form price bands, sample quote and
  `lib/pricing.ts` (`paymentSchedule`) added. Home: "Usually N weeks" on each package card, care plan line and a
  new FAQ "How long does it take?". Lint (0 errors) + build pass; home Packages/FAQ checked at 390/1440.

- 2026-12-07 · Phase 3: `/work` (PageHero + case-study grid shared with the home page) and static
  `/work/[slug]` ×3 (`dynamicParams = false`), `PageHero` + `HERO_PRESET`, new `CaseStudy` type,
  `components/project/` deleted, `public/_redirects`. Lint (0 errors) + build pass. Checked /, /work and all
  three case studies at 390/1440 in normal, reduced-motion and no-JS modes (no overflow, one h1, nothing left
  hidden), the loader, client-side navigation and the 404 for unknown slugs; tested the screenshot and
  overview/results layout with temporary content, then removed it. Redirects only work on Cloudflare Pages.

- 2026-12-06 · Phase 2: new home page (10 sections in `components/home/`, `SectionIntro`, kit `Timeline` +
  `Accordion`), new content in `content/site.ts`, `components/landing/` deleted, unused legacy CSS removed.
  Lint (0 errors) + build pass. Checked at 390/1440 (and 360) in normal, reduced-motion and no-JS modes: no
  overflow, one h1, nothing left hidden, accordion by mouse + keyboard. Links to /work/[slug], /pricing,
  /concept still 404 until Phases 3–4.

- 2026-12-06 · Phase 1: new sticky Navbar, MobileMenu (same animation, focus trap, Escape, closes on route change,
  no more run-on-mount warning), ink Footer, mobile WhatsApp button, 404, skip link, `Section`/`Container`/`Button`.
  Lint (0 errors) + build pass. Checked at 390/1440 in both motion modes, plus 44 scripted menu/focus/scroll checks.
  Links to /pricing, /concept and /terms 404 until Phases 4–5.

- 2026-12-06 · Phase 0: npm-only, static export, brand tokens + Fraunces, `content/site.ts`, `Logo`, motion kit
  (Hero/Works/Marquee migrated). Removed `/aboutus` (code moved to `/about`), `/projects`, fake projects.
  Lint + build pass; `/` and `/work` checked at 390/1440 in both motion modes. Old dark sections unreadable until Phase 2.
