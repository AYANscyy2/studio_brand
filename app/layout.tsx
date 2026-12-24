import type { Metadata } from "next";
import { Epilogue, Fraunces, Manrope } from "next/font/google";
import "./globals.css";

import { KineticCursor } from "@/components/KineticCursor";
import { SmoothScroll } from "@/components/SmoothScroll";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { navLookHeadScript } from "@/components/layout/nav-look";
import { flightDarkHeadScript } from "@/components/home/work-flight/dark";
import { pricingFirstFrameScript } from "@/components/pricing/first-frame";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { Loader } from "@/components/motion/Loader";
import { introHeadScript, loaderHeadScript } from "@/components/motion/loader-events";
import { offerHeadScript } from "@/lib/offer";
import { Offer } from "@/components/offer/Offer";
import { ThroughTag } from "@/components/home/through-tag/ThroughTag";
import { studio } from "@/content/site";
import { openGraphBase, twitterBase } from "@/lib/metadata";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["300", "400"],
  style: "italic",
});

// Upright Fraunces is used for the 404 illustration.
const frauncesUpright = Fraunces({
  variable: "--font-fraunces-upright",
  subsets: ["latin"],
  weight: "400",
  style: "normal",
  preload: false,
});

const epilogue = Epilogue({
  variable: "--font-epilogue",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: studio.name,
    template: `%s · ${studio.name}`,
  },
  description: studio.description,
  authors: [studio.founder, ...studio.cofounders].map((name) => ({ name })),
  creator: studio.name,
  metadataBase: new URL(studio.url),
  // Defaults (the 404 uses them). Pages set their own: pageMetadata() in
  // lib/metadata.ts, which also adds the canonical URL and og:url.
  openGraph: {
    ...openGraphBase,
    title: studio.name,
    description: studio.description,
    // Image: app/opengraph-image.png (made by scripts/brand-images.mjs).
  },
  twitter: {
    // X falls back to the og:image above.
    ...twitterBase,
    title: studio.name,
    description: studio.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      // The head scripts may add data-loader, data-intro, data-nav-look(-instant), data-offer and data-flight-dark before React hydrates.
      suppressHydrationWarning
      className={`${fraunces.variable} ${frauncesUpright.variable} ${epilogue.variable} ${manrope.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: loaderHeadScript }} />
        {/* The hero waits hidden until its animation is ready (no blink on refresh). */}
        <script dangerouslySetInnerHTML={{ __html: introHeadScript }} />
        {/* The navbar's look from the first frame (a refresh halfway down: the ivory bar). */}
        <script dangerouslySetInnerHTML={{ __html: navLookHeadScript }} />
        {/* A saved first-visit offer: the 10%-off prices from the first frame. */}
        <script dangerouslySetInnerHTML={{ __html: offerHeadScript }} />
        {/* A refresh in the middle of the home work flight: plain ink from the first frame. */}
        <script dangerouslySetInnerHTML={{ __html: flightDarkHeadScript }} />
        {/* A refresh on /pricing: the cloth rolls cut to length from the first frame. */}
        <script dangerouslySetInnerHTML={{ __html: pricingFirstFrameScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-ivory text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-70 focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-ivory"
        >
          Skip to content
        </a>
        {/* First page of the session only; above everything but the cursor. */}
        <Loader />
        <KineticCursor />
        <SmoothScroll>
          <AnnouncementBar />
          <Navbar />
          <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
            {children}
          </main>
          <Footer />
          <WhatsAppButton />
          {/* The first-visit offer: its popup and pill, on every page. */}
          <Offer />
          {/* "Compare packages" on home flies through a price tag into /pricing. */}
          <ThroughTag />
        </SmoothScroll>
      </body>
    </html>
  );
}
