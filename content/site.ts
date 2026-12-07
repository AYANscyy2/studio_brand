/**
 * Single source of truth for the site's content.
 * Components import from here: no emails, numbers or prices anywhere else.
 * Values come from the "Facts" section of PROGRESS.md.
 * Anything marked TODO(ayan) is waiting on Ayan; UI hides empty values.
 */

import { capitalize, formatINR, formatList } from "@/lib/format";
import type { CaseStudy } from "@/types/project";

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

/** The kinds of brands we build for (home page marquee). */
export const niches = ["Fashion", "Jewellery", "Skincare", "Food & bakery", "Cafés"];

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
  /** One line: who it suits. */
  summary: string;
  /** Usual build time, counted from when the client's content arrives. */
  timeline: string;
  includes: string[];
  notIncluded: string[];
};

// TODO(ayan): review the one-line summaries (written from the inclusions).
export const packages: Package[] = [
  {
    id: "launch",
    name: "Launch",
    price: 17999,
    priceFrom: false,
    summary: "For brands ready to move from DMs to a simple store with up to 25 products.",
    timeline: "1–2 weeks",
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
    summary: "For brands that need customer accounts, stock tracking, cash on delivery and courier integration.",
    timeline: "2–4 weeks",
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
    summary: "For larger catalogues and brand-led stores.",
    timeline: "3–5 weeks",
    // TODO(ayan): confirm exact inclusions for Signature.
    includes: ["Custom design and build"],
    notIncluded: [],
  },
];

/** Bundled in every package. */
export const bundled = ["Domain", "Basic SEO", "Analytics"];

/** A comparison table cell: true = included, false = not, text = a limit. */
export type ComparisonCell = boolean | string;

export type ComparisonRow = {
  feature: string;
} & Partial<Record<Package["id"], ComparisonCell>>;

const [launchPackage] = packages;

/**
 * The /pricing comparison table. Keep it in step with `packages` above.
 * Store = everything in Launch + what Launch leaves out (Facts), and Ayan
 * confirmed Store also has up to 25 products (2026-12-07).
 */
export const comparison: {
  /** Package columns, in order. */
  columns: Package["id"][];
  rows: ComparisonRow[];
  /** Shown under the table while Signature has no column. */
  note: string;
} = {
  // TODO(ayan): add "signature" (and a signature cell on each row) once its inclusions are confirmed.
  columns: ["launch", "store"],
  rows: [
    { feature: "Products", launch: "Up to 25", store: "Up to 25" },
    { feature: "Size and colour variants", launch: true, store: true },
    { feature: "Bag", launch: true, store: true },
    { feature: "Razorpay Checkout on your own account", launch: true, store: true },
    { feature: "Order alerts by email and WhatsApp, plus a Google Sheet", launch: true, store: true },
    { feature: "WhatsApp ordering", launch: true, store: true },
    { feature: "Mobile-first design", launch: true, store: true },
    { feature: capitalize(formatList(bundled)), launch: true, store: true },
    ...launchPackage.notIncluded.map((feature) => ({ feature, launch: false, store: true })),
  ],
  // TODO(ayan): review.
  note: "Signature is a custom design and build for larger catalogues and brand-led stores, so we agree what it includes with you.",
};

/** The plain facts under the prices on /pricing. */
// TODO(ayan): review the wording of all three.
export const pricingNotes = {
  timelineStart: "The timeline starts when your products, photos and prices reach us.",
  thirdParty:
    "If your store needs a paid service that isn’t bundled, you pay what it costs, with no markup.",
  ownership: "You own everything we make for you: your domain, your store and your content.",
} as const;

// Ayan: "4 to 5 updates a month". Shown as a clear cap: up to 5.
const careUpdates = 5;

export const carePlan = {
  monthly: 999,
  yearly: 9999,
  updatesPerMonth: careUpdates,
  // TODO(ayan): review the examples of what counts as an update.
  covers: `Up to ${careUpdates} updates a month, such as new products, price changes, photos or text.`,
} as const;

/**
 * Amounts: the first two are rounded to whole rupees and the last is what's
 * left, so they always add up to the price (₹5,400 + ₹7,200 + ₹5,399 for
 * Launch). Use paymentSchedule() from lib/pricing.ts.
 */
export const paymentTerms = [
  { percent: 30, when: "to start" },
  { percent: 40, when: "on design approval" },
  { percent: 30, when: "at launch" },
] as const;

export type PaymentTerm = (typeof paymentTerms)[number];

