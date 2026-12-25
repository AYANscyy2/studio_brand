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

## Phase 5 — About, terms, polish ✓ (2026-12-07)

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

- [x] `/about`: the old `/aboutus` page now lives in `app/about/page.tsx`. It
      still has invented stats ("99+", "12+") and the "Curators" team
      section; remove both here
- [x] `/about`: solo founder, real story (d2a = dream to action), how I work;
      founder photo slot hidden until provided (story and video slots too)
- [x] `/terms`: plain-language terms (payment 30/40/30, scope, revisions,
      ownership, third-party costs, care plan)
- [x] Favicon + OG image: favicon, app icons and the OG wordmark come from
      Ayan's logo kit (`assets/d2a-logo-kit/`) via `scripts/brand-images.mjs`
- [x] `sitemap.ts`, `robots.ts`
- [x] Remove the rest of the legacy colour aliases and the `.text-display-lg`,
      `.glass-surface`, `.ghost-border`, `.ambient-shadow` utilities from
      `globals.css` once /about no longer uses them (it's the last user)

## Phase 6 — QA and launch ✓ (QA 2026-12-07; Ayan's launch tasks done 2026-12-10)

Notes from Phase 5:
- /about = `PageHero` → `NameMeaning` → `Founder` → `BrandVideo` →
  `HowWeWork` → `ClientStrip` → `FinalCta` (sections in `components/about/`;
  `ClientStrip` now takes a `className`). The story, photo and video show
  only once `about.story` / `about.photo` / `about.video` in
  `content/site.ts` are set. `BrandVideo` (the one client piece) was tested
  with a temporary video, since removed: it loads nothing until on screen,
  plays only in view, keeps the visitor's pause, never autoplays under
  reduced motion, shows the poster without JS. A new video needs its real
  `width`/`height` and a `poster`.
- /terms text is in `content/terms.ts` (apart from site.ts only because of
  `paymentSchedule()`). Each clause has an anchor (`/terms#payment`,
  `#care-plan`, …); the "On this page" list shows on `lg` only. Jumping
  down hides the nav, so the clause lands 88px from the top (104px going up).
  /pricing's terms block links to /terms.
- Favicon, icons and OG image are static files in `app/`, made by
  `scripts/brand-images.mjs`. Not `icon.tsx` / `opengraph-image.tsx`: in a
  static export those are written without a file extension, and Cloudflare
  would serve them with the wrong type.
- Every page has the same `og:title` / `og:description` (the site's), because
  the root layout sets them and pages set only `title` / `description`. Worth
  fixing in the SEO pass (per-page `openGraph`, or drop the root's so
  crawlers use each page's own).
- `sitemap.xml` (10 URLs, from nav + clients, no `lastModified`) and
  `robots.txt` are `force-static`.
- The legacy colour aliases and old utilities are gone; a grep finds no class
  using them.
- Checks ran with `playwright-core` 1.65.1 borrowed from another local project
  (matches the cached Chromium 1255), against `out/` served with clean URLs.
  No dependency added.
- Not committed: `assets/d2a-insta-posts`, `assets/d2a-logo-files`,
  `assets/d2a Studio Rate Card` and `assets/d2a-animated video` (nothing in
  the site uses them yet). The logo
  kit (`assets/d2a-logo-kit/`) is committed; the script reads it.

- [x] Every page checked at 390px, 768px, 1440px
- [x] Contrast (WCAG AA), keyboard nav, alt text, one `h1` per page
- [x] Motion check: no layout jumps after reveals (CLS 0), nothing stuck
      hidden, reduced-motion mode shows everything, ScrollTrigger positions
      right after navigating between pages. "Mid-range Android" was
      emulated (4× CPU throttle, 412px): no long tasks, no frame over 50ms.
      A real phone is still to try (Needs from Ayan)
- [x] Lighthouse mobile: performance ≥ 85, accessibility and SEO ≥ 90
      (scores in the Session log)
- [x] Search repo for leftover fake content, old emails, `d2astudio.dev`
- [x] SEO: per-page title, description, canonical, `og:*` and X tags
      (`pageMetadata()` in `lib/metadata.ts`)
- [x] Deploy prep: `public/_headers`, `.node-version`, step-by-step deploy
      in README → "Deploy"
- [x] **Ayan:** deploy to Cloudflare Pages (`out/`), connect d2astudio.in,
      add the form secrets (`MONGODB_URI`, `APPS_SCRIPT_URL`), send a test form (README → "Deploy",
      step 7 is the launch check). Live on **Vercel** since 2026-12-08; the
      launch check found 4 problems (see "Launch fixes" in Needs from Ayan)

Notes from Phase 6 (for launch and later work):
- New pages: use `pageMetadata({ title, description, path })` from
  `lib/metadata.ts`. Setting `openGraph` by hand drops the OG image (Next
  merges metadata shallowly and adds `app/opengraph-image.png` only where no
  page sets `openGraph`). Home sets its own in `app/page.tsx`; the root layout
  keeps the defaults the 404 uses.
- Motion kit fixes (same look and timings): `RevealSequence` reverts its
  SplitText once the one-shot timeline ends, so a resize or phone rotation
  re-wraps the hero naturally; SplitText uses `aria: "auto"` only on headings
  (or elements with a role) and `"none"` elsewhere, because `aria-label` isn't
  allowed on a plain `<p>`. In a flex row, give split text a fixed basis
  (the hero paragraph has `md:basis-[34rem]`): with `auto`, the split lines
  set its width and it re-wraps.
- A `<dl>` may wrap each dt/dd group in one `<div>`, no deeper (Extras now
  uses a grid row).
- Lighthouse runs against `out/` need compression to match Cloudflare:
  without it, home scored 65 (LCP 7.2s); with brotli, 86–87. The loader
  doesn't change the score.
- `public/_headers` has no Content-Security-Policy: Next's inline scripts and
  the loader's head script would need hashes or nonces. Add one later if
  wanted.
- QA scripts (Playwright + Lighthouse, borrowed from other local projects,
  no dependency added) were kept out of the repo.

## Phase 7 — Creators page ✓ (2026-12-08)

A `/creators` page for d2a's second lane: creators who need their own site.
Facts are under "Facts → Creators". The repo is public: no private rates or
names on the page or in this file.

**Content (`content/site.ts`)**
- [x] `creatorPackages` (reuse `Package` if it fits, else `CreatorPackage`),
      each with its own payment terms
- [x] `creatorSegments` (the three kinds), `creatorFeatures`, `creatorCarePlan`
      (price from `carePlan`, creator version of `covers`)
- [x] `creatorFaq` and a `creatorCredit` line
- [x] Generalise `paymentSchedule()` in `lib/pricing.ts` to take the terms;
      `paymentSchedule(17999)` unchanged; ₹11,999 at 50/50 → ₹6,000 + ₹5,999
- [x] FAQ and feature wording marked `TODO(ayan): review`

**Page (`app/creators/page.tsx`, sections in `components/creators/`)**, in order:
- [x] `PageHero` (ink): eyebrow "For creators", title "Your audience, turned
      into *income.*" ("income." = the page's one Fraunces italic word,
      `text-wine-light`, as on /pricing), intro on owning your page, brand
      deals and sales; buttons "Get a free concept" → `#creator-concept`,
      "See packages" → `#creator-packages`
- [x] Who it's for: the three segments as cards (`Stagger`)
- [x] What you get: media kit, link-in-bio on your own domain, brand
      enquiries (Sheet + WhatsApp alert), email list; on Creator Store, sell
      courses, presets, merch and paid calls. Same pattern as home `WhatYouGet`
- [x] Why your own site, in plain words: one link to send brands; sales land
      in your own Razorpay account (about 2% fee) instead of a platform taking
      a cut; your email list stays yours. No competitor names, no quoting
      their fees, no invented numbers
- [x] Packages (`id="creator-packages"`): two `PackageCard`s (extend it if
      needed: a payment line per package), creator care plan below. No
      "Recommended" badge, no crossed-out prices. Under the cards: "Every
      creator site has a small 'Site by d2a' credit in the footer." + the
      "no GST added" note
- [x] How it works: same steps as `processSteps`, payment shown per package
      (Site 50/50, Store 30/40/30)
- [x] Work: the Unplan card only (`/work/unplan`), reusing the home Work card
- [x] FAQ (`creatorFaq` + `Accordion`): Do I need my own domain? · What
      happens to my Linktree? · Who owns the site? · Can I sell courses later?
      · What's the d2a credit? · I have fewer than 30k followers. Is this for
      me? (honest: we focus on 30k+, but send your handle anyway)
- [x] Free concept form (`id="creator-concept"`), reusing `Input.tsx`,
      `useFormSubmit()` and `FormParts`, laid out like /concept. Fields: name,
      Instagram handle (fixed "@"), followers band (Under 30k / 30k–100k /
      100k–300k / 300k+), what you do (brand deals / sell courses or presets /
      coaching or calls / merch / something else; multi-choice if `Choices`
      supports it), domain you'd like (optional), WhatsApp, email, message.
      Honeypot, validation, success and error states
- [x] `CreatorPreview` beside the form (sticky on `lg`, above submit on
      mobile), built like `ConceptPreview`: a phone-sized homepage that fills
      in as they type (name, @handle, domain, a "Media kit" block). Neutral
      placeholders, no fake follower counts, `aria-hidden`
- [x] No `FinalCta` on this page; the form is the CTA

**Wiring**
- [x] `scripts/apps-script.gs`: `creator` entry in `FORMS` (sheet "Creators",
      subject `New creator concept: @handle (band)`); field names match the form
- [x] Metadata: `pageMetadata({ title: "For creators", description, path: "/creators" })`
- [x] `/creators` in `sitemap.ts`
- [x] Links: not in the main navbar (brands come first); in the footer
      "Pages" list (e.g. `nav.secondary`); one quiet line on /pricing under
      the package cards: "Creator? Creator packages start at ₹11,999." → `/creators`
- [x] `content/terms.ts`: short "Creator packages" clause (50/50 payment for
      Creator Site, the "Site by d2a" credit), marked `TODO(ayan): review`

**Checks**
- [x] The page at 390px and 1440px
- [x] The form sends a test row (or shows the error state with no endpoint)
- [x] Reduced motion shows everything
- [x] One `h1` per page
- [x] Contrast is AA
- [x] `npm run lint && npm run build` pass


Notes from Phase 7 (for later work):
- `/creators` = `PageHero` → `Segments` → `CreatorFeatures` → `WhyOwnSite` →
  `CreatorPackages` (`#creator-packages`) → `Process` → Work (Unplan) →
  `Faq` → form (`#creator-concept`). Sections in `components/creators/`;
  all copy in `content/site.ts` (creator block at the end of the file).
- Shared pieces now take props (defaults unchanged): `Process` (`steps`,
  `plans`, `intro`), `Faq` (`items`), `CarePlan` (`plan`, `headingAs`),
  `CaseStudyGrid` (`slugs`; a card on its own gets the wide layout),
  `PackageCard` (a package with `payment` shows "Paid ₹… to start and ₹…
  before go-live"). New `FeatureCards` (home `WhatYouGet` uses it too) and
  `FormGroup` (in `FormParts`, was `Group` in `ConceptForm`).
- `paymentSchedule(total, terms = paymentTerms)`: the largest part takes the
  rounding difference, the last of them when parts are equal (₹11,999 →
  ₹6,000 + ₹5,999). `PaymentTerm` is now `{ percent, when }`.
- `Choices multiple` = checkboxes. "At least one" is checked by
  `useFormSubmit` (fieldset `data-required-group`), so only with JS; the
  no-JS post sends without it. Ticked boxes arrive as repeated fields; the
  Apps Script now joins any repeated field into one cell ("a, b").
- `nav.secondary` holds pages kept out of the navbar (footer + sitemap only).
- Home hero: a quiet "Creator? See creator packages →" line under the two
  buttons (`creatorTeaser` in `content/site.ts`), added after Phase 7 at
  Ayan's request. It doesn't wrap (`whitespace-nowrap`): at 768 the actions
  column is a pixel narrower than the line.
---

## Phase — Headline loader

Superseded by the Moon loader (2026-12-15). This was built anyway in e7c472d
(HeadlineLoader, HeroLine, `data-first-visit`); the Moon loader phase removes it.

### Home page, first page of the session

| Time | What happens |
| --- | --- |
| 0 s | **Navbar already in place** (no drop-in, no empty ivory strip). Hero is ink. |
| 0 – 0.35 s | Heading "Your Instagram, turned into a ___" rises in (same word-rise as today, shorter). The slot shows `catalogue.` |
| from 0.1 s | Wine line (see "Wine line" below) grows until ~1.85 s, then fades out over ~0.3 s |
| ~0.65 s | `catalogue.` → `lookbook.` |
| ~1.1 s | `lookbook.` → `checkout.` |
| ~1.5 – 1.8 s | `checkout.` → `store.` (the real final word) |
| ~1.9 s | `markLoaderDone()` → everything that waits on the loader plays as it does today: label, intro lines, buttons (`HERO_PRESET`), WhatsApp button, Spark video starts |

- Each word change: the column of words slides up one line inside a line mask (`overflow: hidden`, height ≈ 1.12em), ~0.22 s with `EASE_KINETIC` (`cubic-bezier(0.7, 0, 0.3, 1)`), then a short hold.
- The three passing words are dimmed ivory (about `ivory/30`) in the heading font (Epilogue). Only the last word is the real one: `store` in Fraunces light italic, `wine-light`, followed by an ivory full stop. It's the page's one Fraunces word, exactly as today.
- Put the passing words in `content/site.ts` (for example `studio.loaderWords = ["catalogue", "lookbook", "checkout"]`), not hard-coded in the component.

### Every other page, first page of the session (/pricing, /concept, /work, /about, /contact, /creators, case studies, /terms)

- Nothing waits: the navbar is in place and the `PageHero` reveal plays straight away, exactly as on a repeat visit.
- At the same time, the wine line draws along the bottom edge of the hero over ~1 s (from ~0.05 s to ~1.05 s), then fades out over ~0.3 s.
- No word cycle, no other change. Page content below the hero (for example the /pricing packages) is never held back.

### Wine line (shared by both)

- One small motion-kit piece (for example `components/motion/HeroLine.tsx`) used by `Hero` and `PageHero`, with a duration prop.
- 3px tall, full width of the hero, `wine` (#A84D74), pinned to the hero's bottom edge, `transform-origin: left`, `scaleX 0 → 1`, linear, then fade out. Decorative: `aria-hidden`, no layout space taken.
- Only on the first page of the session, never under `prefers-reduced-motion`, never without JS.

### Rules

- **Once per session, first page only.** The head script runs as today (motion allowed, `sessionStorage` key not set yet) and marks the first page: on home (`/`, and `/index.html` for the static export) it sets `data-loader` (the cycle, which other things wait for); on any other path it sets a separate non-blocking attribute (for example `data-first-visit`) that only the wine line reads. Set the `sessionStorage` key when the page's intro starts. Every later page in the session gets neither: home shows "store." straight away with the normal reveal, inner pages show no line.
- **Navbar never waits.** It must be visible from the first frame on every page, including the home cycle. Remove the navbar's dependence on `onLoaderDone()` (and its load-time drop-in if it would leave the bar empty). Keep the hide-on-scroll-down / show-on-scroll-up behaviour.
- **No layout shift.** The heading's layout is always the final one, with "store." in place. Keep the real "store." in the DOM the whole time and hide it with `opacity: 0` only. Lay the cycling words over its position, `aria-hidden`, absolutely positioned and starting where "store." starts. Longer words may run to the right of "store." while they pass. In the canvas mock, `catalogue.` almost reaches the right edge at 1440px: check at 390px and 1440px that it stays inside the screen; if not, tell me and suggest a shorter word (for example swap it for `lookbook.` and add another). At the end, show the real "store." and remove the overlay in the same frame, with no jump.
- **Accessibility.** The `h1`'s accessible text is always "Your Instagram, turned into a store." Screen readers never hear the passing words.
- **Fonts.** Start the cycle after `document.fonts.ready`, with a ~600 ms timeout so it never waits longer. Make sure Epilogue and Fraunces (300 italic) are preloaded (next/font should already do this; check).
- **Reduced motion:** static heading with "store.", no line, everything visible. The head script already skips this case.
- **Never hide content with CSS keyed on `data-loader` or `data-first-visit`.** Hidden states are set by GSAP only, so without JS, or if the bundle fails, the page is fully visible.
- **Keep `onLoaderDone()` working.** Everything that uses `trigger="loader"` or `afterLoader` (Hero `RevealSequence`, `PageHero`, `WhatsAppButton`, `LoopVideo`) must keep working.
  - On home, the heading component calls `markLoaderDone()` when "store." lands.
  - On every other page `data-loader` is never set, so `onLoaderDone()` fires at once (as it already does when the loader isn't showing).
  - Keep the late-start rule: if JS starts after ~4 s, skip the cycle and the line, show "store." and call `markLoaderDone()` at once.
  - Add a failsafe: if `data-loader` is set and nobody has called `markLoaderDone()` within ~3.5 s (for example the hero failed to mount), call it, so the buttons can never stay hidden.
- **The home heading itself must not wait for the loader.** Today it's a `RevealText` inside the hero's `RevealSequence`, which waits for `onLoaderDone()`. On the loader path the heading plays first, and the rest of the sequence (label, intro, buttons) plays after. Find the cleanest way to do that with the motion kit; don't fork the kit.
- **The same on phone and desktop**, at the same speed. The motion kit's shorter mobile durations don't apply to the cycle or the line.

### Existing state

- The overlay, layout mount, loader CSS and navbar drop-in were removed before this phase. Restore the event helper for the headline intro.

### Checks

- [ ] Fresh session, home first: record at 390×844 and 1440×900 (Playwright screenshots at 0, 0.7, 1.2, 1.9 and 2.6 s, or a short video). The navbar is visible in the 0 s frame. Show me.
- [ ] Fresh session, /pricing first: screenshots at 0, 0.5, 1.0 and 1.5 s at both sizes. The navbar, heading and packages are never held back; the wine line draws and fades. Show me.
- [ ] Same tab, open a second page (home or inner): no cycle, no line, normal reveal.
- [ ] Fresh session, /concept first: the form is usable at once; the line is the only extra.
- [ ] `prefers-reduced-motion: reduce`: static heading, no wine line, everything visible on home and an inner page.
- [ ] JS disabled: everything visible, with "store." in the home heading and no line.
- [ ] Screen reader (VoiceOver or the accessibility tree): the h1 reads "Your Instagram, turned into a store."
- [ ] Lighthouse on mobile, home and /pricing, before and after: CLS stays 0 and LCP doesn't get worse (it should improve now that no overlay covers the page). Note the numbers in the session log.
- [ ] `npm run lint && npm run build` pass.

---

## Phase — Announcement bar ✓ (2026-12-10)

Ayan (2026-12-10): on every page except the home page (the hero page), and
give it some height. Built as planned with those two changes: 44px, not 36px
(`--spacing-banner: 2.75rem`, text 13px / 14px from `md`), and nothing on `/`.
An announcement that links to the page you're on is left out. Heroes and the
404 use `min-h-first-screen` (globals.css): screen − navbar − bar where it shows
(`--banner-offset`, set by `:root:has([data-announcement-bar])`). `ScrollFog`
didn't need a change. Timings: `ANNOUNCEMENT_PRESET` in the motion kit.

### What it is

- A 44px strip (`--spacing-banner: 2.75rem` in `@theme`, so `h-banner` works) above the navbar on every page but home.
- Ink background. Each item is a plain line in `ivory/65`, then a bold link label in ivory (Manrope semibold), as on Awwwards. Items are separated by a small four-point sparkle (~10px) in `wine-light`. Text 13px on mobile, 14px from `md`.
- It scrolls left endlessly at a steady ~45px per second on every screen width (work the duration out from the track width, don't hard-code seconds).
- Hovering the bar eases it to a stop (tween `timeScale` to 0 over ~0.6 s) so the links are easy to click; leaving eases it back. Clicking a label goes to its link.
- It sits in the normal page flow above `<Navbar />`, so it scrolls away with the page and the sticky navbar takes the top. It is not sticky itself.

### Content (in `content/site.ts`, not in the component)

Add `export type Announcement = { text: string; link: NavLink }` and `export const announcements: Announcement[]`. Empty list → no bar. Start with:

1. "We design your homepage with your own products before you pay anything" → `nav.cta` (Get a free concept, /concept)
2. `Online stores from ${formatINR(packages[0].price)} with Razorpay checkout and WhatsApp ordering` → "See pricing", /pricing
3. "Creators with 30k–300k followers get a site of their own too" → the creators page link (For creators, /creators)

Real offers only: no discounts, countdowns or "limited" wording (content rules in CLAUDE.md). List these three lines under "Needs from Ayan" for Ayan to approve.

### Build

- New `components/layout/AnnouncementBar.tsx` (`"use client"`), placed in `app/layout.tsx` right before `<Navbar />`.
- Reuse the motion kit: same pattern as `Marquee.tsx` (two identical halves, `xPercent 0 → -50`, `repeat: -1`, `ease: "none"`), `useGSAP` with a scope ref and `contextSafe` for the hover handlers, a `ScrollTrigger` that pauses the tween while the bar is off screen. Repeat the list enough that one half is always wider than a 1920px screen. Don't fork `Marquee`; a separate small component is fine since the look is different.
- Stacking: the bar is `relative`, above the navbar (z-50) so the navbar never covers it, and below the mobile menu (z-60), the loader and the cursor. Check the navbar's load-time animation (if it still drops in from `yPercent: -100`, it should slide out from under the bar, not over it).
- Hero heights: the home hero, `PageHero` and the 404 use `min-h-[calc(100svh-var(--spacing-nav))]`. Subtract `--spacing-banner` too, so the first screen still fits exactly at page top. Leave `ScrollFog`'s spacer and negative margin as they are unless the plan shows they need to change; tell Ayan if they do.

### Accessibility

- The moving track is `aria-hidden`, and its links get `tabIndex={-1}`.
- Wrap the bar in `<aside aria-label="Announcements">` with a plain `<ul>` of the same links for screen readers and keyboard users: `sr-only`, and on `focus-visible` the focused link shows over the bar (absolute, full size, ink background, centred ivory text, visible ivory outline).
- `prefers-reduced-motion: reduce` → no animation; the bar stays still, starting at the first item.
- Without JS the bar is visible and still (no hidden states in CSS).

### Checks

- [x] 390×844 and 1440×900, home (no bar), /pricing and /creators: screenshots at page top (bar, navbar and hero all fit on the first screen; nothing overlaps) and after scrolling ~300px (bar gone, sticky navbar at the top). Show Ayan.
- [x] The loop is seamless: no jump when it wraps (watch a full cycle, or screenshot just before and after the wrap).
- [x] Hover slows it to a stop; leaving resumes; clicking each label goes to the right page.
- [x] Mobile menu open at page top: the menu covers the bar.
- [x] Keyboard: Tab from the top of the page reaches each announcement link (shown over the bar), then "Skip to content" still works and the navbar links come after.
- [x] Reduced motion: still bar, everything else as before.
- [x] Lighthouse mobile on /pricing (home has no bar), before and after: CLS stays 0. Note the numbers in the session log.
- [x] `npm run lint && npm run build` pass.

---

## Phase — Sticky How it works ✓ (2026-12-10)

Built as planned (Ayan approved 2026-12-10; zip deleted). The videos are in
`public/video/steps/`, their README in `assets/how-it-works-videos/`. Home
uses `components/home/Process.tsx` (server) + `ProcessSteps.tsx` (client);
`StepVideo` and `STEP_PRESET` are in the motion kit; the payment bar is
`components/PaymentPlans.tsx`. /creators keeps the timeline version, moved
unchanged to `components/creators/CreatorProcess.tsx`. Changes from the
spec: inactive steps are `ink/45` (titles, numbers) and `ink/55` (body), not
`ink/35`, for contrast; each step's tag shows once in the list (a pill for
payment steps, dot + text for the others) instead of a tag plus a pill;
the card's video is `object-contain` (the card is taller than wide, cover
would crop the drawings). Added `--color-ivory-deep` to `@theme` (it wasn't
there) and `quoteValidDays` (also used by `pricingNotes.quotes` and the
/pricing sample quote).

Rebuild the home "How it works" (`components/home/Process.tsx`) as a sticky
scroll section with one short video per step (reference: ad.boutique's process
section: sticky card left with big step number, title, animated diagram and a
dotted progress line; step texts scrolling on the right).

### Videos (to go in `public/video/steps/`)

| Step (`processSteps` order) | Files (`.webm` / `.mp4` / `.webp`) |
|---|---|
| 1 Free concept | `step-01-free-concept` |
| 2 Short call | `step-02-short-call` |
| 3 Written quote | `step-03-written-quote` |
| 4 Advance and content | `step-04-advance-content` |
| 5 Design approval | `step-05-design-approval` |
| 6 Go live | `step-06-go-live` |

- 1440×1440, 30 fps, 3.6 s, no audio, 35–90 KB each. Play once and hold the
  last frame (not loops). The `.webp` poster is the settled **final** frame.
- Background is flat `#EEE7DC`: the card uses exactly that colour,
  `--color-ivory-deep` in `@theme`.
- No text in the videos. Top ~25% and bottom ~15% of each frame are empty, so
  number, title and progress line sit over the video in HTML.

### Content (`content/site.ts`, `content/videos.ts`)

- [x] Each `ProcessStep` gets an `id` (`"concept" | "call" | "quote" |
  "advance" | "approval" | "launch"`) and a short `tag`, all `TODO(ayan): review`:
  Free concept → from `freeConcept.noObligation`; Short call → "We agree a
  package"; Written quote → "Valid for 7 days" (7 from a shared constant);
  Advance, Design approval, Go live → built from the step's `payment`.
- [x] `content/videos.ts`: `StepVideoFile` type (`webm`, `mp4`, `poster`,
  `width: 1440`, `height: 1440`) and `stepVideos: Record<ProcessStep["id"], StepVideoFile>`.

### Desktop (from `lg`)

- [x] `SectionIntro` stays above. Two columns, about 5 : 6 (card : text).
- [x] Left: sticky card (`position: sticky`, top = navbar + ~2rem; built
  square, video edge to edge, 1 : 1 columns, see Session log; was height
  `min(78svh, 760px)`, rounded, `ivory-deep`, no border, `aria-hidden`).
  Six videos stacked, only the active one visible (~300 ms crossfade). Top left
  "01" (Epilogue light, ~6–7rem) + "/06" (Manrope); top right title (Manrope
  semibold) + tag (`ink/60`), changing with the kit's swap style. Bottom:
  progress line, solid ink up to a ~14px wine dot with a soft halo, dotted
  `ink/35` after; the dot is scrubbed by scroll through the whole list.
- [x] Right: `<ol>` of steps, each ~`min-h-[70svh]` (last one shorter):
  number, `h3` title (Epilogue, large), dot + tag, body, payment pill.
  Inactive steps ~`ink/35`, active full ink; step 1 starts active.
- [x] Active step: one ScrollTrigger per item (`top center` → `bottom
  center`, `onToggle`); scrolling back reactivates earlier steps.
- [x] "Payment in three parts" bar stays as it is.

### Video behaviour

- [x] `StepVideo` in the motion kit (or a `once` mode on `LoopVideo`).
  Muted, `playsInline`, `disablePictureInPicture`, no `loop`; `preload="none"`
  until the section is ~400px from the screen, then `auto` for all six. WebM
  then MP4. Active step: `currentTime = 0`, `play()`; others pause; holds the
  last frame; coming back replays. Nothing plays off screen. No pause button
  (each clip moves under 5 s and doesn't loop; say so in a comment).
- [x] Reduced motion, data saver, no JS: final-frame posters only, no
  playback, no scrubbed dot, steps not dimmed. No JS: card shows step 1's poster.

### Phone and tablet (below `lg`)

- [x] No sticky card. Each step: its own square `ivory-deep` card ("01 /06"
  top left, video inside), then title, tag, body, payment pill. Video plays
  once at ~60% in view; replays only after leaving and coming back. No
  progress line. Short reveals (mobile timings).

### Also

- [x] Say whether this component could serve /creators' "How it works" with
  its per-package payment labels. Don't change /creators in this phase.
  Mostly: the steps match one to one and the tags could hold per-package
  payments. But the step 4–6 videos show a three-part payment bar, and
  Creator Site is paid in two parts (nothing due on design approval), so
  step 5 would be wrong for it. Needs creator cuts of steps 4–6 first.
- [x] `components/about/HowWeWork.tsx` stays as it is.

### Checks

- [x] 1440×900 and 1280×720: steps 1, 3 and 6 active. Card never under the
  navbar or over the next section; no visible video edge; number, title, video
  and dot agree. Show Ayan.
- [x] 390×844: steps 1 and 4; the video plays once when the card comes into view. Show Ayan.
- [x] Fast scroll top → bottom → top with Lenis: step, video and dot stay in step; no console errors.
- [x] Reduced motion: posters only, nothing plays, all text visible.
- [x] JS disabled: all six steps readable, step 1 poster in the card.
- [x] Network: no step video downloads before the section is near the screen.
- [ ] Safari/WebKit (MP4 path): no WebKit here; listed under "Needs from Ayan".
- [x] Lighthouse mobile on home before and after: CLS stays 0; numbers in the session log.
- [x] `npm run lint && npm run build` pass.

---

## Phase — Form preview videos ✓ (2026-12-15)

A short looping video in the dark preview box beside each free-concept form:
/concept ("A store concept for @yourbrand") and /creators ("A site concept
for @yourhandle"). Built as planned (Ayan approved 2026-12-15: keep the video on
phones too). `components/form/PreviewVideo.tsx` lays `LoopVideo` over the sketch
(absolute, ink, `object-contain`); `LoopVideo` gained a `paused` prop (video not
loaded and button hidden while the sketch shows). "Empty" = the values the
sketch shows, so on /concept typing only "Your name" keeps the video.

### The videos (in `public/video/`)

| Box | Files | What it shows |
|---|---|---|
| /concept | `concept-preview.*` | An Instagram profile with a 3×3 feed; three posts fly into an empty store page, which fills in (brand, headline, price, product names, buy button, wine dot on the bag), then fades back to the empty sketch |
| /creators | `creators-preview.*` | Followers and hearts drift into a phone showing a link-in-bio site on its own domain; it fills in (avatar, name, links, media kit with a small chart), then a brand enquiry, a sale and a new subscriber arrive on the right |

- Square 1440×1440, 30 fps, 8 s seamless loops, no audio, ~130 KB each.
  Poster `.webp` = the first frame (the empty sketch).
- Background flat Ink `#0E0E0E`, same as the box, so the square video sits in
  a box of any height with `object-fit: contain` and no visible edge.
- No text inside: the caption above and the line below stay HTML.

### Content (`content/videos.ts`)

- [x] Add both as square sets using one file for both cuts (like `dukaan`):
  `conceptPreview` and `creatorsPreview`, each with a one-line comment.

### Behaviour

- [x] While the form is empty (every value the preview reads is empty), the
  video plays in the box; from the first keystroke or chip pick the live
  sketch takes over. Clearing everything brings the video back. ~400 ms
  crossfade, no other motion.
- [x] No layout shift: the sketch stays in the layout; the video is layered
  absolutely over the sketch's area, `object-fit: contain`, on ink.
- [x] Reuse `LoopVideo` (poster first, loads near the screen, plays only on
  screen, pause button, poster only under data saver). Add a prop only if
  needed; don't fork it.
- [x] The pause button is not inside an `aria-hidden` subtree; the rest of the
  box stays hidden from screen readers.
- [x] Reduced motion and no JS: no video, today's sketch exactly as now.
- [x] Phones: same behaviour. The box sits under the submit button; kept on
  phones (Ayan). Someone who types first never downloads the video.

### Checks

- [x] 1440×900 and 390×844 on /concept and /creators: form empty (video),
  after typing a brand name (sketch), after clearing (video). No layout shift
  (compare the box's bounding box). Show Ayan.
- [x] Pause button works by mouse and keyboard and is announced; nothing else
  in the box is.
- [x] Reduced motion and JS off: today's sketch only, no video request.
- [x] Network: the video loads only when the box is near the screen.
- [x] The form still submits (test endpoint or error state); the live sketch
  still updates as before.
- [x] Lighthouse mobile on /concept before and after: CLS stays 0; LCP in the
  session log.
- [x] `npm run lint && npm run build` pass.
- [ ] Safari/WebKit (MP4 path): no WebKit here; listed under "Needs from Ayan".

---

## Phase — Form preview panel ✓ (2026-12-15)

Follow-up to "Form preview videos" (Ayan, 2026-12-15): a bigger video in a
screen-tall sticky panel, then "only the videos, no sketch, creators centred".
The live sketch is gone: the box is the loop alone, captioned with their
handle. Supersedes the sketch/crossfade part of the phase above.

- [x] `components/form/PreviewPanel.tsx`: one panel for both pages. The loop
  fills the box (absolute, ink, `object-contain`), centred both ways; caption
  ("A store concept for @handle", live) on top, note at the bottom, both on
  the ink above and below the art. `ConceptPreview` / `CreatorPreview` are
  thin wrappers; the forms only track the handle now.
- [x] From `lg`: panel height = screen minus navbar and 2rem above and below,
  sticky beside the form as before. Below `lg`: 4:5 box (4:3 on tablets).
- [x] Enlarged per video, measured on every frame (art comes within 116px
  (creators) / 120px (concept) of the left edge of 1440): concept 1.08×
  (art spans 83% of the width, ~5% clear each side), creators 1.18×.
- [x] /creators centred: the phone already sits at the exact centre of the
  frame (520–920 of 1440, both axes); followers and cards drift in at the
  sides. The video is centred in the panel on every size (offset 0px).
- [x] Removed: `PreviewVideo`, `LoopVideo`'s `paused` prop, the sketch markup,
  `creatorWork[].link` (only the sketch used it). Note line drops "A sketch
  that fills in as you type".
- [x] Reduced motion, data saver and no JS: the poster (first frame), still.
- [x] Pause button top right, beside the caption.

### Checks

- [x] 1440×900, 1280×720, 834×1112 and 390×844 on both pages: video plays,
  no sketch, centred; typing a handle updates the caption and the video keeps
  playing; box size unchanged. Shown to Ayan.
- [x] Panel height exact and sticky at navbar + 2rem mid-form (1440, 1280).
- [x] Only the pause button is announced; mouse, Tab, Space, Enter work.
- [x] Reduced motion and JS off: poster only, no video request.
- [x] Phone: no video request at page top.
- [x] Both forms still POST (error state locally).
- [x] Lighthouse mobile /concept: CLS 0, LCP unchanged (log).
- [x] `npm run lint && npm run build` pass.
- [ ] Safari/WebKit (MP4 path): no WebKit here; listed under "Needs from Ayan".

---

## Phase — Immersive form panel ✓ (2026-12-15)

Ayan, 2026-12-15: as you scroll to the form, the video panel grows to fill
the whole right side (flush under the navbar, to the screen's right edge and
bottom). The video stays whole and centred (square cut, `object-contain`);
the panel's ink is the video's background, so no edge shows.

Built: `Immerse` (motion kit, `IMMERSE_PRESET`) clips the panel from the
card to the full box and scales the video layer (`fit`) from the card's size
to full, both scrubbed; the sticky column (`data-immerse-track`) drives it on
`lg`, the panel itself below. The panel bleeds via `--bleed` (the Container's
padding, plus the margin past 1600px); both form sections are
`overflow-x-clip` (keeps sticky working). Caption, note and pause button stay
in the card's area, so they line up with the form's column when open.

Follow-up (Ayan, same day: "fill the screen, no gap at the top"): the card is
full height and only opens sideways; on `lg` the panel sticks at the very top
and is `h-svh`, because the navbar hides as you scroll down (sticking at the
navbar's height left a 72px ivory strip). When the navbar comes back it
covers the panel's top; caption and button sit below its height.

- [x] New motion-kit piece `components/motion/Immerse.tsx` (timing in
  `presets.ts`): a scroll-scrubbed `clip-path` from a rounded card inset to
  the full box. The box has its full size from the start, so no layout shift.
- [x] Desktop (`lg`): panel sticky at the top of the screen, full screen
  height (no gap above it with the navbar hidden), bleeding to the right edge
  of the screen. Caption, note and pause
  button stay inside the card area.
- [x] Phones and tablets: under the submit button, full screen width (edge to
  edge), same aspect as now; the card grows to the edges as it scrolls in.
- [x] Reduced motion and no JS: no scrub, the full panel shows.

### Checks

- [x] 1440×900, 1280×720, 1920×1080 and 390×844 on both pages: card state,
  mid-grow, immersed; no layout shift; no horizontal scroll. Show Ayan.
- [x] Sticky: fills the screen with the navbar hidden; navbar shown covers only its top, never the caption or button; scrolls away at the form's end.
- [x] Fast scroll down and up with Lenis: the grow follows; no console errors.
- [x] Reduced motion and JS off: full panel, poster only, no video request.
- [x] Pause button reachable and visible in both states.
- [x] Lighthouse mobile on /concept: CLS 0 (log).
- [ ] Safari/WebKit: no WebKit here; covered by the iPhone item in "Needs from Ayan".
- [x] `npm run lint && npm run build` pass.

---

## Phase — Moon loader ✓ (2026-12-15)

Final first-visit loader (Ayan, 2026-12-15): "1D Moon phase count", from the
"d2a Studio — Loader concepts" canvas, page "Final: 1D Moon phase". It
replaces the Headline loader (2D) above, which was built in e7c472d and is
undone here.

Built: `components/motion/Loader.tsx` (timings in `LOADER_PRESET`), mounted
once in `app/layout.tsx`. `html[data-loader]` goes `pending` (head script) →
`playing` (Loader started) → `opening` (`markLoaderDone()`) → removed; the
attribute itself shows the overlay and locks scrolling (`globals.css`), so
every exit path unlocks by removing it. While it's up, Lenis is stopped and
every other child of `<body>` is `inert` (Ayan, on approval), so Tab can't
reach the page. The GSAP ease `"kinetic"` (CustomEase, registered in
`gsap.ts`) is `EASE_KINETIC` for GSAP.

Also on approval (Ayan): the `PageHero` handle box rises in with the buttons
again (`Reveal` with `HERO_PRESET.actions`). It's on /creators (the plan
said /concept, whose hero has no box).

### Keep (loader infrastructure)

- One `<Loader />` in `app/layout.tsx`, `aria-hidden`, ink background, above everything.
- The inline head script (`loaderHeadScript`): shows the loader only when motion is allowed and the `sessionStorage` key isn't set; sets the key when the loader starts.
- `onLoaderDone()` / `markLoaderDone()` and everything that waits on them (hero `RevealSequence`, `PageHero`, `Navbar` drop-in, `WhatsAppButton`, `LoopVideo afterLoader`).
- Late start (JS after ~4 s → skip the loader) and a failsafe that hides the overlay if JS never runs (~6 s).
- Off under `prefers-reduced-motion`.

### Undo (the 2D headline loader)

- [x] Home heading back to "Your Instagram, turned into a *store*." with the usual word-rise; remove `HeadlineLoader` and `studio.loaderWords`.
- [x] Remove `HeroLine` and the `data-first-visit` logic.
- [x] Navbar drops in again after the loader (the overlay covers it, so no empty strip).

### What it looks like

Everything centred on the viewport, on ink.

- Moon: ivory circle exactly at the viewport's centre, 1px ivory/18% outline, `clamp(88px, 14vmin, 140px)`. An ink circle of the same size inside it (moon has `overflow: hidden`) slides left as it waxes: thin crescent on the right → full.
- Wordmark above: `<Logo variant="stacked" tone="ivory" preload />`, about `clamp(56px, 9vmin, 84px)` tall, gap ≈ 0.4 × moon size.
- Count below: Manrope 600, `clamp(14px, 2.2vmin, 22px)`, tracking 0.3em, ivory/70%, tabular numbers, `00` … `99` then `100`. Gap ≈ 0.45 × moon size.
- Stage label under the count: Manrope 700, `clamp(11px, 1.3vmin, 14px)`, tracking 0.32em, uppercase, `wine-light`. One at a time in a one-line mask: FREE CONCEPT, DESIGN, BUILD, GO LIVE (`studio.loaderStages` in `content/site.ts`).
- Exit: the moon becomes a circular window in the overlay, same size, growing until it uncovers the screen, with a 1.5px `wine-light` ring on its edge. The page's own hero reveal plays inside it.

### Timeline (one GSAP timeline, same speed on phone and desktop)

| Time | What happens | Ease |
| --- | --- | --- |
| 0 – 0.75 s | Wordmark rises 10px and fades in | `EASE.out` |
| 0.2 – 2.4 s | Count 00 → 100 and the moon waxes (one tween drives both) | `power2.inOut` |
| 0.2 / 0.75 / 1.3 / 1.85 s | Stage labels change: in from below (0.2 s, `EASE.out`), previous leaves upward (0.15 s, `power2.in`). GO LIVE stays. | |
| 2.4 – 2.55 s | Hold on the full moon | |
| 2.5 – 2.8 s | Wordmark, count and label fade out | `EASE.soft` |
| 2.55 s | Moon → window (same frame); `markLoaderDone()` | |
| 2.55 – 3.5 s | Hole grows to the viewport's half-diagonal; ring follows and fades out | `EASE_KINETIC` |
| ~3.5 s | Overlay removed, scrolling unlocked | |

- Hole: CSS mask (`radial-gradient(circle at 50% 50%, transparent var(--r), #000 calc(var(--r) + 0.5px))`, plus `-webkit-`), `--r` tweened by GSAP. No mask support → fade the overlay out over the same 0.95 s.
- Honest wait: don't reach 100 before `document.fonts.ready`; hold at 99 for up to 1 s more, then go on.

### Scrolling

- [x] While it's up: `lenis.stop()`, `overflow: hidden` on `<html>` (from `html[data-loader]`), touch blocked on the overlay (`touch-action: none`, `overscroll-behavior: none`).
- [x] Everything else in `<body>` is `inert` from mount until `finish()` (skip link, banner, navbar, main, footer, WhatsApp button); removed on every path that finishes (end, late start, safety timer, unmount). The closed mobile menu keeps its own `inert`.
- [x] Starts at the top (`scrollTo(0, 0)`; `history.scrollRestoration = "manual"` for that first load only, then restored).
- [x] Unlocked where the overlay is removed, and in the failsafe and late-start paths.

### Remove

- [x] Today's loader visuals (horizontal logo, rotating dots ring, % pill) and their CSS, plus anything only they used. (Already gone in e7c472d; removed now: `HeadlineLoader`, `HeroLine`, `homeIntroPending`, `studio.loaderWords`, the `data-first-visit` logic.)

### Checks

- [x] Fresh session, home first: screenshots at 0.3, 1.0, 1.6, 2.4, 2.8, 3.2 and 3.8 s at 390×844 and 1440×900. Show Ayan.
- [x] Fresh session, /pricing and /concept first: same loader, then that page's hero reveal inside the opening.
- [x] While it plays, wheel, touch and keyboard (Space, Page Down, arrows, End) don't scroll. After it, scrolling works and the page starts at the top.
- [x] During the loader, Tab ×5 then Space / Page Down: focus never lands in the page and `scrollY` stays 0 (Ayan's check).
- [x] Second page in the same session: no loader.
- [x] Reduced motion: no loader, page visible at once.
- [x] JS off: no loader, page fully visible.
- [x] Bundle blocked: the head script gives up at 6 s (overlay gone, scrolling works). JS arriving after 4 s: the loader steps aside at once.
- [x] Moon centre = hole centre at both sizes (no jump).
- [x] Lighthouse mobile, home, before and after: LCP and CLS in the session log.
- [x] `npm run lint && npm run build` pass.
- [ ] Safari/WebKit (`-webkit-mask-image`, `inert`): no WebKit here; listed under "Needs from Ayan".

---

## Phase — First-visit offer ✓ (2026-12-17)

A first-visit popup (Ayan, 2026-12-17): a brand owner gives their brand's
Instagram handle and email, gets a personal code for **10% off their first
build**, and from then on sees their 10%-off price on every package. The lead
is saved like every other enquiry: a new "Offer" tab in the same Sheet,
through the same Apps Script, with the same email alert. Design reference:
canvas "d2a Studio — First-visit offer popup" (desktop dialog + phone bottom
sheet). Videos in `public/video/`: `popup-preview.*` (864×1080, 4:5, desktop)
and `popup-preview-phone.*` (1280×600, phone sheet), 8 s loops on ink.

Built as planned (Ayan approved 2026-12-17, with the three recommendations):
- The rule line is built from `appliesTo`: "Valid 30 days on your first
  project, on any package. Not with any other offer or the care plan." The
  /terms section names the five packages.
- No private rates are named anywhere: "not with any other offer".
- The code email goes through Resend from business@ when `RESEND_API_KEY` is
  set, otherwise MailApp from the script's account.

How it fits together: `<Offer trigger=…>` (`components/offer/Offer.tsx`) on
home, /about, /work, /work/[slug], /pricing, and pill-only on /creators;
/concept, /contact, /terms and the 404 don't render it. The dialog
(`OfferDialog.tsx`) is a lazy chunk loaded only when it opens. Browser state
and the head script: `lib/offer.ts`. A head script sets `html[data-offer]`
before first paint when a valid offer is saved, and the empty price-line
slots (`[data-offer-slot]`) take no space without it (`globals.css`), so
CLS stays 0 for everyone. `functions/api/submit.ts` answers ok to an
`offer` entry only if the Apps Script kept it. `LoopVideo` gained a `paused`
prop (video unloaded and button hidden while the sketch covers it). The
creator form carries the code too, since the code covers the creator
packages.

### Content (`content/site.ts`)

- [x] `offer`: `percent: 10`, `validDays: 30`, `codePrefix: "D2A-FIRST-"`,
  `appliesTo` (Launch, Store, Signature, Creator Site, Creator Store; not
  extras or the care plan), all popup copy, and the /terms rule lines.
- [x] `discounted(price)` in `lib/pricing.ts`:
  `Math.round(price * (100 - percent) / 100)`. 17,999 → 16,199 · 34,999 →
  31,499 · 54,999 → 49,499 · 11,999 → 10,799.

### The code

- [x] Made in the browser on the email step: `D2A-FIRST-` + 4 characters from
  `ABCDEFGHJKMNPQRSTUVWXYZ23456789`. Sent with the lead, and kept in
  `localStorage` `d2a-offer` = `{ code, handle, email, claimedAt, expiresAt }`.
  Every storage read/write in try/catch.
- [x] Expired offer: ignored everywhere (normal prices, no popup again).
- [x] Request fails or no endpoint: the form's error state with WhatsApp and
  email; no code shown or saved unless the lead reached the Sheet.

### Apps Script (`scripts/apps-script.gs`)

- [x] Form `offer` → tab "Offer": Instagram, Email, Code, Expires, Page,
  Shown by (scroll / exit / tab), Repeat.
- [x] Same honeypot, `safeCell` and `notify()`; Repeat = "yes" when the handle
  or email is already in the tab (the row is still saved, the code still sent).
- [x] Email the code to the visitor: "Your d2a code: 10% off your first build",
  plain text (code, expiry, what it applies to, links to /concept and
  /pricing), signed "d2a Studio". A mail failure never fails the row.
- [x] Concept and Contact tabs get an "Offer code" column at the end.

### The popup

- [x] Desktop: centred dialog (976 × 588 at 1440, scales down). Phone
  (< 768 px): bottom sheet with a grab handle, swipe down or close.
- [x] Step 1 handle ("Your brand's Instagram", `@` prefix, cleaned, pattern
  `^[A-Za-z0-9._]{2,30}$`) → step 2 email → step 3 code (dashed box, Copy →
  "Copied" for 2 s, rule line, "Get my free concept" → `/concept?instagram=`,
  "See packages" → /pricing).
- [x] Left: eyebrow, "10% off your *first* build.", body, hairline, "Stores
  we've built: …" from `clients`.
- [x] Right (ink): "A store sketch for @handle"; 4:5 box: the loop while the
  handle is empty, the live store sketch from the first character (~400 ms
  crossfade, same box size); caption; 44 px close button.
- [x] Reuse `Button`, the `Input` field styles, `LoopVideo` and the motion kit.

### When it shows

- [x] JS only; no saved offer and no `d2a-offer-seen` (30 days).
- [x] Home and /about: 40% scroll. /work and /work/[slug]: after the first case
  study passes. /pricing: exit intent (fine pointer), or 25 s on phones.
- [x] Never on /concept, /contact, /creators' form section, /terms or the 404;
  never during the loader or with the mobile menu open; once per visit.
- [x] Closed without claiming → wine pill "10% off your first build"
  (bottom-left; phone bottom centre) that reopens it, until claimed or 30 days.

### Prices after claiming

- [x] Under every package price: "**₹16,199** with your code · till 16 Jan"
  ("from" kept). Normal price unchanged, nothing crossed out. Not on extras,
  the care plan or the sample quote.
- [x] /pricing, above the packages: "Your code {code} takes 10% off your first
  project. Valid till {date}." + Copy.
- [x] Server HTML and no-JS: today's prices only. CLS 0 for everyone else.

### /concept and /contact carry the code

- [x] `/concept?instagram=` fills the handle (already does; check).
- [x] With a valid offer both forms send the code; /concept's success panel:
  "Your 10% code {code} is noted with your request."

### /terms

- [x] "First-project offer" section from `offer`.

### Accessibility

- [x] `role="dialog"`, `aria-modal`, labelled by the heading; focus to the
  handle field and back on close; Tab stays inside; Escape and backdrop
  close; scroll locked (Lenis stopped).
- [x] Errors announced, real labels, 16 px inputs, 44 px targets.
- [x] Reduced motion: poster only, no crossfade or slide.

### Checks

- [x] 1440×900 and 390×844: step 1 empty, typing, step 2, step 3, the pill,
  and /pricing + home packages + /creators with a saved offer. Show Ayan.
- [x] Each trigger only on its page, once per visit; never on /concept,
  /contact, /terms; nothing after claiming; an expired offer restores prices.
- [x] Offer row with all fields (or the exact request), repeat marked,
  visitor email and studio alert arrive: checked with the script run on
  stubbed Google services and the exact request recorded (session log). The
  live run waits for the redeploy (Needs from Ayan).
- [ ] Safari/WebKit (the sheet, the MP4 cut): no WebKit here; listed under
  "Needs from Ayan".
- [x] Failing request / no endpoint: error state, no code.
- [x] `discounted()` gives 16,199 / 31,499 / 49,499 / 10,799 / 16,199.
- [x] Keyboard only and screen reader.
- [x] Reduced motion and JS off.
- [x] Lighthouse mobile, home and /pricing, before and after: CLS 0, LCP in
  the session log. Popup code and videos load only when it's about to open.
- [x] `npm run lint && npm run build` pass.

---

## Phase — Offer: prices drop on claim ✓ (2026-12-19)

Ayan's rework of the first-visit offer: no code to copy or email. A brand
leaves its Instagram and email, and every package price on the site drops by
10% straight away. The popup shows only at the prices, 2 seconds after they
come on screen. Ayan chose: 30 days, one step, the pill on every page.

How it fits together: `<Offer />` is in the root layout (one for the whole
site). Packages sections carry `data-offer-zone` (/pricing, home, /creators).
`OfferSwap.tsx` (server-safe) puts both amounts in the HTML; the head script
sets `html[data-offer]` before first paint and `globals.css` shows one, so
there's no flash and CLS stays 0. `OfferLine.tsx` fills the line under the
price. `functions/api/submit.ts` still counts an `offer` entry as sent only
if the Apps Script kept it, so the prices drop only once the row is in the
Sheet.

### Popup

- [x] Video side always plays: no store sketch, no texts over it, only the
  close button (and the video's own pause button).
- [x] One step: Instagram and email side by side on desktop, stacked on the
  phone; "Apply my 10% off". Errors announced; a pasted profile link is
  cleaned to the handle.
- [x] Done: "Your 10% off is applied." with "See the prices" (closes, goes
  to the packages, or to /pricing from other pages, and the new prices rise
  in) and "Get my free concept" (handle filled in). No code anywhere.

### When it shows

- [x] Once a visit, 2 s (`offer.delayMs`) after a packages section sits in
  the middle of the screen; scrolled past quickly: nothing. Not over the
  loader or the mobile menu. Never by itself on other pages.
- [x] Removed: 40% on home and /about, after the first case study, exit
  intent, 25 s on a phone.
- [x] Closed without claiming: the pill on every page until claimed or 30
  days; it steps aside while a form is on screen.

### Prices

- [x] Home, /pricing (cards and the comparison table) and /creators: the
  10%-off amount is the main price; the payment line uses it too. Under it:
  "10% off applied · till {date} · no GST added". Nothing crossed out.
- [x] Full prices again after 30 days.

### Saving

- [x] `offer` entry: instagram, email, expires, page, shownBy → MongoDB and
  the "Offer" tab (Instagram, Email, Expires, Page, Shown by, Repeat) + the
  alert at business@. No email to the visitor (`sendOfferCode` and the
  `OFFER_*` constants other than `OFFER_VALID_DAYS` are gone).
- [x] Concept, creator and contact forms send "Offer claimed" (the day) and
  say "Your 10% off is noted with your request."
- [x] /terms: the offer section rewritten without codes.

### Files

- [x] Deleted `OfferSketch`, `CopyCode`, `OfferNote`; `OfferCodeField` →
  `OfferField`, `OfferPrice` → `OfferLine`; new `OfferSwap`. `<Offer>` taken
  off the pages; the case-study marks removed. README "Forms" updated.

### Checks

- [x] 1440×900 and 390×844: open, errors, done, prices, comparison, home,
  /creators, the pill.
- [x] Opens only at the packages, once a visit; never on other pages.
- [x] CLS 0 with and without an offer; prices swap before React runs.
- [x] Keyboard, reduced motion, JS off.
- [x] Apps Script on stubbed services. The live run waits for the redeploy.
- [x] `npm run lint && npm run build` pass.

---

## Phase — Clear header ✓ (2026-12-22)

Chosen by Ayan 22 Dec 2026 (canvas "d2a Studio header and hero directions",
page "1 · Clear header, final"; replaces the notch idea). The solid ivory
navbar sat on a dark hero, so the first screen looked cut in two. Now the
navbar is see-through over ink heroes, the hero runs behind it to the top of
the screen, and it turns ivory over the ivory sections. Hero layout and copy
stay as they are.

### Build

- [x] Hero behind the navbar (home and every `PageHero` page): `data-ink-hero`
  on `ScrollFog`'s root; `:root:has(...)` (as `--banner-offset`) gives the
  header a `-var(--spacing-nav)` bottom margin, the hero
  `100svh - var(--banner-offset)`, its content `--spacing-nav` more top
  padding, and the pause button the same shift down. Pages without an ink
  hero (404) keep the ivory bar. Pin, spacer and fog still line up.
- [x] Navbar, three looks: top of page (scrollY ≤ 8) none + `ivory/16` line,
  ivory logo/links/icon, outline button (`ivory/50`); scrolled over the hero
  `ink` 94%, same line, ivory, outline; over the sections after the hero
  ivory + `ink/10` line, ink, wine button. "Over the hero" = the next section
  hasn't reached the navbar (from its position, not a fixed scroll number).
  ~0.4 s cross-fade; stacked ivory/ink wordmarks, one announced. Hide/show,
  drop-in and `focusin` unchanged. Current link `wine-light` over ink, `wine`
  over ivory; focus rings ivory over ink, ink over ivory.
- [x] JS off: see-through at the top from CSS alone, and the header goes back
  to normal flow (not sticky) on these pages.
- [x] Home headline from `lg`: `min(6.7vw, 11.2svh)`, 7rem cap, so "store."
  stops short of the Spark shape. Phone and tablet sizes stay.
- [x] Mobile menu: no redesign; logo and icon don't move on open/close
  (also below the strip: the menu's top row now opens at the navbar's top).
- [x] CLAUDE.md, Brand → Layout: the navbar's two looks.

### Checks

- [x] Home, /pricing, /creators at 390×844, 768×1024, 1366×650, 1440×900,
  1920×1080. Home at 390 and 1440: top, scrolled up over the hero, scrolled
  up over ivory.
- [x] No ivory flash as the navbar hides on scroll down.
- [x] Phones: the pause button never shows through behind the menu icon.
- [x] "store." clear of the Spark shape at 1024, 1366, 1440, 1920. From 1280
  up the headline size does it. At 1024 the crop put the shape behind the
  headline and paragraph, so Ayan chose (b): from 1024 to 1279 wide
  (landscape, no wider than 16:9, the `hero-fit` variant in globals.css) the
  home video shows its whole frame at the bottom of the hero, its top edge
  faded into ink. Checked 1024×600/640/768, 1152×720, 1279×800; 1280+, 1366
  and iPad portrait unchanged.
- [x] /pricing: announcement strip and clear navbar together, no gap.
- [x] First visit: the loader opens onto the new header, no ivory flash.
- [x] Navbar text 4.5:1 in all three looks.
- [x] Reduced motion (all three looks) and JavaScript off.
- [x] CLS 0 on every hero page. `npm run lint && npm run build` pass. (The
  404 shows 0.03 from the web fonts swapping in; not from this change.)

## Phase — Problem slider ✓ (2026-12-22)

Chosen by Ayan 22 Dec 2026 (canvas "d2a Problem section, 8 directions",
page "Final, 1A", desktop + phone). The illustrated Dukaan video in home
"The problem" doesn't fit the site and shows a happy shop under a headline
about losing customers. It becomes a before/after slider through the five
niches: DMs arrive on a grey photo, a line sweeps across, and the same photo
becomes a product page. Heading and the three points don't change.

### Photos

- [x] `scripts/problem-images.mjs` (sharp): five Pexels photos (free for
  commercial use, no credit needed), cropped so the product sits in the
  middle → `public/problem/<niche>.webp`, 864 px wide, ~q78, each < ~120 KB.
  Grey side = the same file with a CSS filter. Fashion's original is grainy,
  so the script softens it (0.7px blur, unseen at 2×): 107 KB. All five
  292 KB.

### Content (`content/site.ts`)

- [x] `problemExamples`, one per niche (typed so none can be missing): DMs,
  extra DMs, product, price, options, button. Labels "On your feed" /
  "In your store, for example"; payment line "UPI, cards and netbanking".
  `TODO(ayan)`: confirm the example prices.

### Layout (`components/home/ProblemSlider.tsx`, used by `Problem.tsx`)

- [x] One column: eyebrow, `ScrubText` heading (one line from `lg`, three on
  phones), slider, points.
- [x] From `md`: niche pills + pause button; 580px box, feed layer (plum,
  grey photo, DMs both sides, "DM for price") under the store layer (ivory
  deep, colour photo, product), clipped at X% with a 2px line and 64px handle.
- [x] Phones: sideways-scrolling pills (row scrolls itself, never the page),
  400px photo with DMs on the grey side, 228px panel the product wipes over.
- [x] Tokens: `--color-plum`, `--color-plum-soft`; `--color-ivory-deep` reused.

### Motion

- [x] `PROBLEM_PRESET`, one GSAP timeline per niche: line closes + photo
  cross-fade, DMs pop, "DM for price", sweep to 50%, product rises, next.
- [x] Starts at a third on screen; pauses off screen, hidden tab, dragging.
  Drag stops autoplay; pause jumps to the finished frame.
- [x] Fashion's photo loads with the section, the rest near the box; a niche
  never starts before its photo is decoded.
- [x] JS off = finished Fashion frame at 50%; reduced motion = no autoplay or
  pops, instant niche switch, drag works.

### Accessibility

- [x] Niche `<button>`s with `aria-pressed` in a labelled group; hidden range
  input ("Compare your feed with your store", `aria-valuetext`), arrow keys,
  focus ring on the handle, `touch-action: pan-y`; layers `aria-hidden` plus
  one visually hidden sentence per niche; pause/play labels.

### Clean up

- [x] Remove `dukaan` from `content/videos.ts` and `public/video/dukaan*`.
- [x] CLAUDE.md: Dukaan out of Videos; "The problem slider shows example
  products, always labelled 'for example'. They are not clients."

### Checks

- [x] 360×640, 390×844, 768×1024, 1024×768, 1366×650, 1440×900, 1920×1080;
  390 and 1440 for two niches, mid-sweep and at rest.
- [x] 1440×900: pills and whole box fit under the navbar.
- [x] No dark hairline round the light side's corners.
- [x] No DM cut by the line at rest on phones.
- [x] Fast niche clicks, drag mid-sweep, then a niche: no jumps, one timeline.
- [x] Niche change never moves the page (emulated phone: 30 s of autoplay,
  the row scrolls, page scrollY unchanged). Thumb-scrolling over the photo on
  a real phone: listed under Needs from Ayan.
- [x] WhatsApp button clear of pause and handle.
- [x] Keyboard only; reduced motion; JS off.
- [x] CLS 0 from this section (home 1440: 0.0009 in all, from "How it works"
  step labels changing width, already there). Weight: Dukaan was 446 KB
  (webm + poster; 591 KB with the iPhone mp4); the photos are 292 KB, and only
  Fashion's 107 KB loads with the page.
- [x] `npm run lint && npm run build` pass.

---

## Phase — Phone speed ✓ (2026-12-23)

Reported on a real phone: slow, jittery while loading and while scrolling.
Measured on an emulated mid-range Android (390×844, touch, 4× CPU, 4G-like):
the loader kept the page untouchable for ~6.5 s and stuttered (its animation
ran in JS, which waited for the bundle); the problem slider froze the scroll
for ~600 ms the first time it played; heavy style work on every scroll.

### Loader (same look, desktop same length)

- [x] Intro (wordmark, count, moon, labels) is CSS from the first frame:
  transforms and opacity, plus the count as a CSS counter on a registered
  integer (`@property --d2a-loader-n`). Timings still from `LOADER_PRESET`;
  phones play the intro at `MOBILE_DURATION_SCALE` (1.8 s instead of 2.4 s).
- [x] JS waits for the intro to end and the fonts (≤ 1 s), then GSAP fades
  it and opens the moon, as before. Code arriving late no longer skips it:
  it opens at once.
- [x] `whenLoaderGone()` (`loader-events.ts`): the hero video and the
  load/font `ScrollTrigger.refresh()` wait until the opening has finished.

### Scrolling

- [x] Problem slider animates only the layout on show. GSAP measured the
  hidden layout's DMs by moving each into `<html>`, which restyled ~1,700
  elements each time (rule added to CLAUDE.md).
- [x] No Lenis on touch screens (`pointer: fine` only): it didn't smooth
  touch, and toggled classes on `<html>` at every scroll start and stop.
- [x] Phones: heroes scroll normally (no `ScrollFog` hold or fog).
- [x] WhatsApp button: `data-hero-lead` on the button itself (was `<html>`),
  set by an IntersectionObserver (was `elementFromPoint` on every scroll).

### Loading

- [x] Hero loops start after the loader has gone, the page has loaded and
  the browser is idle (poster = first frame, so nothing changes visibly).
- [x] `d2a-*-preview-videos.zip` moved from `public/video/` to
  `assets/video-sources/` (800 KB that was being published).

### Offer

- [x] Phones: at the prices the pill comes in instead of the popup (the
  sheet stopped the scroll mid-page); it counts as seen, so the pill then
  shows on every page as before. Desktop unchanged.
- [x] Its code is fetched once the loader has gone and the page is idle.
- [x] Touch screens: opening focuses the title, not the handle field (no
  keyboard popping up over the offer).

### Checks

- [x] Loader, phone 4× CPU, before → after (2 runs): usable at 6.6 s → 4.4 s;
  first motion ~0.5 s instead of after the bundle (~3 s); the only frame gaps
  are the hold at 100 while the code loads. Frames at 390 and 1440 match the
  old look.
- [x] Home scroll, phone 4× CPU, top to bottom (2 runs): longest task
  570–620 ms → none over 50 ms; style recalculation ~1.55 s → ~1.04 s.
- [x] Lighthouse mobile (2 runs) before → after: home 81 → 83, main thread
  7.8–8.1 s → 5.1 s; /pricing 85–86 → 86–87, 6.8–7.1 s → 4.6–4.9 s; LCP
  2.4–2.5 s and CLS 0 unchanged.
- [x] Offer: phone /pricing and home (nothing on arrival, pill at the
  prices, no popup, pill on the next page), desktop popup at the prices with
  focus in the field; pill tap → sheet in ~0.4 s at 4× CPU.
- [x] Phone: no Lenis, no hero hold, WhatsApp button hides over the hero box
  and comes back; desktop: Lenis and hero hold as before.
- [x] Reduced motion and JS off at 390 and 1440: no loader, h1 visible, no
  sideways scroll. No page errors.
- [x] `npm run lint && npm run build` pass.

## Phase — Footer: the eclipse (9B) ✓ (2026-12-23)

The final call to action and the footer were two sections, almost two
screens tall, repeating the email and the intro line. Now one scene on every
page (the 404 too): a dark moon with a ring of gold and rose light rises
over a glowing horizon; headline and buttons inside the moon, links on the
floor below over a faint reflection. Design: canvas "d2a Footer, 8
directions", page "Final, 9B" (chosen by Ayan 2026-12-23).

### Build

- [x] `components/layout/Footer.tsx`: the whole scene; `Eclipse.tsx` (Ink
  disc + ring `<picture>`, AVIF first, phone cut below `lg`, lazy, + the
  bright spot) used by the sky and the reflection; `FooterScene.tsx` (client:
  the rise, the drift switch, WhatsApp hiding); `FooterConceptLink.tsx`.
- [x] Sizes from the moon's radius (`.footer-scene` in `globals.css`): from
  `lg` the centre sits on the horizon, sky `clamp(560px, 78svh, 820px)`,
  radius `min(37.5vw, 76.5% of sky, 680px)` (1440×900: 702 / 540). Below `lg`
  radius `min(81vw, 440px)`, ring top 124px, sky ends 140px under the centre
  (390: 316 / 580). The text is centred between the ring's top and the
  horizon; headline 86px at 1440, 40px at 390, two lines down to 360.
- [x] Floor: one row from `lg` (wraps to two at 1024); pages + Terms in two
  columns, then contacts, then © below `lg` (side by side from `md`);
  links ≥ 44px tall.
- [x] New tokens: `dusk`, `dusk-deep`, `sand`, `flare`, `flare-peach`,
  `flare-rose`. Headline lines in `footerCta` (`content/site.ts`).
- [x] "Get a free concept": scrolls to `#concept-request` on /concept and
  `#creator-concept` on /creators (Lenis when on) and focuses the section;
  opens /concept everywhere else.
- [x] Motion: rise tied to the scroll (`FOOTER_PRESET`: 34% from `lg`, 15%
  below, easing into place, scrub smoothed 0.8 s), done when the sky's
  bottom reaches the screen's bottom. The call to action is invisible while
  the moon rises; once it's nearly in place (sky 70% up the screen) the
  logo, each headline line (through its own mask) and each button play in,
  one after another, and play back out above that point (Ayan, 2026-12-23;
  tied to the scroll it looked choppy with a wheel). Tabbing into it shows
  it all at once. Drift: CSS, ±16°, 24 s each way, paused off screen.
  Reduced motion / no JS: still, in place.
- [x] Offer pill fades out and is `inert` while the footer is on screen;
  the WhatsApp button hides on `data-at-footer` (its own attribute).
- [x] Removed `FinalCta` (5 pages), the "No FinalCta" comments, the receipt
  video (`content/videos.ts` + 6 files) and the old glow layers.

### Checks

- [x] Screenshots: home at 360, 390, 768, 1024, 1280, 1440, 1920; every page
  and the 404 at 390 and 1440. 1440×900: the scene is exactly one screen.
  No text touches the ring; no steps in the glow, no cut edge; the sky meets
  the section above cleanly everywhere (/concept, /creators, /contact too).
- [x] Concept button: /concept and /creators stay on the page, focus the
  form section under the navbar; /about opens /concept.
- [x] Pill and WhatsApp: hidden at the footer, back on scroll up, also after
  a client-side page change. Keyboard: every footer link shows a 2px ring;
  the hidden pill isn't in the tab order.
- [x] Reduced motion and JS off at 390 and 1440: still, all text visible.
- [x] 4× CPU, desktop, wheel through the footer (2 runs each): no frame over
  33 ms with the drifting reflection, so it stays as built. (Headless
  measure; raster cost on a real GPU still to see: Needs from Ayan.)
- [x] CLS scrolling home top to bottom: 0.0009 (1440), 0 (390).
- [x] `npm run lint && npm run build` pass.

## Phase — About and Contact: the moon and the order slip ✓ (2026-12-23; one check open)

/about and /contact open with the same hero as every other page: a label, a
glowing particle shape and a heading over an empty screen. Rebuild both so the
first screen shows the page's own content, in the same night world as the
home hero. Design: canvas "d2a inner pages: 8 directions", page "Final, About
and Contact" (chosen by Ayan 2026-12-23). Reference files (drawn at 1440 and
390, absolute positions: rebuild in normal flow, grid and flex) in
`about-contact-reference/`, deleted at the end, never committed. Moon images
in `public/moon/`. Work and Pricing come later.

### Shared

- [x] One night background for both heroes: radial gradient `#40253A` →
  `#27191F` at 48% → Ink, ~45 tiny still dust dots (one inline SVG,
  `aria-hidden`). New colours as `@theme` tokens.
- [x] One `Paper` component: warm white paper, zigzag bottom edge (CSS
  mask). Used by the slip on /contact and the bill on /about.
- [x] One italic Fraunces word per page: "action" and "talk", in `wine-light`.
- [x] No particle videos on these two pages: remove `about` and `contact`
  from `content/videos.ts` and delete their files. No pause button here.

### /about

- [x] Hero: H1 "Dream to *action*.", five moon phases in an `<ol>` (Your
  feed / Free concept / Design / Build / Your store), the intro line on the
  left and "See our work" on the right. `public/moon/moon-1…5`, `<picture>`
  AVIF then WebP, empty alt, a faint full circle (70.8%, centred) behind
  each. From `lg` five in a row; below `lg` a vertical list (moon left,
  text right). All five in the first screen at 1440×900; at 1366×650 the
  hero grows rather than squashes.
- [x] Team, on ivory: "Four people work on your store. You already know one
  of them." Names large with their role: the three founders and "You" in
  wine. Replaces "What d2a stands for" and the team section.
- [x] "You see it before you pay.", on ivory-deep, the bill "What you can
  count on" beside it (under it on phones) and three short points. The bill
  is a `<dl>`; 30 / 40 / 30 from `paymentTerms`. Replaces "What you can
  count on" and its list.
- [x] Remove the "Recent clients" strip from this page.
- [x] Footer.

### /contact

- [x] Hero: H1 "Let's *talk*.", one line, WhatsApp, email and Instagram as
  three rows; on the right the order slip hangs from under the navbar and
  holds the form. Phones: heading, rows, then the slip.
- [x] The form keeps its fields and behaviour exactly (`name`, `reply`,
  `message`, hidden `form=contact`, `Honeypot`, `useFormSubmit`, the same
  validation and error texts). Only the look and labels change ("Email or
  WhatsApp", "What you need"). No new fields: backend and Apps Script stay.
  Errors inside the slip under their line, in a red that passes 4.5:1 on
  the paper. Button "Send the slip" / "Sending…". "Total today ₹0" is plain
  text.
- [x] After sending, the slip keeps its size; the fields are replaced by the
  thank-you with a round "Got it" stamp. Focus moves to the message.
- [x] "What happens after you send it.", on ivory, three steps. No promised
  reply time.
- [x] Footer. Remove the tiles and the old message section.

### Motion

- [x] /about: the moons light up one after another (left to right; top to
  bottom on phones), once: opacity from 0.12, 1.1 s each, 0.28 s apart.
- [x] /contact: the slip drops 60px and settles with a very small swing
  (1.6 s), once. The stamp lands in 0.45 s.
- [x] Everything else: `RevealText` and `Reveal`. Waits for the loader like
  the other heroes. No loops.
- [x] Reduced motion or no JS: everything visible, in place, form works.

### Notes from the build

- The slip and the heading stack below `xl`: side by side they collide
  between 1024 and 1280. From `xl` the heading's column is never narrower
  than the heading (`minmax(max-content, 1fr)`); the slip gives way and its
  labels sit above the fields until it's 32rem inside (`@container/slip`).
- `RevealSequence` skips steps that aren't on show (`getClientRects()`), so
  /contact's two intro lines (one per layout) never tween while hidden.
- The WhatsApp button steps aside while the slip is on screen
  (`data-at-slip`, owned by `OrderSlip`). On phones the "10% off" pill only
  shows at prices, so never on /contact.
- Keyboard open on send (visual viewport < 80% of the window): the thank-you
  scrolls in below the navbar once the keyboard has closed (at most 600 ms).
- The theme's `--spacing-12/16/20/24` are the editorial scale (64/88/112/136px),
  so paddings copied from the design are written as exact values.
- The reference files and the design zip were never added; the zip was in
  9d8086d by mistake (see Session log).

### Content and docs

- [x] All copy in `content/site.ts`; every line restates facts already on
  the site. No new numbers, awards or roles.
- [x] CLAUDE.md: Brand → Layout gets "/about and /contact have their own
  night heroes (moon phases, order slip) instead of `PageHero`."; Videos:
  these two pages no longer use a loop.

### Checks

- [x] 360×640, 390×844, 768×1024, 1024×768, 1366×650, 1440×900, 1920×1080 on
  both pages; 390 and 1440 next to the reference.
- [x] "Dhrutinandan Swain" on one line at 360 wide.
- [x] The slip never covers the heading between 1024 and 1280 wide.
- [x] The glow around the slip isn't cut off at the sides on phones.
- [ ] A real test message reaches MongoDB, the Sheet and the email: needs the
  Cloudflare secrets, so on a preview deploy (Needs from Ayan). Locally, with
  /api/submit mocked: empty form, wrong number and no connection show the old
  messages inside the slip; the post is the same (`form=contact`, honeypot,
  `name`, `reply`, `message`); sent keeps the slip at 592px, the form `inert`
  and hidden, focus on the thank-you, Tab never lands in the form.
- [x] Labels, placeholders and errors pass 4.5:1 on the paper; placeholders
  never replace labels.
- [x] The "10% off" pill and the WhatsApp button don't cover "Send the slip"
  on phones.
- [x] Keyboard only, reduced motion, JavaScript off.
- [x] One `h1` per page. CLS 0 (loader, intro and scrolling, 390 and 1440).
  The five moons 108 KB together in AVIF.
- [ ] Lighthouse mobile no worse than before (gzip on, 3 runs each, the old
  build from a worktree of 9d8086d): /contact 86 → 85–86, LCP 3.9 → 3.8 s.
  /about 84–85 → 79–81, LCP 3.9 → 4.2 s: its JS is the same (320 KB gz),
  but its LCP is now the heading, which rises after the loader (as on home),
  where the old video poster painted first. Needs Ayan's call (below).
- [x] `npm run lint && npm run build` pass.

## Phase — Footer: giant name below the horizon (B) ✓ (2026-12-23)

The floor under the horizon grows into a giant "d2a", lit from above by the
moon's glow. The small logo inside the moon goes; the name is the footer's
one logo and its home link. Design: canvas "Bigger footer, B" (chosen by
Ayan 2026-12-23).

### Build

- [x] `components/layout/FooterName.tsx`: the wordmark's three paths as an
  inline SVG (d and a in ivory, the swash 2 in wine, path order kept), faded
  by a mask from the top down. One `Link` to `/` around it ("d2a Studio,
  home"); its focus ring is never cut off.
- [x] Moon: logo removed; headline 92px at 1440 (`--cta-size`), 40px at
  390, starting 296px / 222px down the sky (34px / 28px to the buttons).
- [x] Floor from `lg`: links on one row 66px below the horizon (18px, 32px
  gaps, 80px sides; 15px, 20px gaps, 48px sides at 1024–1279). The name sits
  174px below the horizon, footer width minus 40px each side, at most
  1840px wide; the footer ends at 79% of its height; © and Terms 24px from
  the bottom.
- [x] 768–1023: links side by side, the name cut at 79% too (whole, it made
  the footer ~1,475px at 1023). Below 768: pages + Terms in two columns, a
  thin line, contacts, then the whole name (width minus 12px each side), ©
  18px from the bottom.
- [x] Light: the glow spreads below the horizon (wider below `lg`), under
  the reflection and the text; the bottom fades to Ink (130px, 84px below
  `lg`).
- [x] Motion: the name stays still; the rise still ends as the horizon
  reaches the bottom of the screen. The call to action now plays once per
  visit to the page and stays when you scroll back up (Ayan, 2026-12-23).
- [x] CLAUDE.md: the giant name is the one place "d2a" appears without
  STUDIO.

### Checks

- [x] Screenshots: home at 360, 390, 768, 1023, 1024, 1366×650, 1440, 2560;
  /concept and the 404 at 390 and 1440. No sideways scroll anywhere.
- [x] 1366×650: headline 73px on two lines, buttons 92px above the horizon,
  clear of the ring (no change needed).
- [x] © and Terms ≥ 7.6:1 against the brightest part of the name behind
  them. Pill and WhatsApp hidden all through the footer, back on scroll up.
- [x] Text plays once at 390 and 1440: still in place after scrolling up
  and back down.
- [x] Reduced motion and JS off: all visible. CLS ≤ 0.001. 4× CPU: no frame
  over 33 ms; real GPU: none over 25 ms.
- [x] `npm run lint && npm run build` pass.

## Phase — Smooth refresh and page changes ✓ (2026-12-23)

Reported: the site jitters on refresh and freezes in many places; big text
should rise word by word with a smooth ease. Measured on the built site
(phone: 390×844, touch, 4× CPU; desktop: 1440×900).

### What was wrong

- A state inside CSS `:has()` (the concept/creator pills' checked and focus
  looks, the "Something else" field, the @ prefix ring, the hero box ring)
  made Chromium restyle the whole page (~1,700 elements) on every element
  insert. SplitText inserts hundreds at hydration: 0.6–2.6 s frozen on
  refresh and on every page change.
- Every scroll reveal on the page was split and set up at hydration, in one
  long task; a refresh halfway down hid the headings on screen and replayed
  them.
- The hero was painted, then hidden by GSAP and replayed (a blink); the
  navbar dropped in and the WhatsApp button popped on every refresh, not
  only behind the loader.
- /about and /contact: the heading's "-=0.5" start put it before the
  timeline, so it was mostly done on the first frame (popped in).

### Build

- [x] `Input.tsx`: `Choices` pills are a sibling input + label
  (`[input:checked+&]`, `[input:focus-visible+&]`); the "other" field is an
  `other` prop shown by `[input[value=other]:checked~&]`
  (`CHOICE_OTHER`, used by `ConceptForm` and `CreatorForm`). Prefix ring via
  `focus-within`. `HeroLead`: ring from a `peer` span.
- [x] `motion/near.ts` (`whenNear`): one shared IntersectionObserver;
  `RevealText`, `Reveal`, `Stagger`, `ScrubText` and the footer's call to
  action are set up only within half a screen (`NEAR_PRESET`), and skipped
  when already on screen.
- [x] Headings split by words on every screen (no lines on phones); words
  0.9 s, 0.05 s apart; hero 1 s, 0.07 s apart; `EASE.rise` power4 → power3.
  Footer call to action rises by words too, then reverts.
- [x] `html[data-intro]` (head script, 3 s failsafe, not under reduced
  motion) hides the hero steps from the first paint; `RevealSequence`
  clears it once built. `MoonPhases` and `OrderSlip` hold with
  `data-intro-hold`.
- [x] `onHeroStart`: behind the loader as before; otherwise the hero starts
  two frames after it's built. A relative first step starts at 0.
- [x] Navbar drop-in and `Reveal trigger="loader"` only behind the loader.
- [x] CLAUDE.md Motion rules updated (no state in `:has()`, `whenNear`,
  `data-intro`, `onHeroStart`, word timings).

### Checks

- [x] Refresh, time frozen (long tasks over 50 ms), before → after: home
  desktop 825 → 0 ms (4× CPU: 3,425 → 207 ms); phone: home 2,100 → 168,
  /pricing 1,314 → 184, /creators 2,629 → 261, /about 834 → 224, /contact
  294 → 151, /concept 219 → 118, a case study 351 → 52 ms. CLS 0 everywhere.
- [x] Page changes by link: phone /pricing → home 1,652 → 291 ms, home →
  /pricing 1,764 → 149 ms; desktop /pricing → home 746 → 99 ms.
- [x] Scrolling top to bottom (home and /creators on phone, home on
  desktop): no long tasks.
- [x] Hero hidden from the first frame, then words rise on steady ~16 ms
  frames; /about and /contact rise instead of popping. Navbar and WhatsApp
  button steady on refresh; first visit with the loader unchanged.
- [x] Mid-page refresh never hides on-screen headings; headings below rise
  by words and revert. Pills: checked look, keyboard ring, "Something else"
  opens and closes; creators "other"; @ prefix ring; hero box ring for the
  field, not the button.
- [x] Reduced motion and JS off on /, /about, /contact, /pricing at 390 and
  1440: all visible. Bundle blocked: the hero shows after 3 s. No page
  errors.
- [x] `npm run lint && npm run build` pass.
- [ ] Real phone and laptop (Needs from Ayan).

### Follow-up (2026-12-24): navbar, problem slider and pill on refresh

Reported by Ayan on the dev server: after a refresh halfway down home, the
navbar showed only the wine "2", the problem slider jumped, and in the hero
the "10% off" pill showed for a moment and went.

- [x] Navbar: before the page's code ran there was no look, which reads as
  the see-through hero look (ivory text on ivory). The look is now
  `html[data-nav-look]`, set by a head script on the first frame
  (`components/layout/nav-look.ts`, shared rule `navLook`), at once (no
  0.4 s colour fade); the navbar keeps it up to date as before.
- [x] Problem slider: its first run hid the painted DMs and product the
  moment it came on screen. Now its start frame is set while it's still
  below the screen (600px ahead) and it plays once a third is on screen;
  already on screen at load, the painted frame holds ~2 s (as a run does),
  then the next niche plays.
- [x] Offer pill: waits until the form and footer checks have reported once
  (a frame), so it never shows over the hero's handle box and goes again.
- [x] Checks: home, /pricing, /about, /contact, /creators at several scroll
  positions at 390 and 1440: the look on the first frame matches the one
  after the code runs. No hydration warnings (dev). Slider: on screen
  already in its start frame, no visible-then-hidden DMs (desktop and
  phone). Refresh in the hero: no pill; at the prices: the pill fades in
  once and stays. The 56 checks from this phase still pass. Lint + build
  pass.

## Phase — Work flight ✓ (2026-12-24; real-phone check open)

The home "Sites we've built" cards become a scroll flight through our work.
The title sits on ivory; scrolling flies into the dot of the "i" in "built"
and the dark opens inside it. Then three projects (Godhuli, Bombay Creamery,
Unplan): real pages and photos of each fly past, its desktop and phone
versions land together with one warm light behind them, the words stand
beside them (swapping sides each time) and the desktop page scrolls on by one
screen. At the end a light opens over a wall of posters with a round "See
all work" button; clicking it opens /work through a growing round window.
Design: canvas "d2a Work section, 8 directions", page "Final" (desktop and
phone), chosen by Ayan 2026-12-24. The reference's numbers and maths are
copied, not re-tuned.

### Build

- [x] Content (`content/site.ts`): `workFlight` (name, line, home, second
  screen, phone, pieces for desktop and phone, optional `href`; 3–5
  projects, a project with no second screen gets a shorter stop),
  `workWall` (poster columns, wine + real colour), `ownBuilds` (Godhuli,
  Visus). Godhuli is our own build, never a client; its `href` is empty
  (`TODO(ayan)`) and its button hidden. No results or numbers. The
  helpers are marked side-effect free, so none of this data is in any
  client bundle: it reaches the flight as props from the server.
- [x] `components/home/WorkFlight.tsx` (server: the frame, box height and
  title, right before any code runs) in `Work.tsx`; in
  `components/home/work-flight/`: `FlightControl.tsx` (the only part in the
  first load: the links and a watch on the section), `Stage.tsx` and
  `engine.ts` (loaded ~1.5 screens ahead), `layout.ts` (the numbers),
  `dark.ts` (first frame of a refresh mid-flight). `WorkStill.tsx` for
  reduced motion and no JS. Card grid, intro and button off the home page
  (`CaseStudyGrid` stays for /work and /creators). `id="work"` kept.
- [x] Tall box (`len`, in `svh`) with one CSS-sticky stage; the next section
  starts a screen early and slides up over the dark with rounded top
  corners (40px desktop, 28px phone). Stage layers 100lvh on a 100svh
  layout, so no ivory strip when a phone's address bar hides (real phone
  still to see: Needs from Ayan).
- [x] Two layouts (phone below 900px or portrait, desktop otherwise), only
  one rendered; measured on resize only (touch: height-only changes under
  120px ignored); the dot measured again once Epilogue has loaded. A
  resize or rotation keeps your place in the flight (also across the
  layout switch).
- [x] Motion: `p` from one ScrollTrigger, styles written to refs in one
  `paint()`, no React state while scrolling, nothing running when still
  (except the wall's CSS drift and one poster at a time). Lenis position as
  is; touch adds the 14% glide. Only transform, opacity, visibility and
  clip-path change. Mouse tilt and the bloom only on fine pointers.
- [x] "See all work": a real link; a plain click opens the round window
  (1.5 s) onto ink, then /work. Prefetched when the wall comes on screen;
  never flashes the old page; Back returns to the wall, window closed.
- [x] /work shows all five: Godhuli and Visus added as "Our own build",
  no case-study link, kept out of `clients` and off /creators.
- [x] Images: `<picture>` AVIF then WebP (ring WebP only), `home-small`
  below 900px, width and height set. Loaded in order (project 1 ~1.5
  screens ahead, each next one at the stop before it, wine posters and ring
  at the last project, real colours once the wall is on screen), decoded
  before they show. Nothing with the first screen; LCP unchanged. Targets:
  first project < 300 KB, section < 1.4 MB desktop / 900 KB phone.
- [x] The offer pill and WhatsApp button fade out and can't be focused
  while the dark fills the screen; the offer popup never opens mid-flight.
- [x] Reduced motion / no JS: title on ivory, then the three projects on ink
  one under another, then a still wall with the button (layout chosen in
  CSS: `(scripting: enabled) and (prefers-reduced-motion: no-preference)`).
- [x] Accessibility: a list of the three projects (h3, line, link), then the
  "See all work" link; alt text on the desktop and phone shots, decorative
  pieces hidden; "Skip to all our work" before the stage. The list is
  always in the page (the flight's own words are its picture); Tab moves
  through it and the flight goes to each project, its button ringed.
- [x] CLAUDE.md: the three new rules (sticky stage exception, own builds,
  work section look).

### Checks

- [x] 360×560, 390×664, 390×844, 430×932, 768×1024, 1024×768, 1280×800,
  1366×650, 1440×900, 1920×1080; 390 and 1440 at the reference's eight
  stops, next to the pictures: they match.
- [x] The dark opens exactly from the dot, on both layouts (within a pixel
  at 390, 1440 and 1920), also before Epilogue has loaded.
- [x] "Creamery" clear of the phone and the edge at 360 and 390 (17–19px
  and 22–26px); the button fits at 1024 (56px inside the screen).
- [x] Posters reach both edges at every size.
- [x] Fast scroll to the end and back, resize mid-flight, rotate, reload
  halfway: always the right picture, never an empty frame. A refresh
  mid-flight is plain ink from the first frame until the code runs.
- [x] Click, Back, click again; also on a slow connection (window holds ink
  until /work is ready). Ctrl/middle click open a new tab.
- [x] `/#work` lands on the title.
- [x] "How it works" and everything after still trigger at the right place
  (same as before the change).
- [x] 4× CPU: steady while scrolling (real GPU: 60 fps at 390, 1440 and
  1920, no long tasks), idle when still. Images in order.
- [x] Lighthouse mobile before and after: LCP and CLS no worse (LCP
  6.0 s vs 5.9–6.0 s on the same machine, CLS 0).
- [x] Keyboard only; reduced motion; JavaScript off.
- [x] `npm run lint && npm run build` pass.

---

## Phase — Package tags ✓ (2026-12-24; real-phone and Firefox check open)

The home Packages cards become three price tags hanging on a pole. Desktop:
one bunch in the middle of the pole that spreads out as you scroll. Phone and
tablet: each tag on its own pole; Store and Signature wait behind Launch (CSS
sticky) and scrolling lifts the front tag away. Both follow the scroll
forwards and back; nothing is pinned. Design: canvas "d2a Packages section,
8 directions", page "Final: tags", chosen by Ayan 2026-12-24. Built in the
design pack and applied as a patch; `PACKAGE_TAGS_PRESET` is the approved
design's numbers.

- [x] `components/home/PackageTag.tsx` (one tag; four features, then
  "+ N more" with the real count; all text from `packages`),
  `PackageRail.tsx` (pole, tags, motion), `Packages.tsx` (the section).
  `PackageCard` is now the full card only (/pricing, /creators).
- [x] Launch ₹14,999 (was ₹17,999), one line in `content/site.ts`; Creator
  Store stays ₹17,999. The top bar follows on its own.
- [x] Offer: opens on home only after the tags have spread
  (`data-offer-zone` inside the rail); "See the prices" goes to the tags
  (`data-offer-prices`).
- [x] /pricing hero: no `videos.pricing` (it has "₹17,999" and old delivery
  times drawn into it); plain ink.
- [x] Hairlines: the `.tag-paper` mask's corner pictures are 60×60 with 4px
  more paper inside, so the pieces overlap by 3–4px. Same shape.
- [x] Tokens: `--color-tag-paper` `#FFFDF9` (the patch called it
  `--color-paper`, which the /contact slip already uses: the later one won
  and the Launch tag would have been the slip's colour) and `--color-foil`
  `#E3B48C`. CLAUDE.md: brand rows, the motion line, the offer hooks.

### Checks

- [x] `npm run lint && npm run build` pass.
- [x] 390×844 and 1440×900: the bunch, halfway, at rest; phone: Store and
  Signature behind Launch, lifting away in turn.
- [x] No hairline at 110%, 125% or 150% zoom (the old mask shows one at 125%).
- [x] Reduced motion and JavaScript off: the tags hang still in place, no
  transforms, no errors.
- [x] "₹17,999" only on Creator Store; Launch ₹14,999 on home, /pricing,
  /concept and the top bar.
- [x] Lighthouse mobile on home before and after: LCP the same (13.2 s on
  a plain local server, no compression, same in all six runs), CLS 0.
- [ ] A real iPhone (Safari), a real Android phone, and Firefox: Needs from Ayan.

## Phase — Through the tag ✓ (2026-12-24; real-phone, Safari and Firefox check open)

Clicking "Compare packages" on home flies through the hole in a price tag
into /pricing (1.25 s): desktop the Store tag, below 1024px the Signature
tag. The hole shows the live /pricing page, whose hero reveal is already
rising as the hole passes the screen's edges. Design: the same canvas, page
"Final: tags"; `desktop.html` / `phone.html` in the design pack are the
reference (copy `start()` and `paint()`, don't re-tune). Plan first, then
build after Ayan's OK.

- [x] Plan shown and approved
- [x] Build, checks (390, 768, 1440, 1920; slow network, 4× CPU, double
  click, Back during and after, new tab, reduced motion), CLAUDE.md line,
  commit `home: compare packages opens through the tag`
- [x] Delete the design pack files (never committed)

### How it works

- `components/home/through-tag/`: `ThroughTag.tsx` (one component in the
  root layout: loads the flight's code and fetches /pricing ahead when the
  link comes near, then takes the plain left click), `copy.ts` (the
  lifeless copy of the screen in a fixed, `aria-hidden`, `inert` layer),
  `drawing.ts` (the flat SVG of the tags that takes over from 2.5× to 4.5×
  zoom), `flight.ts` (the design's maths and the clock).
- The link stays a normal `<a href="/pricing">` (`data-through-tag`): Ctrl,
  Cmd, Shift or middle click open a new tab; reduced motion, JS off or the
  code not loaded yet give the plain link.
- Until the new page is there the browser plays the flight by itself
  (`element.animate`, transform and opacity only), so the page change can't
  stall it; a slow page makes the camera ease to a stop at t = 0.31 (2.4×)
  and pick up from there. Once the page is in and two frames run smoothly,
  it goes on frame by frame. `router.push` two frames after the click.
- Only /pricing's hero zooms behind the hole (the design's 1.16 → 1), with
  `<main>` clipped at the sides meanwhile. Zooming the whole page moved the
  offer zone off a phone's screen (the pill hid, WhatsApp blinked in), and a
  page wider than the screen made a phone zoom out (everything fixed moved).
- The hero opens at 36% (`html[data-dive]`: `onLoaderDone()` and
  `whenLoaderGone()` wait for it, no `ScrollTrigger.refresh()` while the
  hole opens, the offer popup waits). Parts of the copy below anything the
  camera can see go in empty, at their own size (the click costs 57–66 ms at
  4× CPU instead of 79–88).

### Checks

- [x] `npm run lint && npm run build` pass. No new dependency.
- [x] Flights at 390×844, 768×1024, 1440×900 and 1920×1080, with the button
  near the top and near the bottom, and with the navbar showing: Store on
  desktop, Signature below 1024px; the thread stops at the hole's edge, the
  ring (wine on Store, foil on Signature) sits on it and fades at the end.
  Ends on /pricing at the top with nothing left over (no layer, no ids, no
  `data-dive`, no inline styles), wheel and clicks work again.
- [x] The copy matches the screen: compared pixel by pixel with the page
  change held, only the tags' own swing and the eyelet turning into the ring
  differ. No sideways jump; the layer stays the screen's size all through.
- [x] Pill and WhatsApp button: still copies, the hole passes over them onto
  the real ones; no move or blink.
- [x] Slow page (/pricing held until 1.5 s after the click): the camera
  stops at 2.37× and resumes from there. No page in 6 s: /pricing loads the
  plain way. 4× CPU: runs through, the page change's 330 ms task doesn't
  stop it.
- [x] Double click: one flight, one history entry. Back during the flight:
  home at the same place, at once. Back after: home at the same place;
  Forward: /pricing. Ctrl and middle click: a new tab, no flight. Keyboard
  Enter: flies; Tab and Page Down are held while it flies.
- [x] Reduced motion and JavaScript off: plain link to /pricing.
- [x] On /pricing afterwards: the pill opens the offer dialog, the navbar
  turns to the ivory bar on scroll.
- [x] Lighthouse mobile on home before and after: LCP the same (13.2 s on a
  plain local server, same in all six runs), CLS 0; TBT within run-to-run
  noise (38–48 ms before, 45–57 ms after).
- [ ] A real iPhone (Safari), a real Android phone, Safari on a Mac and
  Firefox: Needs from Ayan.

## Phase: Pricing page ✓ (2026-12-25; real-phone and Firefox check open)

The whole /pricing page is replaced: three cloth rolls that unroll as you
scroll ("How far each price *goes.*"), tear-off pads ("Same questions. Three
*answers.*"), a paper quote you write yourself ("Write your own *quote.*"),
then three questions on ivory and the site's footer. Design: canvas "d2a
Pricing page, 8 directions", page "Final: 1 + 4 + 6", chosen by Ayan on
24 Dec 2026. `pricing-page-reference/` (desktop.html, phone.html, frames) is
the reference: copy the sizes, words and the maths in `rolls()`, `pads()`,
`tilt()`, `tear()` and `renderVals()`, don't re-tune. Never commit it; delete
it at the end. Plan first, then build after Ayan's OK, in three steps with
one commit each.

- [x] Plan shown and approved (24 Dec; also yes to filling the quote into
  /concept's "Anything else we should know?", built in step 3)
- [x] Step 1, `pricing: three rolls`: replaces the hero, the package cards
  and the comparison table
- [x] Step 2, `pricing: tear-off pads`: replaces "No surprises" (`PricingTerms`)
- [x] Step 3, `pricing: write your own quote`: replaces the extras, care
  plan, sample quote and long FAQ; three questions on ivory; clean-up
  (`Comparison`, `Extras`, `PricingTerms`, `SampleQuote`, `comparison`,
  `sampleQuote`, `videos.pricing` and its six files deleted)
- [x] CLAUDE.md lines (motion, brand, content; /pricing's hero; tag paper,
  ivory deep, plum and foil rows)
- [x] Checks: lint (the site; the reference folder's own files fail, it's
  deleted now) and build; side by side at 1440×900 and 390×844; the nine
  sizes; the sums with and without 10% off; a price change; keyboard,
  reduced motion, no JS; Compare packages, the menu, Back; the pop-up, pill
  and WhatsApp button; Lighthouse before and after
- [x] `pricing-page-reference/` deleted (never committed)
- [ ] Real iPhone, Android phone and Firefox: Needs from Ayan

---

## Facts (source of truth for `content/site.ts`)

- Final loader, chosen 15 Dec: "1D Moon phase count". The d2a wordmark sits above a moon; a 0 → 100 count waxes the moon from new to full while labels walk through d2a's process (FREE CONCEPT → DESIGN → BUILD → GO LIVE). Then the full moon turns into a window and opens onto the page.
- The moon is the "dream" in dream to action; the count ending on "GO LIVE" is the action.
- It's global: one overlay in `app/layout.tsx`, shown once per session on whichever page the visitor opens first, covering the whole page. Nothing scrolls until it's gone. Every later page in the session has no loader.
- Slower than the old loader (about 3.5 s instead of 2.4 s) and paced like the rest of the site's motion.


- Studio: d2a Studio — "dream to action". Founder: Mohammed Ayan. Co-founders: Shreeya Mahapatra,
  Dhrutinandan Swain (`studio.cofounders`).
- Domain: d2astudio.in · Email: business@d2astudio.in
- WhatsApp: +91 77499 77352 → `https://wa.me/917749977352`
- Instagram: @d2astudio.in
- Who it's for: Instagram-first brands across India selling fashion, jewellery,
  skincare, food/bakery, cafés.
- Prices, inclusions, extras, care plan, terms and running costs: the
  **2026 rate card** (`assets/d2a Studio Rate Card`; Ayan, 2026-12-07). It
  replaces the earlier package notes here.
  - Offer: free homepage concept with the brand's own products; no advance,
    no obligation. Pay 30% to start / 40% on design approval / 30% before
    go-live; nothing after. Prices final, in INR, no GST added. Written quote,
    valid 7 days.
  - **Launch — ₹14,999** (₹17,999 until 24 Dec 2026), 10–14 working days: up to 25 products with
    variants, bag + Razorpay checkout on the client's account, order alerts
    (email, WhatsApp, Sheet), order on WhatsApp, domain 1 year, basic SEO +
    Analytics, 2 design rounds, 30 days of fixes.
  - **Store — ₹34,999**, 3–4 weeks: Launch + up to 150 products with stock
    tracking, customer accounts + order history, COD + shipping rules,
    Shiprocket tracking, order panel, coupons, GST invoices, 60 days of fixes.
  - **Signature — from ₹54,999**, 5–8 weeks: Store + fully custom design,
    lookbook + brand story pages, unlimited products, custom features and
    integrations, speed + SEO tuning, 90 days of priority support.
  - Extras (one-time): Meta Pixel + CAPI ₹3,999, Instagram Shopping ₹3,999,
    drops/pre-orders ₹4,999, abandoned cart from ₹4,999, photo reviews
    ₹2,999, extra 25 products ₹2,499, descriptions ₹2,999 / 25, delivery
    slots + pincode ₹3,999, gift options ₹1,999, extra page ₹1,499, extra
    design round ₹999.
  - Care plan: ₹999/month or ₹9,999/year; up to 2 updates a month, 30 min
    each, plus minor fixes, uptime and renewal checks, priority WhatsApp.
  - Running costs at actual cost: domain renewal ~₹1,000/year from year 2,
    hosting usually free, Razorpay ~2%, Shiprocket, business email, WhatsApp
    API.
- **Creators** (second lane, `/creators`, Phase 7):
  - Who it's for: creators with about 30k–300k followers. Three kinds:
    creators who sell (courses, presets, coaching, merch); creators doing
    brand deals (fashion, beauty, food, travel); personal brands (LinkedIn
    creators, fitness coaches, doctors, educators).
  - The pitch is about money, never "you need a premium website": a media
    kit page brands can open; selling on their own site, with the money going
    to their own Razorpay account (about 2% fee, no platform cut); an email
    list they own.
  - **Creator Site — ₹11,999**, 7 working days, paid 50% to start / 50%
    before go-live: custom design from our creator template with the d2a
    motion, home page + media kit page, link-in-bio page on their own domain
    (replaces Linktree), brand enquiry form (Google Sheet + WhatsApp alert),
    email signup, domain 1 year, basic SEO + Analytics, 2 design rounds, 30
    days of fixes.
  - **Creator Store — ₹17,999**, 10–14 working days, paid 30/40/30: Creator
    Site + up to 25 courses, presets or merch items, paid 1:1 calls with
    booking, Razorpay checkout on the creator's own account (no platform
    cut), downloads sent to buyers automatically, sale alerts by email and
    WhatsApp.
  - Care plan: ₹999/month or ₹9,999/year (same as brands). For creators: up
    to 2 updates a month, 30 min each (media kit numbers, new collabs, links
    and launches), plus minor fixes, uptime and renewal checks, priority
    WhatsApp replies.
  - Every creator site carries a small "Site by d2a" credit in its footer;
    stated on the page and in the terms.
  - Same offer as brands: a free concept of their homepage (e.g.
    "yourname.in") with a media kit; no advance, no obligation. Prices final,
    no GST added.
  - Relevant past work: Unplan (gounplan.com), creator-led group travel.
- Clients (case studies):
  - **Bombay Creamery** — bombaycreamery.co — premium ice-cream brand;
    partner/distributor enquiry site. Lead case study.
  - **Unplan** — gounplan.com — creator-led group travel platform: trip search,
    host dashboard, chat.
  - **Zharnyx** — zharnyx.com — cybersecurity academy: large multi-page site
    with student login.

## Needs from Ayan

- [ ] **/pricing on a real iPhone, Android phone and Firefox** (2026-12-25):
      scroll the whole page slowly. The cloth should unroll under each roll
      with no flicker; the pads should stay on screen while their sheets
      tear off one question at a time; then the quote. In the quote, pick
      Store, tap "Gift options" and "Photo reviews": each strip should fly
      down to the bar at the bottom (on a laptop, to the paper) and the
      total should read ₹39,997. Tap "See the quote": the page glides to the
      paper, which straightens as it comes up. "Send on WhatsApp" should
      open WhatsApp with the quote written out; "Get a free concept" should
      open the form with the quote in "Anything else we should know?". No
      sideways scroll anywhere, and the WhatsApp button should be out of the
      way over the pads and the quote.
- [ ] **"Compare packages" on a real iPhone, Android phone, Safari on a Mac
      and Firefox** (2026-12-24): on home, scroll to the price tags and tap
      "Compare packages". The camera should fly into the hole in a tag
      (Store on a laptop, Signature on a phone) and /pricing should open
      through it in about a second, with no flash of the home page, no
      jump, and the "10% off" pill or WhatsApp button staying still. Try it
      with the button near the top of the screen and near the bottom, then
      press Back: you should land where you were on home.
- [ ] **The price tags on a real iPhone, Android phone and Firefox**
      (2026-12-24): scroll the home page to "The price is on the tag." and
      on. On a phone, Store and Signature should wait behind Launch, and
      each tag should lift away as you scroll, with no jump or sideways
      wobble of the page; back up, and they come back. On a laptop the
      bunch spreads out along the pole. Also zoom the browser to 110% and
      125%: no faint line on the tags' top corners.
- [ ] **The rate card PDFs** (2026-12-24): `assets/d2a Studio Rate Card/`
      still say Launch ₹17,999 (the site now says ₹14,999). Update them
      when you next send one out.
- [ ] **The old /pricing video** (2026-12-24): `public/video/pricing*`
      (6 files) is no longer used, and it has "₹17,999" drawn in. OK to
      delete it and its line in `content/videos.ts`?

- [ ] **Godhuli: a case study or the live link** (2026-12-24): its
      "Read the case study" button is hidden until `href` in `workFlight`
      (`content/site.ts`, `TODO(ayan)`) has one. Godhuli and Visus are
      shown as "Our own build", never as clients.
- [ ] **OK from Unplan and Zharnyx** (2026-12-24): their pages are on the
      home work wall's posters (and Unplan in the flight). Confirm both are
      happy to have their pages shown.
- [ ] **The work flight on a real phone and laptop** (2026-12-24): scroll
      the home page through "Sites we've built" to the wall and on. It
      should fly smoothly; on a phone, when the address bar hides, no
      ivory strip should show under the dark. Turn the phone sideways
      mid-flight: you should stay on the same project. Tap "See all work":
      the round window opens, then /work; Back returns to the wall.
- [ ] **Refresh on a real phone and laptop** (2026-12-23): open any page,
      scroll halfway and refresh, then click between pages. Nothing should
      blink or freeze; the hero words rise one by one, and the headings on
      screen stay put after a refresh. The navbar should be the ivory bar
      from the first frame, the problem slider should hold its picture
      (then move on), and the "10% off" pill should never flash in the
      hero. Tell me where anything still catches.
- [x] **The PDF in `public/`** (2026-12-23): an untracked PDF sat in
      `public/`, which `npm run build` copies into the site. Removed (moved
      to the Trash) at Ayan's request; never committed.
- [ ] **/contact test message on a preview deploy** (2026-12-23): send the
      order slip once with your own details. It should reach MongoDB
      (`enquiries`), the Sheet and business@d2astudio.in, exactly as the old
      contact form did (same fields; nothing to redeploy in the Apps Script).
      On a phone, try sending with "Go" on the keyboard: the thank-you should
      scroll into view below the navbar.
- [ ] **/about speed** (2026-12-23): Lighthouse mobile went from 84–85 to
      79–81, because the page's largest element is now the "Dream to action."
      heading, which rises after the loader (like home), instead of the old
      video poster. Keep it, or let the heading show at once on /about?
- [ ] **Footer on a real phone and laptop** (2026-12-23): scroll to the
      bottom of any page. The moon should rise smoothly as the footer comes
      in and the ring turn slowly; the WhatsApp button and the "10% off"
      pill fade away there and come back when you scroll up. On /concept and
      /creators, "Get a free concept" in the footer should take you up to
      the form. Tell me if the scroll catches anywhere near the footer
      (if so, the reflection's ring is the first thing to make still).
- [ ] **Phone speed on a real phone** (2026-12-23): open d2astudio.in in a
      private tab on an iPhone and an Android. The moon should start at once
      and move smoothly; scrolling the home page top to bottom should never
      catch. At the prices a "10% off" pill comes in at the bottom (no
      popup); tap it: the sheet opens without the keyboard. Tell me if any
      part still feels stuck, and where.
- [ ] **Problem slider example prices** (2026-12-22): `problemExamples` in
      `content/site.ts` (₹1,899 kurta, ₹2,499 jhumkas, ₹799 serum, ₹1,250
      cake, ₹220 iced latte). They're labelled "for example"; change any
      that look wrong for the market.
- [ ] **Problem slider on a real phone** (2026-12-22): on home, put your
      thumb on the photo and scroll the page up and down: the page should
      scroll, not the line. Drag sideways: the line follows. Let it play
      through Skincare and Food & bakery: the niche buttons slide along,
      the page never jumps.

- [ ] **Redeploy the Apps Script for the offer rework, before deploying
      the site** (2026-12-19). The new popup sends no code, so an older
      script refuses it and visitors see the error with WhatsApp and email.
      1. If the Sheet already has an "Offer" tab (from testing the code
         version), delete or rename it: its columns don't match any more.
         If the Concept, Creators or Contact tab has an "Offer code" header
         at the end, rename it to "Offer claimed".
      2. Sheet → Extensions → Apps Script: paste the new
         `scripts/apps-script.gs` over the old code and save.
      3. Deploy → Manage deployments → edit → Version: **New version** →
         Deploy (same URL).
      4. Deploy the site. On d2astudio.in in a private window, open /pricing
         and wait at the packages: the popup opens after 2 seconds. Enter a
         handle and your email. You should see the prices drop, get a new
         "Offer" tab row (Expires 30 days ahead) and the "New offer lead"
         alert at business@. Nothing is emailed to you. Send a second one
         with the same handle: Repeat = "yes".
      5. Send a /concept form from the same browser: the Concept tab gets
         the day in the "Offer claimed" column.
- [ ] **Offer popup on an iPhone** (2026-12-19): at /pricing the sheet
      slides up after 2 seconds, the strip video plays, the sheet can be
      swiped down, the page behind doesn't scroll, and after "Apply my 10%
      off" the prices show the 10% off.
- [ ] **Read the offer wording** (`offer` in `content/site.ts`) and the
      /terms section. Change anything you don't like.

- [ ] **Moon loader on an iPhone** (2026-12-15): open d2astudio.in in a new
      private tab in Safari. The moon should wax, then open as a round window
      onto the page with a thin pink ring, and the page can't be scrolled
      until it's gone. If the window doesn't appear (the screen just fades),
      Safari skipped the mask: tell me.
- [ ] **Turn on the form auto-reply** (`scripts/apps-script.gs`, 2026-12-15).
      Sent through Resend; full steps in README → Forms → "Auto-reply":
      1. Resend → add domain `d2astudio.in`, add its DNS records in
         Cloudflare (keep all the existing mail records), wait for Verified.
      2. Resend → create an API key (sending access, d2astudio.in only).
      3. Sheet → Extensions → Apps Script → Project Settings → Script
         Properties: add `RESEND_API_KEY` = the key.
      4. Paste the new `scripts/apps-script.gs` over the old code, save, then
         Deploy → Manage deployments → edit → Version: New version → Deploy
         (same URL), and allow the new permission.
      5. Send a test concept form with your own email address: the reply
         should come from business@d2astudio.in. If nothing arrives, check
         Apps Script → Executions.
      6. Read the wording (`autoReply` in `FORMS`) and change anything you
         don't like.
      (The Gmail "Send mail as" step is no longer needed.)

- [ ] **Rotate the MongoDB password** (it was committed to the public repo
      in `.env.example`, 2026-12-15): Atlas → Database Access → edit the
      site user → new password; use the new string everywhere.
- [x] **Forms on Cloudflare Pages** (project `studio-brand`, 2026-12-15):
      secrets in, test form on `studio-brand.pages.dev` reached MongoDB, the
      Sheet and email (Ayan, 2026-12-15).
- [ ] **Move the domain to Pages:** Custom domains → `d2astudio.in` + `www`
      (keep the mail DNS records), check the live site and a form, then
      remove `NEXT_PUBLIC_FORM_ENDPOINT` and the Vercel project.

- [ ] **How it works tags** (`processSteps` in `content/site.ts`, marked
      `TODO(ayan)`): "No advance, no card", "We agree a package", "Valid for
      7 days", then the payment for steps 4–6 ("30% to start", …).
- [ ] **Form preview videos on an iPhone** (2026-12-15): /concept and
      /creators: the loop plays in the dark box under the button, the box
      opens to the full screen width as you scroll to it, and the caption
      picks up the handle as you type.
- [ ] **Taller cuts of the form videos?** (2026-12-15, optional): the
      panel beside the form is screen-tall (about 572×828 at 1440×900), and
      the square loops can only be enlarged ~1.1–1.2× before the art is cut,
      so there's ink above and below. A 3:4 cut (for example 1080×1440) of
      each would fill it edge to edge.
- [ ] **How it works on an iPhone** (Safari plays the MP4 cut): home → How
      it works. Each step's video plays once and stops on its last frame; on
      a laptop, Safari, the card follows the steps as you scroll.

- [ ] **Announcement bar wording** (`announcements` in `content/site.ts`,
      marked `TODO(ayan)`): approve or rewrite the three lines:
  1. "We design your homepage with your own products before you pay anything" → Get a free concept
  2. "Online stores from ₹17,999 with Razorpay checkout and WhatsApp ordering" → See pricing (price from the Launch package)
  3. "Creators with 30k–300k followers get a site of their own too" → For creators

- [ ] **Launch fixes** (live check 2026-12-08; the site went up on Vercel,
      not Cloudflare Pages):
  1. **Site doesn't open in browsers.** `d2astudio.in` redirects to `www`,
     but the certificate covers only `d2astudio.in`, so `www` fails with a
     certificate error. Vercel → Settings → Domains: make `d2astudio.in`
     the primary domain and set `www` to redirect to it (canonicals, sitemap
     and OG URLs all use the bare domain). If `www` still errors, refresh
     its certificate there.
  2. **Forms can't send:** the live build has no form endpoint. Since
     2026-12-09 the forms post to a Cloudflare Pages Function
     (`/api/submit`), which doesn't run on Vercel, so this is fixed by moving
     to Cloudflare Pages. To get forms working on Vercel meanwhile: set
     `NEXT_PUBLIC_FORM_ENDPOINT` to the Apps Script URL in Vercel →
     Environment Variables (Production) and redeploy (Sheet + email only, no
     MongoDB).
  3. **Old URLs 404 and the security headers are missing:** Vercel ignores
     `public/_redirects` and `public/_headers`. Either move to Cloudflare
     Pages (the plan), or stay on Vercel and Claude adds a `vercel.json`.
  4. Vercel Hobby is for non-commercial use only (2026-12-06 decision).
     Stay only on Pro, or move to Cloudflare Pages.
  Email DNS was fine: Cloudflare MX, SPF, `cf2024-1` DKIM, Brevo code +
  DKIM, DMARC `p=none`.

- [ ] **Launch:** push `main` (`git push`; it's 11 commits ahead of GitHub),
      then follow README → "Deploy": connect Cloudflare Pages, add
      the form secrets (`MONGODB_URI`, `APPS_SCRIPT_URL`), connect d2astudio.in (+ `www` redirect), and
      do the launch check in step 7 (test form, old-URL redirects, WhatsApp
      link preview)
- [ ] Try the live site on a real iPhone (Safari: the hero, problem and final
      CTA videos use the mp4 fallback) and a real mid-range Android (smooth
      scrolling). Phase 6 could only emulate these
- [x] Hero video on phones: captions clashed with the headline on 360–390px
      phones. Fixed with Ayan's new `spark-mobile` cut (captions above the
      icon), 2026-12-08
- [ ] For each client: overview, results (if any), 3–5 screenshots with their
      pixel sizes (width × height), permission to show
- [ ] Review "What we built" in `content/site.ts` (`clients[].built`). It was
      written only from the Facts above, so it's thin (Bombay Creamery has one
      line); add what else was built
- [ ] Review the /about and /contact copy (`about` and `contactPage` in
      `content/site.ts`), from the approved design: the moon phases ("People
      like it." … "People buy."), "You" as the fourth person ("nothing goes
      live without your yes"), the bill and its three points, the slip's
      placeholders, and "Asking costs nothing."
- [ ] Review /terms (`content/terms.ts`), written from your answers and the
      Facts. Check especially: "anything not included is priced and agreed
      before we start it"; "On the care plan, we take care of renewing [the
      domain]" (you still pay the renewal at cost); "Razorpay's fees are
      charged to that account by Razorpay"; and that payments not refunded +
      "you keep what we've made" is what you want in writing
- [x] Symbol (moon + arrow) as SVG, for favicon and OG image (logo kit in
      `assets/`, 2026-12-07)
- [x] Signature package inclusions (from the 2026 rate card, 2026-12-07)
- [ ] Redeploy the Apps Script (new version) so the creator form saves.
      (Apps Script → Deploy → Manage deployments → edit → New version; the
      URL stays the same.) Until then /creators shows the form's error state
      with the WhatsApp and email links, like the other forms
- [ ] Review the /creators copy (all new, written by Claude, marked
      `TODO(ayan): review` in `content/site.ts`, `content/terms.ts` and the
      page): package taglines and "Made for" lines ("Your own page, your own
      link", "Sell from your own site"), the three segments, the six "What
      you get" cards, the three "Why your own site" points, the creator care
      plan line, the six FAQ answers (especially "We quote the upgrade in
      writing" and "Already have [a domain]? We use it"), the hero intro, the
      form's "Smaller than that? Send your handle anyway" and success
      message, and the new "Creator packages" clause in /terms
- [ ] Review the home hero handle box copy (`heroLead` in `content/site.ts`,
      `TODO(ayan)`): label, button, and the note "We’ll design yourbrand.in
      as a homepage and DM you on Instagram. No advance, no card." ("and DM
      you on Instagram" was added so people know what sending does), and
      the /creators one (`creatorLead`): "See your own site — free", "We’ll
      design yourname.in as your homepage and media kit and DM you on
      Instagram. No advance, no card."
- [ ] **Forms (MongoDB + Apps Script), README → "Forms":** create the Atlas
      cluster, a site-only database user (insert on `d2a.enquiries`) and
      Network Access `0.0.0.0/0`; deploy the Apps Script (new version, so the
      creator form and the handle boxes on home and /creators save too: a
      "Quick" tab with a "From" column); add `MONGODB_URI` and `APPS_SCRIPT_URL` as
      Secrets in Cloudflare Pages; redeploy; send a test from /concept,
      /creators and /contact and check MongoDB, the Sheet and the inbox.
      Until then the forms show the error with WhatsApp and email links.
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
- [x] The old brand video: not used (AI-generated); Ayan will send a real one
      (2026-12-07)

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

- 2026-12-07: The logo kit in `assets/d2a-logo-kit/` is the source for the
  logo. `Logo.tsx` now shows the kit's wordmark artwork (its "2" is a larger
  swash that overlaps the "d" and "a", which the typed version couldn't
  match), from trimmed lossless WebPs in `public/brand/` (15–21 KB, 2× the
  largest size used). Horizontal mark is 1.5em tall (navbar: 101 × 38px).
  Favicon/app icons = the kit's symbol on ink; the OG image keeps the hero
  line, with the kit wordmark on top. The kit's PNGs are RGB, and Next
  refuses an .ico without RGBA, so the script re-saves them.

- 2026-12-07: Phase 5 (Ayan's answers): /about is facts only, in "we" like
  the rest of the site; a story block appears once Ayan writes one. The old
  brand video turned out to be AI-generated, so it isn't used; the video slot
  waits for a real one. Terms: 2 rounds of design changes (more quoted
  first); payments made aren't refunded and the client keeps the work so
  far; domain in the client's name, first year included, then renewal at
  cost; care plan: monthly cancels any time from next month, yearly is paid
  upfront and not refunded, unused updates don't carry over. Claude's calls:
  /about's h1 is "Dream to action." (accent: "action"), /terms' is "The
  terms, in plain words." (accent: "plain"); /terms has no FinalCta (it ends
  with a "Questions?" box); the video pauses whenever it's off screen; the
  sitemap gives no `lastModified` rather than a made-up one.

- 2026-12-07: The 2026 rate card is the source for every price and inclusion
  (supersedes "Store shows up to 25 products", "up to 5 care updates",
  the old timelines and "last payment takes the remainder"). Payments: each
  part rounded, the 40% design payment absorbs the difference, matching the
  rate card's sample quote. Comparison groups and the "dash" legend follow
  rate card page 3. Creator packages left off until Ayan decides.

- 2026-12-07: Phase 6 (Claude's calls): the Problem heading's word-brighten
  scrub (`ScrubText`) is kept even though Lighthouse flags its dim start
  state (words at 15% before you scroll): it's the effect itself, and
  accessibility still scores 96. /terms clause numbers went from ink/50 to
  ink/60 (4.9:1), and the "Questions?" links to wine-dark (wine is 4.4:1 on
  that tint). The 404 keeps the site's default title (only
  `global-not-found` can set one; 404s are noindexed anyway). The stacked
  wordmark files stay in `public/brand/` (part of `Logo`'s API, unused for
  now).

- 2026-12-08: Phase 7 (Ayan's answers): creators get their own page,
  `/creators`, kept out of the navbar (footer, sitemap and one line on
  /pricing). On the creator form WhatsApp is required and email and message
  are optional, as on /concept. Creator Site's "Not included" lists what
  Creator Store adds. Claude's calls: package cards show the payment in
  rupees; the steps show each package's share as its own chip, and both
  splits are drawn to scale; the form preview turns each ticked "What do you
  do?" into a link-in-bio button and shows the "Site by d2a" credit, but not
  the follower band (it would read as a stat); the Work section has no
  intro, since the Unplan card already says what it is; the hero's accent
  word keeps its full stop inside the italic ("*income.*", as briefed).
- 2026-12-08: Ayan: a link to /creators in the home hero is fine. Claude's
  call: a quiet text line under the two buttons, not a third button, so the
  wine "Get a free concept" stays the hero's one main action.
- 2026-12-08: Ayan: hero exit — the hero stays put while the page slides over
  it and is fully sunk into black fog by 90% of its height (was 50%, then 70%), scrubbed with the
  scroll; on phones too, and on every `PageHero`. Claude's call: CSS sticky
  (not a GSAP pin, so it's cheap on phones and fine with the "no pinning on
  mobile" rule's intent), and no blur anywhere (it made scrolling choppy).
- 2026-12-09: Ayan: save form entries in MongoDB. The forms post to one
  Cloudflare Pages Function (`functions/api/submit.ts`), which saves to
  MongoDB Atlas and forwards to the Apps Script (Sheet + email); "sent" if
  either kept it. Pages stay a static export; this replaces "Forms → Apps
  Script" (2026-12-06). One connection per entry, as Cloudflare's guide does
  (no Durable Object: form volume is tiny).
- 2026-12-09: Ayan: the home hero asks for the brand's Instagram handle
  (one field) instead of two buttons, to collect leads. Saved only when the
  button is pressed (never while typing), then /concept for the rest.

## Session log
- 2026-12-25 · Ayan: /pricing rolls, the words under Launch's and Store's cloth ("Taking orders in DMs? This is
  enough." and its button) no longer stick at 30% of the screen and slide down while Signature keeps unrolling: they
  sit just under their own cloth and scroll away with it (`.roll-end` in globals.css; desktop only, the phone's roll
  has them inside the cloth).
- 2026-12-25 · Pricing page, step 3: write your own quote (phase done). The extras, care plan, sample quote and long
  FAQ are replaced by "Write your own *quote.*": a real form (package radios, ten tear-off strips as checkboxes, care
  plan radios; nothing sent, no name or number asked) beside a paper that adds it up, held in the middle of the
  screen from 1024px (CSS sticky, clear of the navbar when it fits), under the choices on phones with a bar showing
  the total until the paper is in sight. The design's `tilt()` and `tear()` are copied (engine `quote()`, numbers in
  `PRICING_PRESET.quote`; the strip's flight is CSS); the head script draws the paper's tilt and the bar on a
  refresh too. Words in `pricingPage.quote`, amounts from `packages`, `extras`, `carePlan` and `paymentSchedule()`;
  the care plan is never in the total; "from" for Signature and abandoned cart (which carries "WhatsApp API charges
  extra." from `extras`). With the offer the package, total and payments show 10% off without a flash, extras and
  care don't. "Send on WhatsApp" writes the quote into the message; "Get a free concept" fills it into /concept's
  "Anything else we should know?" (`?quote=`; an existing field, so the Apps Script needs no redeploy). "Start a
  quote with …" picks the package, glides there and moves focus to it. Then "Questions, answered." on ivory:
  three questions (`pricingFaq`, the first open: `Accordion` gained `defaultOpen`), running costs and the creator
  link. `useScrollReader` gained `measureOn` (the paper grows without the section changing height). Deleted:
  `Comparison`, `Extras`, `PricingTerms`, `SampleQuote`, `comparison`, `sampleQuote`, `OfferLine`'s `compact`,
  `videos.pricing` and its six files; `pricing-page-reference/` removed (never committed). Checked: sums ₹39,997 →
  ₹11,999 / ₹15,999 / ₹11,999, with 10% off ₹36,497 → ₹10,949 / ₹14,599 / ₹10,949, options ₹13,499 / ₹31,499 /
  from ₹49,499; a price change (Store, gift options, care plan) followed on the pads, quote, paper, care cards and
  questions; the nine sizes (no text out of its box, no sideways scroll); keyboard; reduced motion and no JS laid
  flat (no JS: the first package's quote, choices locked so the paper always matches); menu, Compare packages and
  Back (back where you left); the pop-up stays off the quote, the pill and WhatsApp step aside. Lighthouse mobile,
  three runs each: before 83 / LCP 4.3–4.4 s, after 82–83 / LCP 4.4–4.5 s, CLS 0, TBT 20–50 ms (the phase began at
  79 / 5.6 s). Noticed, not new (the build before step 3 does the same, and home and /creators more so): on a
  refresh far down a long page, Chrome paints its first frame before the end of the HTML is parsed, so the
  restored scroll shows short for a frame or two, then jumps; each frame is drawn right for its own scroll. If it
  matters, a render-blocking `<link rel="expect">` could hold the first paint until the end of the page. Lint + build
  pass.
- 2026-12-25 · Pricing page, step 2: tear-off pads. "No surprises" (`PricingTerms`, deleted in step 3) is replaced
  by three tear-off pads held on screen (CSS sticky) for 4.5 screens of scroll: five questions (the prices, when you
  can start selling, how you pay, free fixes, who owns it), torn off sheet by sheet as in the design's `pads()`
  (copied into `engine.ts`, numbers in `PRICING_PRESET.pads`, sizes in CSS from the design's formulas, in svh).
  Words in `pricingPage.pads`; amounts from `packages` and `paymentSchedule()`, 10% less with the offer (also
  "at ₹49,499"). The pinned layout only once the engine has drawn it (`data-pads-on`), so a page whose code never
  ran still reads flat. The head script now draws the rolls and the pads; `RollsReader` became `PricingReader`.
  The pill and the WhatsApp button step aside over the pads (`FLOATS_ASIDE`, `data-at-pricing` by `FloatsAside`).
  Found against the design: at 1024–1200px "When can I start selling?" ran off the screen (it was kept on one
  line), now two balanced lines in the room the design keeps; at 360×640 the ownership sheet's three-line caption
  didn't fit, now its "You" gives way on narrow phone pads only; Manrope (variable) runs 3.5% wider than the
  design's file, so phone captions use 6px of the sheet's padding. Checked at the same nine sizes plus 375×667
  and 1100×700, reduced motion, JS off, the offer, a refresh mid-pads (first painted frame already pinned, no snap),
  the menu. Lint + build pass.
- 2026-12-24 · Pricing page, step 1: three rolls (design "Final: 1 + 4 + 6"; plan approved). The /pricing hero,
  package cards and comparison table are replaced by three cloth rolls (desktop) and one roll cut in three places
  (phone), every price, row and time read from `content/site.ts` (`pricingPage`, `rollRows`; `Package` gained
  products, weeks, fix days and who, and builds the old strings from them). The design's `rolls()` maths is copied
  into `components/pricing/engine.ts`, shared by the scroll reader (`useScrollReader`, new in the motion kit) and a
  head script that draws the first frame before the page's code runs (`first-frame.ts`). Two-box cut, transforms
  only; `soft()` only on touch. New tokens for the rolls, cloth and glow; `/textures/*` cached. With the offer the
  10%-off amounts and the offer line show without a flash. Old sections below stay until steps 2 and 3. Our
  variable Epilogue sets some lines 1–2px off the design's file: Signature's phone end heading kept on one line;
  at 360px the title takes two lines (design: three). Checked at 1440×900, 390×844, 1280×690, 1024×700, 1920×1080,
  820×1180, 390×664, 360×640, 844×390 (flat): no sideways scroll, no text outside its box; reduced motion and JS off
  (flat), the offer, keyboard, arriving through the tag, from the menu and with Back. Lint + build pass.
- 2026-12-24 · Through the tag (from Ayan's design pack; plan approved). "Compare packages" on home now flies
  through the hole in a price tag into /pricing, as in the design (its `start()`/`paint()` maths copied, not
  re-tuned): a lifeless copy of the screen in a fixed layer, the real page changing underneath, the hole cut out of
  the copy, a flat SVG of the tags from 2.5× zoom, the ring on the hole's edge. New `components/home/through-tag/`
  (ThroughTag, copy, drawing, flight), `THROUGH_TAG_PRESET`, `html[data-dive]` in `loader-events.ts` (read by
  `useScrollRefresh`, `ScrollFog` and the offer). Found in testing: zooming the whole new page hid the phone pill
  and made a phone zoom out, so only the hero zooms and `<main>` is clipped at the sides meanwhile; the back
  thread showed through the open hole; the copy is lighter (unseen parts left empty). Checked at 390/768/1440/1920,
  slow page, 4× CPU, double click, Back, new tab, keyboard, reduced motion, JS off. Lint + build pass. Lighthouse
  mobile home: LCP and CLS unchanged. The design pack files are deleted (never committed). Real devices,
  Safari and Firefox still to try (Needs from Ayan).
- 2026-12-24 · Package tags (from Ayan's design pack, chosen 2026-12-24). Applied `d2a-packages-tags.patch` with
  `--3way`. Three conflicts, both sides kept: `motion/index.ts` (our FOOTER/NIGHT presets + PACKAGE_TAGS_PRESET in
  one export line), `motion/presets.ts` (NIGHT_PRESET closed, then PACKAGE_TAGS_PRESET), `globals.css` (the footer,
  night and work flight styles, then the tag styles). One clash the merge didn't catch: the patch's
  `--color-paper: #fffdf9` beside our `--color-paper: #fbf6ee` (the /contact slip); the later one won, so the Launch
  tag would have been the slip's colour. Renamed the tag's to `--color-tag-paper` (`bg-tag-paper`). Then the
  hairline fix (60×60 corner pictures, 3–4px overlap; checked at 110/125/150% against the old mask, which shows the
  line at 125%), CLAUDE.md, checks at 390 and 1440, reduced motion and JS off. Lint + build pass. Lighthouse mobile
  home: LCP and CLS unchanged.
- 2026-12-24 · Work flight, wine photos (Ayan's ask). The seven photos that fly past the projects (Godhuli's lagna,
  choker and golden hour; Bombay Creamery's scoops and tubs; Unplan's mountain and travellers) are now wine, the same
  look and strength as the wall's posters, always on. The desktop and phone screens and the page shots stay in real
  colour. New `scripts/wine-photos.mjs` makes a photo's `-wine` copy (the ramp measured from all 28 poster pairs;
  sharp comes with Next, no new dependency); the real-colour originals are out of `public/` (git has them). Same
  load order, about 50 KB lighter. CLAUDE.md: one line under the work section's look. Lint + build pass.
  Also fixed the dev "1 Issue" badge (React: "Encountered a script tag while rendering React component", on coming
  back to the home page): the flight's first-frame script (`dark.ts`) now sits in the layout's <head> beside the
  navbar's, and the floating buttons go at once (no fade) while it marks the dark, so a refresh mid-flight on a phone
  no longer shows the WhatsApp button fading out. Back from /work (or a case study) to the middle of the flight used
  to paint the ivory title and the WhatsApp button for a frame or two, then fade the button out: `FlightControl` now
  starts the same watch (`watchFlightDark`, in `dark.ts`) as the home page mounts, so every painted frame is ink with
  no floating buttons (checked frame by frame at 390 and 1440; reload, scroll-through, navbar and reduced motion
  unchanged).
- 2026-12-24 · Work flight (from Ayan's design pack, chosen 2026-12-24). Home "Sites we've built" is now a scroll
  flight: into the dot of the "i", Godhuli, Bombay Creamery and Unplan (desktop + phone, one warm light, words
  swapping sides), then the poster wall and "See all work" opening /work through a round window. Reference numbers
  and maths copied; 390 and 1440 match the eight reference pictures. Built as a server frame, a small client control,
  and the stage + engine loaded ~1.5 screens ahead, with the data as props from the server (no flight data in any
  client bundle), so mobile LCP is unchanged (6.0 s vs 5.9–6.0 s). Godhuli and Visus on /work as "Our own build".
  Also: a list of the projects for screen readers and the keyboard (Tab flies to each), a refresh mid-flight is ink
  from the first frame (`dark.ts`), resize/rotation keep your place, the custom cursor stays a dot over the moon
  (`data-cursor-plain`), and the offer popup waits until you're out of the flight. Budgets: first project 190 KB,
  desktop 1.30 MB, phone 0.85 MB. Real GPU at 4× CPU: 60 fps. The design pack, prompt and reference were deleted
  and never committed. `npm run build` failed twice with a Turbopack "next/font/google queries" error and passed
  each time on rerun (looks like a cache flake). Lint + build pass. No phase is marked next.
- 2026-12-24 · Refresh follow-up (Ayan, dev server): navbar showed only the "2" after a refresh halfway down,
  the problem slider jumped, and the pill flashed in the hero. Navbar look moved to `html[data-nav-look]`, set by a
  head script on the first frame, at once (`nav-look.ts`). Slider: start frame set off screen; already on screen,
  the painted frame holds, then the next niche. Pill waits for its first form/footer checks. Checked at 390 and
  1440 on dev and the build; the 56 checks pass. Lint + build pass.
- 2026-12-23 · Smooth refresh and page changes. Root cause of the freezes: state inside CSS `:has()` (form pills,
  prefix and hero box rings) made every element insert restyle the whole page, and SplitText inserts hundreds at
  hydration. Now sibling / peer / focus-within selectors. Scroll reveals set up only near the screen (`whenNear`)
  and skipped when already on screen; headings rise by words everywhere (0.9 s, power3.out), footer too. Hero
  hidden from the first paint (`data-intro`, 3 s failsafe) so a refresh no longer blinks it; navbar and WhatsApp
  stay still unless behind the loader; /about and /contact headings rise instead of popping. Refresh frozen time,
  phone 4× CPU: home 2,100 → 168 ms, /creators 2,629 → 261 ms; page changes ~1.7 s → ~0.15–0.3 s. CLS 0. Reduced
  motion, no JS, bundle blocked: all visible. Lint + build pass. Real devices still to try (Needs from Ayan).
- 2026-12-23 · Footer: giant name below the horizon (B). An inline-SVG "d2a" (`FooterName.tsx`) fills the floor,
  faded from the top and lit by the moon's glow; it's the footer's one home link. Logo removed from the moon,
  headline 92px at 1440. Name cut at 79% of its height from 768 (whole below). The call to action now plays once
  and stays on scrolling back up. Checked 360–2560, 1366×650, reduced motion, no JS, contrast, 4× CPU, CLS.
  Lint + build pass.
- 2026-12-23 · About and Contact: night heroes instead of `PageHero`. /about: "Dream to action." with five moon
  phases (light up in turn after the loader), the team with "You" as the fourth person, "You see it before you pay."
  with the bill (30/40/30 from `paymentTerms`). /contact: "Let's talk.", three contact rows and the order slip
  (same form, fields and backend; drop with a tiny swing, "Got it" stamp), then the three steps. New: `NightSky`,
  `Paper`, `Input` "line", `NIGHT_PRESET`, tokens night / night-deep / paper. Removed the about and contact loops
  (12 files), NameMeaning, Founder, HowWeWork, BrandVideo, ContactTiles, ContactForm, the client strip on /about,
  and the photo / story / video slots. Checked 360×640 to 1920×1080; 390 and 1440 against the reference; reduced
  motion; no JS; CLS 0; Lighthouse above. The design zip had been committed in 9d8086d (not pushed).
  Lint + build pass.
- 2026-12-23 · Footer felt choppy. Not the frame rate (real-GPU window: ~60 fps through the footer, reflection
  included): each text piece was tied to ~120px of scroll, so every wheel notch jumped it a step. Now only the moon is
  scrubbed (gentler ease); the logo, headline lines and buttons play in as a timed sequence once the moon is nearly
  in place, and back out on scrolling up. Lint + build pass.
- 2026-12-23 · Footer: the call to action comes in piece by piece with the scroll: logo, "Ready to sell", "beyond the
  DMs?" (each line rising through a mask), then each button, from halfway through the rise to its end. Final layout
  unchanged at 390 and 1440; focus, reduced motion and no JS show it all. 4× CPU: no frame over 33 ms. Lint + build pass.
- 2026-12-23 · Footer: text hidden while the moon rises, fading up (opacity + 24px) over the last 30% of the rise, on
  the same scroll timeline; the moon eases into place and the scrub glides (0.8 s) instead of following each wheel
  step. Keyboard focus inside shows it at once; reduced motion / no JS: all in place. 4× CPU: no frame over 33 ms.
  Lint + build pass.
- 2026-12-23 · Footer: the eclipse (9B). One scene replaces FinalCta + footer on every page (404 too): moon rising
  over a horizon, call to action inside it, links on the floor over a reflection (from lg). New `Eclipse`,
  `FooterScene`, `FooterConceptLink`; sizes from the moon's radius in `globals.css`; new sky tokens; `footerCta`
  content; `FOOTER_PRESET` (scroll-tied rise, 34% / 15% on phones); CSS drift paused off screen. Offer pill fades
  and goes inert at the footer, WhatsApp button hides (`data-at-footer`). Receipt video and FinalCta deleted.
  Tablet: radius capped at 440px, text centred in the visible moon, floor side by side from md. Checked at 360–1920
  and every page at 390/1440, reduced motion, no JS, keyboard, 4× CPU (no frame over 33 ms), CLS ≤ 0.001.
  Lint + build pass.
- 2026-12-23 · Smooth scrolling (UX audit of every page, phone 4× CPU + desktop): pages kept building themselves
  as you scrolled. Motion kit: on scroll only headings, images and cards move (0.6–0.9 s, from `top 95%`);
  paragraphs, lists, links and buttons are simply there; played headings revert their split. Hero preset ~1 s;
  scroll-brightening text starts at 0.35 and is done by mid-screen; Lenis glide 1.2 → 0.9 s. Loader: no number
  (it stalled at "40" on phones), 1.3 s moon, hero starts rising just before it opens. Offer popup: opens only
  once scrolling stops; its ~0.6 s freeze was the italic Fraunces loading and every split heading re-splitting,
  now loaded ahead + reverted splits (0 long tasks). Phones: offer pill only at the prices, WhatsApp steps aside.
  `scrollbar-gutter: stable`. "How it works" files untouched (it shares the kit, so its text no longer fades).
  Content invisible on arriving at a screen: desktop 61% → 27%, phone 31% → 8%; still hidden after 0.6 s:
  29 → 2 and 17 → 2 (the slider's invisible drag input). First visit to a usable hero: desktop ~4.5 → ~2.5 s,
  phone ~4.75 → ~3 s. No frame over 50 ms on any page; reduced motion + no JS: 0 of ~510 items dimmed.
  Lint + build pass. CLAUDE.md Motion rules updated. Real phones still to try (Needs from Ayan).
- 2026-12-23 · Home payment as one sentence (Ayan's pick from the "Payment, one sentence" design): under the
  "How it works" steps, the three wine bars become one `ScrubText` `<p>` ("You pay 30% to start, 40% once you
  approve the design, and 30% before your store goes live. Nothing is due after that."). Percentages from
  `paymentTerms`, wording in the new `paymentSentence` (`content/site.ts`); only the percentages are wine, the
  last line `ink/60` (4.9:1). Epilogue 600, 1.8rem → 2.75rem from `lg`, max 1000px, left edge on the step card
  and the Packages heading; 4rem above it (6.5rem from `lg`), then the normal section gap. `PaymentPlans` stays
  for /creators. Lint + build pass. Checked 390/768/1440 normal, reduced motion and no JS: every word at
  full strength without the scrub, a percentage never splits from its % sign (320–1440), same height in every
  mode (no layout shift).
- 2026-12-23 · Phone speed: the loader's intro is CSS from the first frame (transforms, opacity, a CSS counter;
  1.8 s on phones), GSAP only fades it and opens the moon; `whenLoaderGone()` holds the hero video and the
  load/font refresh until the opening is over. The problem slider animates only the layout on show (GSAP
  measuring the hidden one restyled the whole page: a ~600 ms scroll freeze). No Lenis on touch; heroes scroll
  normally on phones; the WhatsApp flag sits on the button (IntersectionObserver). Hero loops start after load,
  when idle. Phones get the offer pill at the prices instead of the popup; dialog code prefetched; touch opens on
  the title. Zips moved out of `public/`. CLAUDE.md: Lenis on `pointer: fine` only, `whenLoaderGone()`, no
  transform tweens on `display: none` elements. Lint + build pass. Phone 4× CPU before → after: usable 6.6 → 4.4 s,
  longest scroll task ~600 ms → under 50 ms; Lighthouse mobile home 81 → 83 (main thread 8 → 5.1 s), /pricing
  85 → 87, LCP and CLS unchanged. Real phones still to try (Needs from Ayan).
- 2026-12-22 · Problem slider: home "The problem" loses the Dukaan video for a before/after slider through
  the five niches (`components/home/ProblemSlider.tsx`). The same photo is a grey feed with DMs left of the line
  and a product page right of it; one GSAP timeline per niche (`PROBLEM_PRESET`), one line value that sets the
  clips, the line's transform, the phone panel and a hidden range input. The two layers are clipped on either
  side of the line (no dark edge round the light corners). Desktop and phone layouts are both in the HTML, CSS
  shows one. Photos from Pexels via `scripts/problem-images.mjs` (sharp, which ships with Next) →
  `public/problem/*.webp`; `problemExamples` + `problemSlider` in `content/site.ts` (`niches` is now `as const`,
  `Niche` type); `--color-plum`, `--color-plum-soft`. Heading one line from lg, three on phones; points
  unchanged. Under 390px the phone DMs are 14px so none cross the line at rest; on short desktop screens the
  box shrinks to 512px so buttons + box fit under the navbar (1366×650). Removed `videos.dukaan` and
  `public/video/dukaan.*`; CLAUDE.md updated (Videos, Content rules, Brand table). Lint + build pass. Checked
  360×640, 390×844, 768×1024, 1024×768, 1366×650, 1440×900, 1920×1080 (no overflow, DMs clear of the line,
  product row fits), motion at 390/1440 for Fashion and Jewellery, rapid clicks + drag mid-sweep + pick (no
  jumps, one timeline), off screen and hidden-tab pause, keyboard, reduced motion, JS off, CLS, corners at 3×.
- 2026-12-22 · Clear header: the navbar is see-through over ink heroes, the hero runs behind it to the top of
  the screen (`data-ink-hero` on `ScrollFog`, `--nav-offset`, header margin), and it turns ivory over the ivory
  sections. Three looks set by `data-look` on the header from the next section's position; colours are CSS
  variables in `globals.css` ("Navbar looks"), so the first paint and JS-off are right. Stacked ivory/ink
  wordmarks, `Button variant="nav"`, the line is an inset shadow (the header is exactly `--spacing-nav`),
  looks change instantly while the bar is hidden. Without JS the header is in the page flow on ink-hero pages.
  Home headline from lg `min(6.7vw, 11.2svh, 7rem)`. Mobile menu top row opens at the navbar's top. Lint + build
  pass. Checked home, /pricing, /creators at 390, 768, 1366×650, 1440, 1920 (all three looks), contrast in each
  look, menu positions, loader, reduced motion, JS off, CLS. Then, Ayan's choice for 1024: from 1024 to 1279
  (landscape, ≤16:9) the home video shows its whole frame at the hero's bottom (`hero-fit` variant,
  `object-contain` + a mask fading its top edge), so the Spark sits right of the text. Lint + build pass;
  checked 1024×600/640/768, 1152×720, 1279×800, and 1280×800, 1366×768, 1024×1366 unchanged.
- 2026-12-22 · Footer: same palette as the final CTA. Two decorative wine radial glows (`from-wine/30` top-right,
  carrying on from the CTA's receipt-video glow; `from-wine/10` bottom-left) behind the ink footer, CSS only, so
  it shows without JS and under reduced motion. Lint + build pass; home footer checked at 390 and 1440 (reduced motion).
  Then: no border between the final CTA and the footer. The CTA video fades out at the bottom (lg) and the CTA
  gets a bottom glow mirroring the footer's top one (same width and stops at the shared edge), so they run together
  as one gradient. Lint + build pass; seam checked at 390 and 1440.
- 2026-12-21 · Team: Dhrutinandan Swain added as co-founder. `studio.cofounder` → `studio.cofounders` (list) plus
  `founderNames` ("Mohammed Ayan, Shreeya Mahapatra and Dhrutinandan Swain") for the /about intro and meta
  description; author meta lists all three; /about team grid goes to three columns at `lg`. Lint + build pass;
  /about team block checked at 390 and 1440 (reduced motion), no horizontal scroll. "Solo web studio" → "small
  web studio" in CLAUDE.md and README.
- 2026-12-19 · Offer rework: prices drop on claim, popup only at the prices (Ayan's brief; 30 days, one step,
  pill on every page). No code: `OfferSketch`, `CopyCode`, `OfferNote`, `makeCode` and the code email
  (`sendOfferCode`) are gone. New `OfferSwap` (both amounts in the HTML, picked by the head script's
  `html[data-offer]`), `OfferLine` (was `OfferPrice`), `OfferField` (was `OfferCodeField`, sends "Offer claimed"),
  `formatIsoDay()`, `offer.delayMs`, `data-offer-zone` on the three packages sections, `<Offer />` in the root
  layout. Checks (Chromium, `out/` served locally, `/api/submit` mocked and recorded): 70 flow checks (both sizes:
  opens at 2 s at the packages, not at 1.2 s; video plays, no texts; errors; the request has no code; prices,
  payment lines and the comparison drop; "See the prices"; failing requests leave prices alone) + 91 more
  (home and /creators zones, scrolled past quickly → nothing, once a visit, never on /about, /work, a case study,
  /terms, /concept, /contact or the 404; the pill on every page and not over forms; claimed and expired; waits
  for the loader and the menu; CLS 0 with and without an offer on /pricing, home and /creators; prices swap with
  the JS blocked; "Offer claimed" sent by the forms; keyboard; reduced motion; JS off) + 40 page sweeps (no
  errors, no sideways scroll) + 20 Apps Script checks on stubbed services (row, Repeat, alert only, refusals,
  "Offer claimed" header added to an existing tab). Found on the way, not changed: opening the mobile menu
  scrolls the page near the top and it stays there after closing (the `html.menu-open` scroll lock, older than
  the offer). Lint + build pass. Ayan: redeploy the Apps Script before deploying (Needs from Ayan).
- 2026-12-17 · First-visit offer (popup, 10% off the first build). New `components/offer/` (`Offer`, lazy
  `OfferDialog`, `OfferSketch`, `OfferPrice`, `OfferNote`, `CopyCode`, `OfferCodeField`, `useOffer`),
  `lib/offer.ts`, `offer` in `content/site.ts`, `discounted()` (16,199 / 31,499 / 49,499 / 10,799 / 16,199),
  `formatShortDate()`, `OFFER_PRESET`, `videos.popupPreview`, `LoopVideo` `paused`, `Input` takes a `ref`, /terms
  "First-project offer", the "Offer" tab + code email + "Offer code" column in the Apps Script, `submit.ts`:
  offer needs the Sheet, and an optional patterned field may be left out. Checks (Chromium, `out/` served
  locally, `/api/submit` mocked and recorded): 193 scripted checks pass. They cover the flow at 1440×900 and
  390×844 (focus, errors announced, handle link cleaned, video → sketch, code saved and shown, Copy), every
  trigger (40% on home and /about, after the first case study, exit intent, 25 s on a phone, waits for the
  loader and the mobile menu, once a visit), never on /concept, /contact, /terms, the 404 or by itself on
  /creators, the pill (reopens, focus returns, hides over the creators form), claimed and expired offers,
  price lines on /pricing, home and /creators with CLS 0 (with and without an offer), the code sent with
  /concept and /contact, failing requests (no code, nothing saved), reduced motion (poster only), JS off,
  swipe to close, keyboard only, and the Apps Script on stubbed services (row, Repeat, alert, code email by
  Resend or MailApp, a mail failure, the header added to an existing tab). Exact request the popup sends:
  `form=offer&website=&instagram=bombay.creamery&code=D2A-FIRST-47V9&expires=2027-01-16&page=/&shownBy=scroll&email=…&format=json`.
  Lighthouse mobile, 3 runs each, before → after: home performance 68–69 → 68–69, LCP 7.7 s → 7.7 s,
  CLS 0 → 0, TBT ~166 → ~172 ms; /pricing 68–69 → 69–71, LCP 7.3–8.6 s → 7.4 s, CLS 0 → 0. The dialog's
  code and videos load only when it opens. Lint + build pass. Ayan: redeploy the Apps Script (Needs from Ayan).
- 2026-12-15 · Moon loader (global first-visit loader). **Undoes e7c472d** (the 2D headline loader): the home
  heading is the plain "Your Instagram, turned into a *store*." word-rise again; `HeadlineLoader`, `HeroLine`,
  `studio.loaderWords` and `data-first-visit` are gone; the navbar drops in after the loader again; `PageHero` and
  the 404 wait for it again. New `components/motion/Loader.tsx` + `LOADER_PRESET`, `studio.loaderStages`, CustomEase
  `"kinetic"`. On approval Ayan added: `inert` on everything but the loader while it's up, and the `PageHero` handle
  box (/creators) rising in with the buttons. Checks (Chromium, `out/` served locally): frames at 0.3–3.8 s on
  home, /pricing and /concept at 390×844 and 1440×900 match the timeline (count 100 at 2.4 s, opening at 2.55 s,
  overlay gone by 3.8 s); moon centre = viewport centre exactly (195,422 and 720,450); Tab ×5 during the loader
  stays on `<body>`; Space, Page Down, arrows, End, wheel and touch swipe leave `scrollY` at 0; after it the page is
  at the top, scrolls and Tab works; second page no loader; reduced motion and JS off show the page at once;
  bundle blocked → gone at 6 s; JS after 4 s → skipped; no page errors. Lighthouse mobile, home, 3 runs each,
  before → after: performance 65 → 68, LCP 7.7 s → 7.7 s (simulated; the LCP element is the hero poster, which
  Chrome counts as painted under the overlay, so the longer loader doesn't move it), CLS 0 → 0, TBT 160 → 170 ms.
  Lint + build pass.
- 2026-12-15 · Form panel, no gap (Ayan). The navbar hides on the way down, so the panel sticking at the navbar's
  height left an ivory strip above it. Now it sticks at the top, full screen height; the card only opens sideways
  (no inset above or below); caption and pause button sit below the navbar's height. New check: on both pages at
  1440×900, 1280×720 and 1920×1080, scrolling down → panel spans 0 to the screen bottom; scrolling up → the navbar
  covers only its top, caption and button below it (12/12). Earlier suites pass again (34 + 66 + fast-scroll and
  reduced motion). Lint + build pass; Lighthouse mobile /concept: CLS 0, LCP 6.8 s.
- 2026-12-15 · Immersive form panel (/concept, /creators). New kit piece `components/motion/Immerse.tsx` +
  `IMMERSE_PRESET`: the video panel bleeds to the screen's right edge (phones: both edges) and, scrubbed to the
  scroll, opens from the rounded card to the full panel while the video layer grows from the card's size; on `lg`
  it's sticky flush under the navbar, screen height minus navbar. Only clip-path and transforms animate. Lint + build
  pass; browser checks pass (Chromium, `out/` served locally): 34 scroll-state checks at 1440/1280/1920/390 on both
  pages (panel size constant while opening, reaches the edge, no horizontal scroll, no console errors), the 66
  earlier ones (centred, caption, sticky at the navbar, a11y, keyboard, reduced motion and JS off = full panel with
  poster and no video request, both forms POST), fast wheel scroll down/up returns to the exact card, reduced
  motion = no clip. Lighthouse mobile on /concept (two runs): performance 74, LCP 6.8 s (unchanged), CLS 0,
  accessibility 100.
- 2026-12-15 · Form preview panel (/concept, /creators). Ayan: bigger, screen-tall and sticky, then video only (no
  sketch), creators centred. New `components/form/PreviewPanel.tsx`: the loop fills the dark box, centred both ways,
  live handle caption on top and note at the bottom; from `lg` it's screen height minus navbar and margins, sticky.
  Concept enlarged 1.08×, creators 1.18× (from per-frame measurements). Sketch, `PreviewVideo`, `LoopVideo.paused`
  and `creatorWork[].link` removed; forms only track the handle. Lint + build pass; 66 browser checks pass
  (Chromium, `out/` served locally, 1440/1280/834/390 on both pages: plays, centred to 0px, caption updates, box
  size fixed, height + sticky offset exact, pause by mouse and keyboard, only the button announced, reduced motion
  and JS off = poster with no video request, no request at phone page top, both forms POST). Lighthouse mobile on
  /concept (two runs): performance 74, LCP 6.8 s (hero poster; 6.7 s before), CLS 0, accessibility 100.
- 2026-12-15 · Form preview videos (/concept, /creators). `PreviewVideo` (components/form) lays the square
  `conceptPreview` / `creatorsPreview` loops over the sketch while every value the sketch reads is empty; first
  keystroke → 400 ms crossfade to the sketch, cleared → back. `LoopVideo` got a `paused` prop, and its observers now
  read the latest entry (a quick out-and-back between frames left it paused while on screen). `aria-hidden` moved
  from the box to caption, sketch and bottom line, so only the pause button is announced. Lint + build pass; 52
  browser checks pass (Chromium, `out/` served locally: both pages at 1440×900 and 390×844 empty → typed → cleared
  with identical box size; pause by mouse, Tab + Space/Enter; reduced motion and JS off = sketch only, no preview
  request; phone: no request at page top, none if typed before reaching the box; `?instagram=` prefill skips the
  video; both forms POST and show the error state locally). Lighthouse mobile on /concept before → after (two runs
  each): performance 73–74 → 74–75, LCP 6.6–7.1 s → 6.7 s (hero poster, local server without compression), CLS
  0 → 0, accessibility 100 → 100. No WebKit here (Needs from Ayan).
- 2026-12-15 · Forms: branded auto-reply to enquirers in `scripts/apps-script.gs` (concept, creator, contact with
  an email address; none for the handle boxes). Sent from business@d2astudio.in through Resend's API (key in Script
  Properties as `RESEND_API_KEY`, not in the repo); skipped and logged if the key is missing, errors logged. One per address per 6 hours, uses only first name and a valid handle. Tested
  every path in Node with stubbed Google services; HTML preview checked at 390/1440. README → Forms updated. No site
  code changed, so no lint or build needed.

- 2026-12-15 · Forms setup on Cloudflare Pages. Apps Script deployed; its URL is a Pages secret and in `.dev.vars`.
  Pages builds failed to publish `/api/submit`: Pages compiles `functions/` with its own Wrangler 3 (ignores the
  project's), whose bundler breaks `bson` 7 (`Cannot read properties of undefined (reading 'resetState')`).
  Fix: `npm run build` now runs `scripts/build-worker.mjs`, which bundles the function with the project's Wrangler 4
  (`wrangler@^4` dev dependency) into `out/_worker.js` + `_routes.json` (`/api/submit` only); `no_bundle = true` in
  `wrangler.toml`; on Pages (`CF_PAGES`) the cloned `functions/` is removed after bundling. Local dev is now
  `wrangler pages dev out --bundle`. Checked: Wrangler 3 preview deploy (`worker-test` branch) publishes; the function
  answers, pages 200, `/aboutus` 301, headers present. Found the MongoDB password committed in `.env.example`
  (3d58455, public): blanked; Ayan to rotate it.

- 2026-12-10 · How it works card, bigger with the details inside (Ayan). The sticky card is now square, like the
  videos, and the video fills it edge to edge (no inner box, so no edge can show however a browser renders its
  colour). Number, title, tag and progress sit inside it, in the frames' empty top and bottom; sizes in container
  units follow the card. Columns 1 : 1: the card is 540px at 1440×900 (the video was 419px), 460px at 1280×720,
  620px at 1920×1080, and never taller than the screen below the navbar. Phone cards: square, video edge to edge,
  number inside. Lint + build + 56 browser checks pass.
- 2026-12-10 · How it works card padding (Ayan: the video ran under the number and its edge showed). The sticky
  card is now a padded column: number + title, then the video as the largest square that fits (container units,
  rounded), then the progress line; nothing overlaps. Phone cards: number row, then a rounded square video, padded.
  The files' background is exactly #EEE7DC (checked with ffmpeg); a visible edge comes from the browser's video
  colour conversion on some machines, and now reads as an inset tile. Lint + build + 56 browser checks pass.
- 2026-12-10 · Sticky How it works (home). Sticky `ivory-deep` card from `lg` (number, title and tag swap with
  `SwapText`; six stacked `StepVideo`s crossfade; progress dot scrubbed across the list), steps scroll on the right
  and the one crossing the middle is active (ScrollTrigger per item, in `gsap.matchMedia` for `lg`). Below `lg`
  each step has its own square card whose video plays once at 60% in view. Videos load only within 400px of the
  screen; posters only under reduced motion, data saver and without JS (then nothing is dimmed and the dot sits at
  the active step via `--step-progress`). /creators unchanged (timeline version moved to `CreatorProcess`). Lint +
  build pass; 56 browser checks pass (Chromium, `out/` served locally: 1440×900 and 1280×720 at steps 1, 3, 6 and
  after a fast wheel scroll down and up; 390×844 at steps 1 and 4; no step video requested at page top; reduced
  motion; JS off; no console errors), plus looks at 834px and /creators. Lighthouse mobile on home, before → after
  (two runs each): performance 77–78 → 78, LCP 3.8 s → 3.8 s, CLS 0 → 0, accessibility 97 → 97 (the known
  `ScrubText` dim start). No WebKit here (Needs from Ayan).
- 2026-12-10 · Announcement bar (Ayan: every page but home, a bit taller). `components/layout/AnnouncementBar.tsx`
  above the navbar in `app/layout.tsx`: 44px ink strip, three lines from `announcements` (`content/site.ts`), wine-light
  sparkles, crawls left at 45px/s at every width (duration from the track's width), hover eases it to a stop, pauses
  off screen. Not on `/`; leaves out the line that links to the page you're on. Screen readers and keyboards get a
  plain list; a focused link shows over the bar. Reduced motion and no JS: still bar. Heroes and the 404 use the new
  `min-h-first-screen`, so bar + navbar + hero fill exactly the first screen. The follower range ("30k–300k") is one
  constant shared with `creatorAudience`. Lint + build pass; 81 browser checks pass (headless Brave, 390×844 and
  1440×900: layout at top and after scrolling on /pricing, /creators and home; every other page; seamless loop
  and speed; hover; links; mobile menu over the bar; Tab order; reduced motion; no JS). Lighthouse mobile on
  /pricing, before → after: performance 93–94 → 95, LCP 2.5–2.7 s → 2.4–2.5 s, CLS 0 → 0, accessibility 100 → 100.
- 2026-12-10 · Package cards no longer list "Not included" (Ayan: it reads as negative for the brand). Removed the
  block from `PackageCard` and the `notIncluded` field and its lists from `content/site.ts` (brand and creator
  packages). The /pricing comparison table still shows "—" for features a package doesn't have. Lint + build pass.
- 2026-12-10 · Home "The problem" video: Ayan's new `hero-bg-dukaan` (wide cut only; real product photos on the
  shelves). Its shop still sits against the right edge, so `public/video/dukaan.{webm,mp4,webp}` (720×868) is cropped
  around the shop, with the background's edge colour stretched 65px out on each side so it isn't cramped. One cut at
  every size (`videos.dukaan`); the old `dukaan-mobile.*` (old shelves) is removed. Lint + build pass; checked at
  390/1440 (plays, shop centred, sides blend).
- 2026-12-10 · Instagram handle checks (Ayan: options 1, 2 and 4). One set of rules in `lib/forms.ts`
  (`cleanHandle`, `handleProblem`, `isHandle`, `INSTAGRAM_PATTERN`) used by both hero boxes, /concept, the creator
  form and `functions/api/submit.ts`: letters, numbers, `.` and `_`; 30 max; no `.` at the start or end; no `..`.
  Each broken rule has its own message (`handleErrors` in `content/site.ts`; `LeadCopy.invalid` is gone). A pasted
  profile link (`instagram.com/x/?igsh=…`, `m.`, `instagr.am`, stories) becomes the handle as it's pasted; a post or
  reel link gets "Type just your handle". Fields now take 300 characters so a pasted link isn't cut short. Once the
  handle is valid, "Check it’s you: instagram.com/<handle> ↗" (`components/form/handle.tsx`) opens the profile in a
  new tab. The server cleans the handle the same way, refuses one that breaks the rules, and forwards the cleaned
  one to the Apps Script. Not built: the soft "is that your real handle?" warning (3) and checking the account
  exists (5; would need the Graph API). Lint + build pass; 111 browser checks pass at 320/390/1440 (home, /concept,
  /creators; quick leads sent with the cleaned handle; invalid handles never sent; no overflow).
- 2026-12-09 · /creators hero asks for the creator's Instagram handle (Ayan: same box as home), in place of the two
  buttons. `HeroLead` moved to `components/HeroLead.tsx` with `lane` ("brand" | "creator") and `creatorLead` copy;
  `PageHero` has a `lead` slot (home hero layout; the home heading sizes, so the button makes the first screen from
  360×640 up). On /creators the button saves a `quick` lead with `lane: creator`, fills the handle into the form at
  the bottom, scrolls there (Lenis) and focuses "Your name"; without JS it's a GET to `#creator-concept`. Every quick
  lead now carries `lane`; the Apps Script shows it as "From". ESLint ignores `.wrangler/`. Lint + build pass;
  checked 320–2560px; 66 hero checks pass against Wrangler + MongoDB.
- 2026-12-09 · Hero handle box on phones. Heading is 9.4vw below md, so "turned into a store." stays on one line
  (it took a third line below ~410px): the box and button now fit the first screen from 360×640 and 375×667 (iPhone
  SE) up; only 320×568 still needs a short scroll. The floating WhatsApp button fades away while the box is showing
  (on screen and not yet covered by the sections sliding over the hero; `<html data-hero-lead>`), where it covered
  the box's button, and returns once it's covered. Checked 320–768px; 40 hero checks + 11 WhatsApp checks pass.
- 2026-12-09 · Hero handle box says what it's for: the Instagram icon and "Your Instagram handle" (`heroLead.fieldLabel`)
  inside the box, at every width, visible while typing; it's the field's label. "See your brand as a store — free"
  is now a tagline (still screen-reader only at xl). `InstagramIcon` moved out of ContactTiles to share. 40 hero checks pass.
- 2026-12-09 · Hero handle box on the right from xl (Ayan: like the old buttons). Grid: paragraph + creator line
  left, box right, bottom-aligned. To keep it clear of the video's captions ("02 A real bag"): the creator line
  moves left at xl, the box's label is screen-reader only at xl (visible below xl), and the video crops from the
  top (`object-right-bottom`) on screens wider than 16:9. Checked caption frames at 1280×800, 1366×768,
  1536×864, 1600×760, 1868×990, 1920×1080: no overlap. 40 hero checks pass; lint + build pass.
- 2026-12-09 · Home hero handle box (Ayan's mockup): `HeroLead` replaces the two hero buttons. Pressing "Get my
  free concept" saves the handle as a `quick` entry (sendBeacon → `/api/submit`; once per handle per visit) and opens
  `/concept?instagram=…`, which fills the handle in. Live domain preview ("bombay.creamery" → bombaycreamery.in).
  Without JS: plain GET to /concept. New `quick` form in `lib/forms.ts` + the Apps Script ("Quick" tab); copy in
  `heroLead` (`content/site.ts`). The box sits under the paragraph at every width: beside it (xl), it collided with
  the video's captions. Hero heading is 9vw from lg (it broke onto 3 lines at ~1024–1240px). Tested on workerd +
  local MongoDB: 40 hero checks (360–1920px; button on the first screen at all 9 sizes incl. 1024×768, no
  sideways scroll) + the 49 form checks pass. Lint + build pass.
- 2026-12-09 · Forms → MongoDB. Checked all three forms first: the code worked; the live (Vercel) build has no
  endpoint, so every form shows the error. Added `functions/api/submit.ts` (Pages Function: checks fields against
  the new `lib/forms.ts`, saves to MongoDB, forwards to the Apps Script), `wrangler.toml` (`nodejs_compat`),
  `mongodb` ^7.10.0. Forms post to `/api/submit` by default (`NEXT_PUBLIC_FORM_ENDPOINT` still overrides).
  Tested on workerd (`wrangler pages dev`) with a local MongoDB and a mock Apps Script: 49 browser checks across
  /concept, /creators, /contact at 390/1440 pass; either store down → still sent, both down → error box.
  Not yet tried against real Atlas (`mongodb+srv`) or the real Apps Script. Lint + build pass.
- 2026-12-08 · Phone lag: hero fog is fade-only under 768px (no scale/smoke), no backdrop-blur on video buttons, marquee pauses off screen, phone video cuts re-encoded 1080×1920 → 720×1280.
- 2026-12-08 · /concept hero video (Ayan's loop: particles swirl into a glowing orb; wide + phone cuts, 16s).
  webm, mp4 (H.264, from Ayan's `d2a-concept-hero-video.zip`) and webp poster copied as-is to `public/video/`;
  `videos.concept` in `content/videos.ts`, passed to `PageHero`. Lint + build pass. Not yet checked in a
  browser at 390/1440 (headless screenshot came out blank).
- 2026-12-08 · Hero exit (`ScrollFog`, home + every `PageHero`): the hero sticks at the top for one screen while
  the next sections slide over it; over the first 50% it shrinks (0.94) and smoke +
  an ink veil rise until it's black. Sticky + one-screen spacer + negative margin, so it works without JS and
  unsticks (video pauses) once covered; `.hero-stack ~ *` in globals.css lifts the next sections. Off under
  reduced motion. Lint + build pass; checked / at 390/1440 at 0/30/50% of the hero.
- 2026-12-08 · Hero exit: fog now runs over 0–90% of the hero (Ayan). Lint + build pass.
- 2026-12-08 · Hero exit: the fog now runs over 0–70% of the hero's height, not 0–50% (Ayan). Lint + build pass.
- 2026-12-08 · Hero exit felt choppy: dropped the scroll-tied blur (it re-rendered the hero and its video every
  frame), so the hero exit only moves ready-made layers (transform/opacity, `will-change` on smoke + veil); the
  hero video pauses once it's black and resumes on the way back. Scripted wheel scroll through Lenis (headless
  Brave, 3 runs): 1440 was up to 50% of frames at 30fps, now 60fps with 1 slow frame a run; 390 and /work 60fps.
- 2026-12-08 · Hero video now starts WITH the text, not after it (Ayan: "text first, then video" felt off):
  `HERO_PRESET.video.layer` sits at position 0 of the hero timeline, and the `backdrop` reveal uses the text's
  ease (`power1.out`); pause button at "<1.2". Lint + build pass; re-checked / and /work at 390/1440 (video
  and heading words in motion together, no console errors), reduced-motion and no-JS.
- 2026-12-08 · Hero videos now join the hero timeline (home + every `PageHero` with a video): once the text has
  landed, the video fades up from ink and settles from a slight zoom (new `backdrop` reveal, 2.4s, 1.08 → 1;
  1.04 and shorter on mobile), and the pause button fades in partway through. `HERO_PRESET.video` holds the
  steps; `LoopVideo` takes `steps`; the hero `<section>` is now the `RevealSequence`. Reduced motion and no-JS
  show the poster straight away, as before. Lint + build pass; checked / and /work at 390/1440 (timing
  sampled, no console errors), a second page in the same session, reduced-motion and no-JS.
- 2026-12-08 · /creators hero video (Ayan's loop in `assets/d2a-animated video`: audience → own site → brand
  deals → ₹ income; wide + phone cuts). Ayan's webm, mp4 (H.264, faststart, ~0.9 Mbps, no audio) and webp
  poster copied as-is to `public/video/`; `videos.creators` in `content/videos.ts`, passed to `PageHero`.
  Lint + build pass. Not yet checked in a browser at 390/1440 (headless screenshot was blocked this session).
- 2026-12-08 · Page hero videos (Ayan's loops in `assets/d2a-animated video`): work, pricing, about, contact
  (wide + phone cuts) and a new `spark-mobile` (captions above the icon) → `public/video/` (Ayan's webm +
  first-frame webp; H.264 mp4 made here, CRF 28, faststart, ~1 Mbps like the others). `PageHero` takes an
  optional `video` (same `LoopVideo` setup as the home hero, gradient from the bottom; on portrait tablets the
  tall cut is lifted 14% so its art clears the heading). /concept, /terms, /creators and case studies have
  none. Lint + build pass; checked playing at 390/768/1440, no overflow, no console errors.
- 2026-12-08 · Full-screen page heroes (Ayan's request; Phase 6 launch still next): `PageHero` now uses the home
  hero's layout: fills the screen under the nav (`100svh` − nav), eyebrow at the top, heading at the bottom at
  the home size, intro + buttons in one row below. Applies to /work, case studies, /pricing, /concept,
  /contact, /about, /terms. No background video on inner pages (no footage for them). Lint + build pass;
  checked at 390 and 1440 (no overflow). Note: on /concept and /contact the form now starts below the fold.
- 2026-12-08 · Launch check on the live site (no code changes). It's on Vercel. Bare domain → `www` (308),
  `www` has no valid certificate, so browsers can't open it. With the certificate check off, all 8 pages,
  sitemap, robots, OG image and the 404 work; canonicals point to the bare domain. Problems: no form endpoint
  in the build, `/aboutus` and `/projects/*` 404 (no `_redirects` on Vercel), no `_headers`. Mail DNS intact.
  Listed under Needs from Ayan → Launch fixes.


<!-- newest first; 2–3 lines each: date, phase, what changed, anything left -->

- 2026-12-08 · Home hero creator line (Ayan's request; Phase 6 launch still next): "Creator? See creator
  packages →" under the hero buttons, linking to /creators. Lint + build pass; hero checked at 390/768/1440 with the
  video and under reduced motion, home at 390/1440 (no overflow, AA contrast, nothing hidden, no console errors).

- 2026-12-08 · Phase 7: new `/creators` (hero, who it's for, what you get, why your own site, 2 packages + creator
  care plan + credit line, steps with per-package payments, Unplan card, creator FAQ, free concept form with a live
  phone preview), `creator` form in the Apps Script, terms clause, footer/sitemap/pricing links. Lint + build pass.
  Checked /creators, /pricing, /terms, /, /concept, /work, /work/unplan, /contact at 390/1440 in normal and reduced
  motion (no overflow, one h1, no heading skips, AA contrast, nothing left hidden, no console errors); 44 scripted
  form checks (validation incl. "pick at least one", preview, anchors, error state with no endpoint, success +
  honeypot + no-JS post against a mock endpoint); Apps Script tested with stubbed Google services. Left: redeploy
  the Apps Script, review the creator copy (Needs from Ayan).

- 2026-12-07 · Phase 6 (QA): committed the pending rate-card pricing update first. Scripted checks on `out/`
  (served with clean URLs + brotli): 11 pages × 390/768/1440 × normal/reduced/no-JS (overflow, one h1, heading
  order, alt/names, contrast, nothing left faded/offset, console, 404s), keyboard on every page (focus ring, skip
  link, menu trap + Escape, accordion), loader once per session, reduced motion = no loader/cursor/Lenis, client
  nav (lands at top, reveals settle as on a fresh load), CLS 0, 4× CPU throttle with no long tasks. Fixed: hero
  paragraph re-wrapping at 768 (+ `RevealSequence` reverts its split), `aria-label` on split `<p>`s, Extras
  `<dl>` nesting, /terms contrast (numbers, links), og:image missing on inner pages, duplicate robots on 404.
  Added per-page metadata, `_headers`, `.node-version`, README deploy steps. Lighthouse mobile (perf / a11y / BP /
  SEO): home 86–87/96/100/100, /pricing 90/100/100/100, /about 93/100, /work 94/100, case studies 95/100,
  /concept /contact /terms 95/100 (all SEO 100). Lint + build pass. Left: deploy, real-device check and the hero
  video captions on phones (Needs from Ayan).

- 2026-12-07 · Background videos (between phases; Phase 6 still next): Ayan's loops from
  `assets/d2a-animated video` → `public/video/` (webm + H.264 mp4 + first-frame webp poster, wide + phone
  cuts). New `LoopVideo` in the motion kit (`content/videos.ts` holds the paths): poster is a `<picture>`;
  video loads ~400px before the screen, plays only on screen, pause button; poster only under reduced
  motion, data saver or no JS. Spark = home hero (portrait → phone cut), dukaan = panel next to "The
  problem" heading (phone cut at every size), receipt = FinalCta (strip above the text below lg, full band
  from lg, so on every page with FinalCta). Lint + build pass; checked at 390/768/1440, reduced motion,
  no JS and with the loader. Still to check in Phase 6: real iPhone Safari (mp4 fallback) and Lighthouse
  mobile with the videos.

- 2026-12-07 · Pricing update (between phases; Phase 6 still next): all prices, inclusions, timelines, care
  plan (now 2 updates/month, 30 min), payment wording ("before go-live"), process (6 steps), FAQ and /terms
  moved to the 2026 rate card. /pricing: Signature column, grouped comparison table that fits 390px, new
  Extras section (`components/pricing/Extras.tsx`), sample quote = Launch + 25 products = ₹20,498 paid
  ₹6,149 / ₹8,200 / ₹6,149 (rounding now puts the difference on the design payment). Lint + build pass;
  /pricing and home checked at 390/1440. Not committed (Phase 5 work is still uncommitted too).

- 2026-12-07 · Phase 5: `/about` rebuilt as a Server Component from real content (name, founder, how we work,
  clients; hidden story/photo/video slots), new `/terms` (`content/terms.ts`, 10 clauses + anchors), sitemap +
  robots, legacy CSS and unused `public/` files removed, README. Combined with the logo-kit work from the other
  session: lint (0) + build pass; /about, /terms, /, /pricing, /contact, /work checked at 390/1440 in normal,
  reduced-motion and no-JS modes (no overflow, one h1, nothing hidden, no console errors), terms anchors,
  client-side nav, and the video slot with a temporary video.

- 2026-12-07 · Phase 5 (logo only): site uses the logo kit from `assets/`: `Logo.tsx` → kit wordmark
  (`public/brand/*.webp`), favicon/icon.svg/icon.png/apple-icon from the kit, OG image redrawn with the kit
  wordmark. Lint + build pass; navbar, menu, footer, loader checked at 390/1440 (no overflow, no console
  errors). Rest of Phase 5 (about, terms, sitemap, CSS cleanup) is in the working tree, unchecked.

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
