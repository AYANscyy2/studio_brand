import type { Metadata } from "next";
import { Epilogue, Fraunces, Manrope } from "next/font/google";
import "./globals.css";

import { KineticCursor } from "@/components/KineticCursor";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Footer } from "@/components/landing/Footer";
import { Navbar } from "@/components/landing/Navbar";
import { Loader } from "@/components/motion";
import { loaderHeadScript } from "@/components/motion/loader-events";
import { studio } from "@/content/site";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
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
  authors: [{ name: studio.founder }],
  creator: studio.name,
  metadataBase: new URL(studio.url),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: studio.url,
    siteName: studio.name,
    title: studio.name,
    description: studio.description,
    // OG image comes in Phase 5.
  },
  twitter: {
    card: "summary",
    title: studio.name,
    description: studio.description,
  },
  robots: {
    index: true,
    follow: true,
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
      // The head script may add data-loader before React hydrates.
      suppressHydrationWarning
      className={`${fraunces.variable} ${epilogue.variable} ${manrope.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: loaderHeadScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-ivory text-ink">
        <Loader />
        <KineticCursor />
        <SmoothScroll>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