export type Feature = {
  id: "products" | "variants" | "bag" | "checkout" | "whatsapp" | "alerts";
  title: string;
  body: string;
};

/** "What you get" on the home page. Written from the Launch inclusions. */
// TODO(ayan): review the wording.
export const features: Feature[] = [
  {
    id: "products",
    title: "Product pages",
    body: "Each product gets its own page with photos, price and details.",
  },
  {
    id: "variants",
    title: "Sizes and colours",
    body: "Customers pick a size or colour before they add it to the bag.",
  },
  {
    id: "bag",
    title: "A bag",
    body: "Customers add a few things and check out once.",
  },
  {
    id: "checkout",
    title: "Razorpay checkout",
    body: "Customers pay on your site, and the money goes to your own Razorpay account.",
  },
  {
    id: "whatsapp",
    title: "WhatsApp ordering",
    body: "Customers who prefer to chat can send their order to you on WhatsApp.",
  },
  {
    id: "alerts",
    title: "Order alerts",
    body: "Every order reaches you by email and WhatsApp, and lands in a Google Sheet.",
  },
];

export type ProcessStep = {
  title: string;
  body: string;
  /** The payment due at this step, if any. */
  payment?: PaymentTerm;
};

const [payStart, payDesign, payLaunch] = paymentTerms;

// TODO(ayan): review the wording.
export const processSteps: ProcessStep[] = [
  {
    title: "Free concept",
    body: "Tell us about your brand. If it’s a good fit, we design a concept homepage for you, free.",
  },
  {
    title: "Start",
    body: `Like the concept? Pay ${payStart.percent}% ${payStart.when} and send your products, photos and prices. The timeline starts when your content arrives.`,
    payment: payStart,
  },
  {
    title: "Design",
    body: `We design your store and you review it. Once you approve the design, ${payDesign.percent}% is due.`,
    payment: payDesign,
  },
  {
    title: "Build and launch",
    body: `We build the store, connect your Razorpay account and domain, and launch. The last ${payLaunch.percent}% is due ${payLaunch.when}.`,
    payment: payLaunch,
  },
];

/** The free concept offer (home page explainer and /concept). */
export const freeConcept = {
  what: "A homepage concept for your brand, designed around your products and your Instagram, so you can see your store before you decide.",
  // TODO(ayan): confirm who qualifies (any minimum, e.g. followers or catalogue size?).
  whoFor:
    "Instagram-first brands selling fashion, jewellery, skincare, food and bakery, or cafés. Tell us about yours and we’ll say honestly if we’re a good fit.",
  noObligation: "If you don’t want to go ahead, you don’t owe us anything.",
} as const;

export type AboutPhoto = { src: string; width: number; height: number; alt: string };

/** A video file with its real pixel size (sets the frame, so nothing jumps). */
export type AboutVideo = {
  src: string;
  /** Still shown before it plays, under reduced motion and without JS. */
  poster: string;
  width: number;
  height: number;
  /** What it shows, for screen readers. */
  label: string;
};

const [dreamWord, toWord, actionWord] = studio.meaning.split(" ");
const [aboutPayStart, aboutPayDesign, aboutPayLaunch] = paymentTerms;

/**
 * /about. Facts only (Ayan, 2026-12-07): no backstory until Ayan sends one.
 * The story, photo and video blocks stay hidden while they're empty.
 * Copy speaks as "we", like the rest of the site.
 */
export const about: {
  /** d2a, letter by letter (the "2" is set in wine italic, as in the wordmark). */
  name: { letter: string; word: string }[];
  nameLine: string;
  founder: { name: string; role: string; intro: string };
  story: string[];
  photo: AboutPhoto | null;
  video: AboutVideo | null;
  principles: { title: string; body: string }[];
} = {
  name: [
    { letter: "d", word: dreamWord },
    { letter: "2", word: toWord },
    { letter: "a", word: actionWord },
  ],
  // TODO(ayan): review.
  nameLine:
    "You bring the dream: the brand you’ve built on Instagram. We bring the action: a store that takes orders.",
  founder: {
    name: studio.founder,
    role: "Founder",
    intro: `d2a Studio is a one-person studio. You deal with ${studio.founder} directly, from the free concept to launch.`,
  },
  // TODO(ayan): a few lines on why you started d2a (shown under your name once added).
  story: [],
  // TODO(ayan): founder photo: put it in /public and add { src, width, height, alt }.
  photo: null,
  // TODO(ayan): the brand video, once you have a real one (the old Veo clip is AI-generated).
  video: null,
  // TODO(ayan): review the wording; every point restates the Facts.
  principles: [
    {
      title: "You talk to the person doing the work",
      body: `From your first message to launch, you deal with ${studio.founder}. No account managers, no hand-offs.`,
    },
    {
      title: "You see it before you pay",
      body: `For brands that are a good fit, we design a concept homepage first, free. ${freeConcept.noObligation}`,
    },
    {
      title: "A fixed price and a fixed scope",
      body: `Every package has a set price and a set list of what’s included. You pay ${aboutPayStart.percent}% ${aboutPayStart.when}, ${aboutPayDesign.percent}% ${aboutPayDesign.when} and ${aboutPayLaunch.percent}% ${aboutPayLaunch.when}.`,
    },
    {
      title: "Made for phones first",
      body: "Your customers find you on Instagram, on their phones. So every store is designed for a small screen first.",
    },
    { title: "Yours to keep", body: pricingNotes.ownership },
  ],
};

