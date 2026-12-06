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
- **`app/globals.css`**: brand tokens (Ink `#0E0E0E`, Ivory `#F7F3EC`,
  Wine `#A84D74`) and fonts.
- **`components/motion/`**: the motion kit (text reveals, fades, staggers,
  marquee, loader). New sections use these so the site moves consistently.
  Timings are in `components/motion/presets.ts`.
- **`components/Logo.tsx`**: the d2a Studio wordmark.
- **`PROGRESS.md`**: the rebuild plan and what's done.

## Deploy

The build is a static export (`output: "export"`), so it can be hosted on
Cloudflare Pages:

- Build command: `npm run build`
- Output directory: `out`
- Environment variable: `NEXT_PUBLIC_FORM_ENDPOINT` (the Google Apps Script
  web-app URL, set up in Phase 4)
