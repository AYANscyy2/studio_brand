import type { Metadata } from "next";
import { Epilogue, Manrope } from "next/font/google";
import "./globals.css";

const epilogue = Epilogue({
  variable: "--font-epilogue",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

import { KineticCursor } from "@/components/KineticCursor";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Footer } from "@/components/landing/Footer";
import { Navbar } from "@/components/landing/Navbar";
import { Loader } from "@/components/landing/Loader";

export const metadata: Metadata = {
  title: {
    default: "d2aStudio.dev | High-End Digital Products",
    template: "%s | d2aStudio.dev",
  },
  description: "A premium design system built for high-impact storytelling and meticulous engineering. We define the next generation of full-stack digital products.",
  keywords: ["Design Studio", "Digital Products", "UX/UI", "Frontend Engineering", "GSAP", "Next.js"],
  authors: [{ name: "d2aStudio.dev" }],
  creator: "d2aStudio.dev",
  metadataBase: new URL("https://d2astudio.dev"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://d2astudio.dev",
    siteName: "d2aStudio.dev",
    title: "d2aStudio.dev | High-End Digital Products",
    description: "A premium design system built for high-impact storytelling and meticulous engineering.",
    images: [
      {
        url: "https://ik.imagekit.io/bkt3emitco/image(1).png",
        width: 1200,
        height: 630,
        alt: "d2aStudio.dev",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "d2aStudio.dev | High-End Digital Products",
    description: "A premium design system built for high-impact storytelling and meticulous engineering.",
    images: ["https://ik.imagekit.io/bkt3emitco/image(1).png"],
    creator: "@d2astudio",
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
      lang="en"
      className={`${epilogue.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-on-background">
        <Loader />
        <KineticCursor />
        <SmoothScroll>
          <Navbar />
          <main className="">{children}</main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