/** "Typical product price" options on the concept form. */
export const priceRanges = [
  `Under ${formatINR(500)}`,
  `${formatINR(500)}–${formatINR(1500)}`,
  `${formatINR(1500)}–${formatINR(5000)}`,
  `Over ${formatINR(5000)}`,
];

/**
 * The worked example on /pricing. Every amount comes from the package and
 * care plan prices above, so it follows any price change.
 */
// TODO(ayan): review the example brand.
export const sampleQuote: {
  example: string;
  packageId: Package["id"];
  /** Shown as an optional extra after launch. */
  carePlan: "monthly" | "yearly";
} = {
  example: "A jewellery brand with 20 products, ready to move from DMs to a store.",
  packageId: "launch",
  carePlan: "yearly",
};

// TODO(ayan): for each client, send an overview, results (if any), 3–5
// screenshots (with their pixel sizes) and permission to show. `built` was
// written only from the Facts in PROGRESS.md; review it and add detail.
export const clients: CaseStudy[] = [
  {
    slug: "bombay-creamery",
    name: "Bombay Creamery",
    url: "https://bombaycreamery.co",
    kind: "Ice-cream brand",
    summary: "Premium ice-cream brand. A site for partner and distributor enquiries.",
    lead: true,
    overview: [],
    built: ["A site for partner and distributor enquiries"],
    results: [],
    screenshots: [],
  },
  {
    slug: "unplan",
    name: "Unplan",
    url: "https://gounplan.com",
    kind: "Group travel platform",
    summary: "Creator-led group travel platform with trip search, a host dashboard and chat.",
    lead: false,
    overview: [],
    built: ["Trip search", "Host dashboard", "Chat"],
    results: [],
    screenshots: [],
  },
  {
    slug: "zharnyx",
    name: "Zharnyx",
    url: "https://zharnyx.com",
    kind: "Cybersecurity academy",
    summary: "Cybersecurity academy. A large multi-page site with student login.",
    lead: false,
    overview: [],
    built: ["A large multi-page site", "Student login"],
    results: [],
    screenshots: [],
  },
];

export type FaqItem = { question: string; answer: string };

// TODO(ayan): review. Every answer below only restates the Facts in
// PROGRESS.md; add or reword questions as you like.
const [launchPkg, storePkg, signaturePkg] = packages;

export const faq: FaqItem[] = [
  {
    question: "How does payment work?",
    answer:
      "You pay 30% to start, 40% when you approve the design, and 30% at launch.",
  },
  {
    question: "How long does it take?",
    answer: `${launchPkg.name} usually takes ${launchPkg.timeline}, ${storePkg.name} ${storePkg.timeline} and ${signaturePkg.name} ${signaturePkg.timeline}. The clock starts when your products, photos and prices reach us.`,
  },
  {
    question: "What do I get with the Launch package?",
    answer:
      "Up to 25 products with size and colour variants, a bag, Razorpay Checkout on your own account, order alerts by email and WhatsApp plus a Google Sheet, WhatsApp ordering and your domain. It’s built for mobile first.",
  },
  {
    question: "Is the domain included?",
    answer: "Yes. Domain, basic SEO and analytics are included in every package.",
  },
  {
    question: "What happens after launch?",
    answer: `You can add the care plan for ${formatINR(carePlan.monthly)} a month or ${formatINR(carePlan.yearly)} a year. It covers up to ${carePlan.updatesPerMonth} updates a month, such as new products, price changes, photos or text.`,
  },
  {
    question: "What is the free concept?",
    answer:
      "For brands that are a good fit, we design a concept homepage for free, so you can see your store before you decide.",
  },
];
