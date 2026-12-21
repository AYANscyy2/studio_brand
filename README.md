# d2a Studio — website

Marketing site for d2a Studio ("dream to action"), a small web studio that turns
Instagram-first brands into proper online stores. Live at
[d2astudio.in](https://d2astudio.in).

Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS v4,
exported as a static site.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build    # static site in out/
```

Use npm only (`package-lock.json`).

## Where things live

- **`content/site.ts`**: all contact details, links, packages and prices,
  clients and FAQ. Edit content here; components read from it. Values marked
  `TODO(ayan)` are still to come, and the UI hides them while they're empty.
  The /about page's story, photo and video live here too (`about`).
- **`content/terms.ts`**: the /terms page text. Prices, percentages and
  contact details in it come from `content/site.ts`.
- **`app/globals.css`**: brand tokens (Ink `#0E0E0E`, Ivory `#F7F3EC`,
  Wine `#A84D74`) and fonts.
- **`components/motion/`**: the motion kit (text reveals, fades, staggers,
  marquee, hero video). New sections use these so the site moves consistently.
  Timings are in `components/motion/presets.ts`.
- **`components/offer/`**: the first-visit offer popup, its pill and the
  package prices that drop by 10% once it's claimed (the deal itself: `offer`
  in `content/site.ts`; browser state: `lib/offer.ts`). See "Forms".
- **`components/Logo.tsx`**: the d2a Studio wordmark (artwork from
  `assets/d2a-logo-kit/`, trimmed copies in `public/brand/`).
- **`PROGRESS.md`**: the rebuild plan and what's done.
- **`functions/api/submit.ts`**: where the forms post (Cloudflare Pages
  Function: MongoDB + the Apps Script; `npm run build` bundles it into
  `out/_worker.js`, see "Forms"). **`scripts/apps-script.gs`**: the
  Sheet and email side. See "Forms".
- **Favicon, app icons and the social preview image** are plain files in
  `app/` (`favicon.ico`, `icon.svg`, `icon.png`, `apple-icon.png`,
  `opengraph-image.png`). Rebuild them from the logo kit with
  `node scripts/brand-images.mjs` (needs the internet for the fonts).
- **`app/sitemap.ts`, `app/robots.ts`**: built from the nav links and the
  clients in `content/site.ts`, so new pages there are listed automatically.

## Forms

The free concept forms (`/concept` for brands, `/creators` for creators),
the contact form (`/contact`), the home hero's handle box and the
first-visit offer popup post to
`/api/submit`, a Cloudflare Pages
Function (`functions/api/submit.ts`). It checks the entry, then at the same
time:

- saves it to **MongoDB** (database `d2a`, collection `enquiries`, one
  document per entry with a `form` field: `concept`, `creator`, `contact`,
  `quick` or `offer`), and
- passes it on to the **Google Apps Script** web app, which adds a row to a
  Google Sheet (a "Concept", "Creators", "Contact", "Quick" and "Offer" tab)
  and emails the details to business@d2astudio.in.

**The handle boxes** at the top of the home page and /creators
(`components/HeroLead.tsx`) ask only for an Instagram handle. Pressing the
button saves it as a `quick` entry (once per handle per visit, with `lane`
`brand` or `creator`) and then:

- home: opens `/concept?instagram=…` with the handle filled in, for the rest;
- /creators: fills the handle into the form at the bottom of the page and
  scrolls down to it.

So someone who finishes the full form arrives twice: a `quick` entry, then a
`concept` or `creator` one. A `quick` entry alone means they stopped after
the handle: DM them on Instagram.

**The first-visit offer** (`components/offer/`, the deal and its words in
`offer` in `content/site.ts`): 10% off a brand's first build, with no code.

- **When it opens.** Once, by itself, 2 seconds after a packages section
  (`data-offer-zone`: /pricing, the home page's packages, /creators' packages)
  sits in the middle of the screen. Scrolled past quickly: nothing. Never
  over the loader or the mobile menu, and never on other pages. Closed
  without claiming, a wine "10% off your first build" pill reopens it on any
  page (it steps aside while a form is on screen) until they claim or 30
  days pass (`localStorage` `d2a-offer-seen`).
