/**
 * Single source of truth for the site's content.
 * Components import from here: no emails, numbers or prices anywhere else.
 * Values come from the "Facts" section of PROGRESS.md.
 * Anything marked TODO(ayan) is waiting on Ayan; UI hides empty values.
 */

import { formatINR } from "@/lib/format";

export const studio = {
  name: "d2a Studio",
  meaning: "dream to action",
  founder: "Mohammed Ayan",
  domain: "d2astudio.in",
  url: "https://d2astudio.in",
  audience:
    "Instagram-first brands across India selling fashion, jewellery, skincare, food and bakery, and cafés.",
  description:
    "We turn Instagram-first brands into proper online stores: product pages, a bag, Razorpay checkout and WhatsApp ordering.",
} as const;

const whatsappNumber = "917749977352";
// TODO(ayan): confirm the wording of the prefilled WhatsApp message.
const whatsappMessage = "Hi d2a Studio, I'd like to know more about a website for my brand.";

export const contact = {
  email: "business@d2astudio.in",
  whatsapp: {
    number: whatsappNumber,
    display: "+91 77499 77352",
    url: `https://wa.me/${whatsappNumber}`,
    message: whatsappMessage,
    urlWithMessage: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`,
  },
} as const;

export const socials = {
  instagram: {
    handle: "@d2astudio.in",
    url: "https://instagram.com/d2astudio.in",
  },
} as const;

export type NavLink = { label: string; href: string };

export const nav: { links: NavLink[]; cta: NavLink; legal: NavLink[] } = {
  links: [
    { label: "Work", href: "/work" },
    { label: "Pricing", href: "/pricing" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  cta: { label: "Get a free concept", href: "/concept" },
  legal: [{ label: "Terms", href: "/terms" }],
};

/** Prices are in rupees; format them with formatINR() from lib/format.ts. */
export type Package = {
  id: "launch" | "store" | "signature";
  name: string;
  price: number;
  /** true → shown as "from ₹54,999" */
  priceFrom: boolean;
  includes: string[];
  notIncluded: string[];
};

export const packages: Package[] = [
  {
    id: "launch",
    name: "Launch",
    price: 17999,
    priceFrom: false,
    includes: [
      "Up to 25 products",
      "Size and colour variants (no stock tracking)",
      "Bag",
      "Razorpay Checkout on your own Razorpay account",
      "Order alerts by email and WhatsApp, plus a Google Sheet",
      "WhatsApp ordering",
      "Domain",
      "Mobile-first design",
    ],
    notIncluded: [
      "Customer accounts",
      "Stock tracking",
      "Cash on delivery",
      "Courier integration",
      "Order panel",
    ],
  },
  {
    id: "store",
    name: "Store",
    price: 34999,
    priceFrom: false,
    includes: [
      "Everything in Launch",
      "Customer accounts",
      "Stock tracking",
      "Cash on delivery",
      "Courier integration",
      "Order panel",
    ],
    notIncluded: [],
  },
  {
    id: "signature",
    name: "Signature",
    price: 54999,
    priceFrom: true,
    // TODO(ayan): confirm exact inclusions for Signature.
    includes: ["Custom design and build for larger catalogues and brand-led stores"],
    notIncluded: [],
  },
];

/** Bundled in every package. */
export const bundled = ["Domain", "Basic SEO", "Analytics"];

export const carePlan = {
  monthly: 999,
  yearly: 9999,
} as const;

export const paymentTerms = [
  { percent: 30, when: "to start" },
  { percent: 40, when: "on design approval" },
  { percent: 30, when: "at launch" },
] as const;

export type Client = {
  slug: string;
  name: string;
  url: string;
  /** One line: what the brand is and what the site does. */
  summary: string;
  lead: boolean;
  // TODO(ayan): what was built, results, 3–5 screenshots, permission to show.
  built: string[];
  results: string[];
  screenshots: string[];
};

export const clients: Client[] = [
  {
    slug: "bombay-creamery",
    name: "Bombay Creamery",
    url: "https://bombaycreamery.co",
    summary: "Premium ice-cream brand. A site for partner and distributor enquiries.",
    lead: true,
    built: [],
    results: [],
    screenshots: [],
  },
  {
    slug: "unplan",
    name: "Unplan",
    url: "https://gounplan.com",
    summary: "Creator-led group travel platform with trip search, a host dashboard and chat.",
    lead: false,
    built: [],
    results: [],
    screenshots: [],
  },
  {
    slug: "zharnyx",
    name: "Zharnyx",
    url: "https://zharnyx.com",
    summary: "Cybersecurity academy. A large multi-page site with student login.",
    lead: false,
    built: [],
    results: [],
    screenshots: [],
  },
];

export type FaqItem = { question: string; answer: string };

// TODO(ayan): review. Every answer below only restates the Facts in
// PROGRESS.md; add or reword questions as you like.
export const faq: FaqItem[] = [
  {
    question: "How does payment work?",
    answer:
      "You pay 30% to start, 40% when you approve the design, and 30% at launch.",
  },
  {
    question: "What do I get with the Launch package?",
    answer:
      "Up to 25 products with size and colour variants, a bag, Razorpay Checkout on your own account, order alerts by email and WhatsApp plus a Google Sheet, WhatsApp ordering and your domain. It's built for mobile first.",
  },
  {
    question: "Is the domain included?",
    answer: "Yes. Domain, basic SEO and analytics are included in every package.",
  },
  {
    question: "What happens after launch?",
    answer: `You can add the care plan for ${formatINR(carePlan.monthly)} a month or ${formatINR(carePlan.yearly)} a year.`,
  },
  {
    question: "What is the free concept?",
    answer:
      "For brands that are a good fit, we design a concept homepage for free, so you can see your store before you decide.",
  },
];
