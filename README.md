# d2a Studio — website

Marketing site for d2a Studio ("dream to action"), a solo web studio that turns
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
  marquee, loader). New sections use these so the site moves consistently.
  Timings are in `components/motion/presets.ts`.
- **`components/Logo.tsx`**: the d2a Studio wordmark (artwork from
  `assets/d2a-logo-kit/`, trimmed copies in `public/brand/`).
- **`PROGRESS.md`**: the rebuild plan and what's done.
- **`scripts/apps-script.gs`**: the form endpoint (see "Forms").
- **Favicon, app icons and the social preview image** are plain files in
  `app/` (`favicon.ico`, `icon.svg`, `icon.png`, `apple-icon.png`,
  `opengraph-image.png`). Rebuild them from the logo kit with
  `node scripts/brand-images.mjs` (needs the internet for the fonts).
- **`app/sitemap.ts`, `app/robots.ts`**: built from the nav links and the
  clients in `content/site.ts`, so new pages there are listed automatically.

## Forms

The free concept forms (`/concept` for brands, `/creators` for creators) and
the contact form (`/contact`) post to a Google Apps Script web app. It adds a
row to a Google Sheet (a "Concept", "Creators" and "Contact" tab) and emails the details to business@d2astudio.in. Until the
endpoint is set, the forms show an error with the WhatsApp and email links.

Set it up once:

1. Create a Google Sheet (e.g. "d2a enquiries") with the Google account that
   should send the emails.
2. In the Sheet: **Extensions → Apps Script**. Replace the code with
   `scripts/apps-script.gs` and save.
3. **Deploy → New deployment →** type **Web app**. Execute as: **Me**. Who has
   access: **Anyone**. Deploy, then allow the permissions it asks for (Sheets
   and sending email).
4. Copy the **Web app URL** (ends in `/exec`). Open it in a browser: it should
   say "d2a Studio form endpoint is live."
5. Put the URL in `NEXT_PUBLIC_FORM_ENDPOINT`: in `.env.local` for local work,
   and in Cloudflare Pages → Settings → Environment variables for the live
   site. It's baked in at build time, so rebuild / redeploy after changing it.
6. Send a test from `/concept` and check the Sheet and the inbox.

Changing the script later: edit it, then **Deploy → Manage deployments →**
edit the existing deployment → **Version: New version**. That keeps the same
URL. ("New deployment" would give a new URL.)

If you add or rename a form field, change it in both the form component
(`components/concept/ConceptForm.tsx`, `components/creators/CreatorForm.tsx`
or `components/contact/ContactForm.tsx`)
and `FORMS` at the top of the script.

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
4. **Environment variables (Production)**: `NEXT_PUBLIC_FORM_ENDPOINT` = the
   Apps Script web-app URL (see "Forms"). It's baked in at build time.
5. Save and deploy. Open the `*.pages.dev` URL and check it.
6. **Custom domains → Set up a custom domain** → `d2astudio.in`, then
   `www.d2astudio.in`. If the domain's DNS is already on Cloudflare this is
   one click; otherwise follow the records it shows at your registrar. Add a
   redirect from `www` to the bare domain (Rules → Redirect Rules) so there's
   one address.
7. On the live site: send a test from /concept, /creators and /contact (a row should
   appear in the Sheet and an email at business@d2astudio.in), open
   `/aboutus` and `/projects/x` (should redirect), and check the link preview
   by pasting the URL into WhatsApp.

After that, every push to `main` redeploys. Changing the environment variable
needs a new deploy (**Deployments → Retry deployment**).