- **The form.** One step: Instagram handle and email. It's sent as an
  `offer` entry; the script adds an "Offer" row (Instagram, Email, Expires,
  Page, Shown by, Repeat) and emails business@. Nothing is emailed to the
  visitor. Repeat is "yes" when the handle or email is already in the tab:
  the row is still saved, so check it by hand when you write the quote.
- **The prices.** Once claimed (kept in the browser for 30 days,
  `localStorage` `d2a-offer`, details in `lib/offer.ts`), every package price
  on the site (home, /pricing and its comparison table, /creators) shows the
  10%-off amount as the main price, with "10% off applied · till … · no GST
  added" under it. Nothing is crossed out. Both amounts are in the HTML
  (`OfferSwap`); a small script in `<head>` sets `html[data-offer]` before
  the first paint and the CSS in `app/globals.css` shows one or the other,
  so nothing flashes or moves. After 30 days the full prices come back.
- **Later forms.** The `concept`, `creator` and `contact` forms send the day
  it was claimed along ("Offer claimed", the last column of those tabs) and
  say "Your 10% off is noted with your request."

The visitor sees "sent" if either one kept the entry. An `offer` entry
counts as sent only if the Apps Script kept it (the Sheet is where you look
it up), so the prices drop only once the row is there. If both fail, the
form shows an error with the WhatsApp and email links. Failures are logged in
Cloudflare (**Workers & Pages → the project → Functions → Real-time logs**),
without the visitor's details.

The function only runs on Cloudflare Pages (or locally with Wrangler, below).
On a host without it, set `NEXT_PUBLIC_FORM_ENDPOINT` to the Apps Script URL
at build time and the forms post straight to the script (Sheet and email
only, no MongoDB).

### MongoDB (Atlas), once

1. In MongoDB Atlas, create a cluster (the free M0 is plenty).
2. **Database Access → Add new database user**: a password user just for the
   site (e.g. `d2a-site`). Give it only what it needs: a custom role with the
   `insert` action on `d2a.enquiries`, or at most **Read and write to any
   database**. Don't use an admin user.
3. **Network Access → Add IP address → Allow access from anywhere**
   (`0.0.0.0/0`). Cloudflare's servers have no fixed addresses, so this is
   needed; the password user from step 2 is what keeps it safe.
4. **Connect → Drivers** → copy the connection string
   (`mongodb+srv://d2a-site:<password>@…`) with the password filled in.
   This is `MONGODB_URI`.

### Apps Script, once

1. Create a Google Sheet (e.g. "d2a enquiries") with the Google account that
   should send the emails.
2. In the Sheet: **Extensions → Apps Script**. Replace the code with
   `scripts/apps-script.gs` and save.
3. **Deploy → New deployment →** type **Web app**. Execute as: **Me**. Who has
   access: **Anyone**. Deploy, then allow the permissions it asks for (Sheets
   and sending email).
4. Copy the **Web app URL** (ends in `/exec`). Open it in a browser: it should
   say "d2a Studio form endpoint is live." This is `APPS_SCRIPT_URL`.

**Auto-reply to the sender.** The script also emails the person who sent a
`concept`, `creator` or `contact` form (if they gave an email address) a short
branded "we've got it" note, from business@d2astudio.in, sent through
[Resend](https://resend.com). To turn it on:

1. In Resend, **Domains → Add domain** → `d2astudio.in`, and add the DNS
   records it shows in Cloudflare. They go on `resend._domainkey` and the
   `send` subdomain, beside the existing mail records (Cloudflare MX, SPF,
   `cf2024-1` DKIM, Brevo DKIM, DMARC), which stay as they are. Wait until the
   domain shows **Verified**.
2. **API Keys → Create API key** with **Sending access**, limited to
   `d2astudio.in`.
3. In Apps Script, **Project Settings → Script Properties → Add script
   property**: name `RESEND_API_KEY`, value the key. Never put the key in
   `scripts/apps-script.gs`: this repo is public.
4. Redeploy as a new version (below) and allow the new "connect to an
   external service" permission.

Without the key it skips the reply and logs why (**Apps Script →
Executions**). A Resend error is logged there too; the form entry and your
own alert email are saved and sent either way. It sends at most one reply
per address every 6 hours and never repeats their message. The wording is in
`FORMS` (`autoReply`) and the layout in `autoReplyHtml()`; the WhatsApp and
Instagram links at the top of the script must match `content/site.ts`.

**The offer.** An `offer` entry gets no email to the visitor, only your
alert. `OFFER_VALID_DAYS` at the top of the script must match
`offer.validDays` in `content/site.ts`.

Changing the script later: edit it, then **Deploy → Manage deployments →**
edit the existing deployment → **Version: New version**. That keeps the same
URL. ("New deployment" would give a new URL.)

### Secrets

In Cloudflare Pages → the project → **Settings → Variables and Secrets**
(Production), add as type **Secret**:

- `MONGODB_URI`: the Atlas connection string
- `APPS_SCRIPT_URL`: the Apps Script `/exec` URL
- optional `MONGODB_DB`: the database name, if not `d2a`

Then redeploy (**Deployments → Retry deployment**). The runtime flags the
MongoDB driver needs (`nodejs_compat`) are in `wrangler.toml`.

### Trying it locally

`npm run dev` has no function, so the forms show their error there. To run
the real thing:

1. Copy `.dev.vars.example` to `.dev.vars` (git-ignored) and fill in the
   secrets. It already points at a test database (`MONGODB_DB=d2a_test`) so
   test entries stay apart.
2. `npm run build`, then `npx wrangler pages dev out --bundle`, and open the
   URL it prints. (`--bundle` because `wrangler.toml` sets `no_bundle`: see
   below.)

**Why the function is bundled in `npm run build`:** Cloudflare Pages compiles
a `functions/` folder with its own Wrangler 3, which breaks the MongoDB
driver (`bson`: "Cannot read properties of undefined (reading
'resetState')"). So `scripts/build-worker.mjs` bundles
`functions/api/submit.ts` with this project's Wrangler 4 into
`out/_worker.js` (plus `out/_routes.json`, so it only runs on `/api/*`), and
`no_bundle = true` makes Pages upload it as it is. On the Pages build machine
the script then removes the cloned `functions/` folder so Pages doesn't
compile it again. Edit the function in `functions/api/submit.ts` as before.

### Adding or renaming a field

Change it in all three places: the form component
(`components/concept/ConceptForm.tsx`, `components/creators/CreatorForm.tsx`
or `components/contact/ContactForm.tsx`), `FORMS` in `lib/forms.ts` (which the
function checks against), and `FORMS` at the top of the Apps Script.

## Deploy

The build is a static export (`output: "export"`), hosted on Cloudflare Pages.
`public/_redirects` (old URLs → new) and `public/_headers` (caching, security
headers) are copied into `out/` and only take effect on Cloudflare.

First time:

1. Push `main` to GitHub (`git push`).
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to
   Git** → pick `studio_brand`.
3. Framework preset: **None**. Build command: `npm run build`. Build output
   directory: `out`. Node comes from `.node-version` (22).
4. **Variables and Secrets (Production)**: add the form secrets
   `MONGODB_URI` and `APPS_SCRIPT_URL` (see "Forms → Secrets"). Leave
   `NEXT_PUBLIC_FORM_ENDPOINT` unset: the forms post to the function.
5. Save and deploy. Open the `*.pages.dev` URL and check it.
6. **Custom domains → Set up a custom domain** → `d2astudio.in`, then
   `www.d2astudio.in`. If the domain's DNS is already on Cloudflare this is
   one click; otherwise follow the records it shows at your registrar. Add a
   redirect from `www` to the bare domain (Rules → Redirect Rules) so there's
   one address.
7. On the live site: send a test from /concept, /creators and /contact (each
   should appear in MongoDB's `enquiries` collection and as a row in the
   Sheet, with an email at business@d2astudio.in), open
   `/aboutus` and `/projects/x` (should redirect), and check the link preview
   by pasting the URL into WhatsApp.

After that, every push to `main` redeploys. Changing a variable or secret
needs a new deploy (**Deployments → Retry deployment**).
