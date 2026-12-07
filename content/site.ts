/**
 * Single source of truth for the site's content.
 * Components import from here: no emails, numbers or prices anywhere else.
 * Values come from the "Facts" section of PROGRESS.md and the 2026 rate card.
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
  /** Short line under the name, as on the rate card ("Start selling"). */
  tagline: string;
  price: number;
  /** true → shown as "from ₹54,999" */
  priceFrom: boolean;
  /** One line: who it suits (the rate card's "Made for"). */
  summary: string;
  /** Build time, counted from when all the client's content arrives. */
  timeline: string;
  /** Free fixes after launch. */
  fixes: string;
  includes: string[];
  notIncluded: string[];
};

// From the 2026 rate card (assets/d2a Studio Rate Card).
export const packages: Package[] = [
  {
    id: "launch",
    name: "Launch",
    tagline: "Start selling",
    price: 17999,
    priceFrom: false,
    summary: "Made for brands taking orders in DMs who want a real checkout.",
    timeline: "10–14 working days",
    fixes: "30 days",
    includes: [
      "Up to 25 products with size and colour variants",
      "Bag and Razorpay checkout on your own account",
      "Order alerts by email, WhatsApp and Google Sheet",
      "Order on WhatsApp from any product",
      "Domain for 1 year, basic SEO and Analytics",
      "2 rounds of design changes",
      "30 days of free fixes",
    ],
    notIncluded: [
      "Stock tracking",
      "Customer accounts",
      "Cash on delivery and shipping rules",
      "Shiprocket courier tracking",
      "Order panel, coupons and GST invoices",
    ],
  },
  {
    id: "store",
    name: "Store",
    tagline: "Run the whole shop",
    price: 34999,
    priceFrom: false,
    summary: "Made for brands shipping daily that need stock, COD and tracking.",
    timeline: "3–4 weeks",
    fixes: "60 days",
    includes: [
      "Everything in Launch, plus",
      "Up to 150 products with stock tracking",
      "Customer accounts and order history",
      "Cash on delivery and shipping rules",
      "Shiprocket courier tracking",
      "Order panel, coupons and GST invoices",
      "60 days of free fixes",
    ],
    notIncluded: [
      "Fully custom design",
      "Lookbook and brand story pages",
      "Custom features and integrations",
      "Speed and SEO tuning",
    ],
  },
  {
    id: "signature",
    name: "Signature",
    tagline: "Built around your brand",
    price: 54999,
    priceFrom: true,
    summary: "Made for established labels where the website is the brand.",
    timeline: "5–8 weeks",
    fixes: "90 days, priority",
    includes: [
      "Everything in Store, plus",
      "Fully custom design for your brand",
      "Lookbook and brand story pages",
      "Unlimited products",
      "Custom features and integrations",
      "Speed and SEO tuning",
      "90 days of priority support",
    ],
    notIncluded: [],
  },
];

/** Bundled in every package. */
export const bundled = ["Domain", "Basic SEO", "Analytics"];

/** Two rounds of design changes come with every package; more cost this each. */
export const designRounds = { included: 2, extraPrice: 999 } as const;

/** A comparison table cell: true = included, false = not, text = a limit. */
export type ComparisonCell = boolean | string;

export type ComparisonRow = {
  feature: string;
} & Partial<Record<Package["id"], ComparisonCell>>;

const all = { launch: true, store: true, signature: true } as const;
const storeUp = { launch: false, store: true, signature: true } as const;
const signatureOnly = { launch: false, store: false, signature: true } as const;

/** The /pricing comparison table: page 3 ("Side by side") of the rate card. */
export const comparison: {
  /** Package columns, in order. */
  columns: Package["id"][];
  groups: { title: string; rows: ComparisonRow[] }[];
  /** Shown under the table: what a dash means. */
  note: string;
} = {
  columns: ["launch", "store", "signature"],
  groups: [
    {
      title: "Your store",
      rows: [
        { feature: "Products included", launch: "25", store: "150", signature: "Unlimited" },
        { feature: "Size and colour variants", ...all },
        { feature: "Stock tracking", ...storeUp },
        {
          feature: "Design",
          launch: "Styled to your brand",
          store: "Styled to your brand",
          signature: "Fully custom",
        },
        { feature: "Lookbook and brand story pages", ...signatureOnly },
      ],
    },
    {
      title: "Orders and payments",
      rows: [
        { feature: "Bag, Razorpay checkout and WhatsApp ordering", ...all },
        { feature: "Order alerts: email, WhatsApp, Google Sheet", ...all },
        { feature: "Customer accounts and order history", ...storeUp },
        { feature: "Cash on delivery and shipping rules", ...storeUp },
        { feature: "Shiprocket courier tracking", ...storeUp },
        { feature: "Order panel and coupon codes", ...storeUp },
        { feature: "GST invoices for your orders", ...storeUp },
        { feature: "Custom features and integrations", ...signatureOnly },
      ],
    },
    {
      title: "Getting found",
      rows: [
        { feature: "Domain, first year", ...all },
        { feature: "Basic SEO and Google Analytics", ...all },
        { feature: "Speed and SEO tuning", ...signatureOnly },
      ],
    },
    {
      title: "Delivery and support",
      rows: [
        {
          feature: "Delivery time",
          ...Object.fromEntries(packages.map((pkg) => [pkg.id, pkg.timeline])),
        },
        {
          feature: "Free fixes after launch",
          ...Object.fromEntries(packages.map((pkg) => [pkg.id, pkg.fixes])),
        },
      ],
    },
  ],
  note: "A dash means it’s available as an extra or in a higher package. Every package is mobile-first, with 2 rounds of design changes.",
};

/** The plain facts under the prices on /pricing (rate card page 6). */
export const pricingNotes = {
  timelineStart:
    "The clock starts once we have all your content: products, photos, prices and logo.",
  thirdParty:
    "Running costs, like domain renewal from the second year or Razorpay’s fee, are paid by you directly or passed on at actual cost. No markup.",
  ownership: "Your domain, store, Razorpay account and every login are in your name.",
  prices: "Prices are final and in rupees. No GST is added.",
  quotes: "Every quote is in writing, with a fixed scope, price and delivery time. It’s valid for 7 days.",
  scope: "Anything that isn’t listed is quoted in writing before work starts.",
} as const;

/** Domain renewal from the second year, roughly, paid at cost. */
export const domainRenewal = 1000;

/** Running costs after launch (rate card page 6). Paid at cost, no markup. */
export const runningCosts: { item: string; detail?: string; cost: string }[] = [
  { item: "Domain renewal", detail: "from year 2", cost: `about ${formatINR(domainRenewal)} a year` },
  { item: "Hosting and SSL", detail: "on your account", cost: "Usually free" },
  { item: "Razorpay fee", detail: "per payment", cost: "about 2%" },
  { item: "Shipping", detail: "Shiprocket, Store and Signature", cost: "At actual cost" },
  { item: "Business email", detail: "optional", cost: "At actual cost" },
  { item: "WhatsApp Business API", detail: "only with automation", cost: "At actual cost" },
];

export type Extra = {
  id: string;
  name: string;
  price: number;
  /** true → "from ₹4,999" */
  priceFrom?: boolean;
  /** e.g. "/ 25" → "₹2,999 / 25 products" */
  per?: string;
  body: string;
};

/** One-time extras, added to any package (rate card page 4). */
export const extras: { title: string; items: Extra[] }[] = [
  {
    title: "Grow from Instagram",
    items: [
      {
        id: "meta-pixel",
        name: "Meta Pixel and Conversions API",
        price: 3999,
        body: "See exactly which ads, posts and reels turn into sales, and retarget visitors who didn’t buy.",
      },
      {
        id: "instagram-shopping",
        name: "Instagram Shopping catalogue",
        price: 3999,
        body: "Your products synced to Meta, so you can tag them in posts, reels and stories.",
      },
      {
        id: "drops",
        name: "Drops and pre-orders",
        price: 4999,
        body: "Countdown, waitlist and pre-order button for new collections and limited launches.",
      },
      {
        id: "abandoned-cart",
        name: "Abandoned cart reminders",
        price: 4999,
        priceFrom: true,
        body: "An automatic WhatsApp or email nudge to finish checkout. WhatsApp API charges extra.",
      },
      {
        id: "photo-reviews",
        name: "Photo reviews",
        price: 2999,
        body: "Customers leave reviews with photos on each product. Real social proof on the page.",
      },
    ],
  },
  {
    title: "Store extras",
    items: [
      {
        id: "extra-products",
        name: "Extra 25 products",
        price: 2499,
        body: "Added in the same format, from one sheet you send.",
      },
      {
        id: "descriptions",
        name: "Product descriptions",
        price: 2999,
        per: "25 products",
        body: "Written in your brand voice from your notes, with one round of corrections.",
      },
      {
        id: "delivery-slots",
        name: "Delivery slots and pincode check",
        price: 3999,
        body: "For bakeries, cafés and cloud kitchens: delivery areas, time slots and same-day cut-offs.",
      },
      {
        id: "gift-options",
        name: "Gift options",
        price: 1999,
        body: "Gift wrap, a note and hidden prices on the invoice, chosen at checkout.",
      },
      {
        id: "extra-page",
        name: "Extra page",
        price: 1499,
        body: "Size guide, care guide, wholesale or any other page, in the same design.",
      },
    ],
  },
];

const careUpdates = 2;

export const carePlan = {
  monthly: 999,
  yearly: 9999,
  updatesPerMonth: careUpdates,
  minutesPerUpdate: 30,
  covers: `We add your new drops, update prices and swap festive and sale banners: up to ${careUpdates} updates a month, 30 minutes each. Plus minor fixes, uptime and domain renewal checks, and priority replies on WhatsApp.`,
} as const;

/**
 * Amounts: each part is rounded to whole rupees and the design payment takes
 * the difference, so they always add up to the price (₹6,149 + ₹8,200 +
 * ₹6,149 for ₹20,498, as on the rate card). Use paymentSchedule() from
 * lib/pricing.ts.
 */
export const paymentTerms = [
  { percent: 30, when: "to start" },
  { percent: 40, when: "on design approval" },
  { percent: 30, when: "before go-live" },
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

// The six steps from the rate card (page 5, "How we work").
export const processSteps: ProcessStep[] = [
  {
    title: "Free concept",
    body: "Send us your Instagram handle on WhatsApp or email. If your brand is a fit, we design your homepage, free.",
  },
  {
    title: "Short call",
    body: "We walk you through the concept and agree on a package.",
  },
  {
    title: "Written quote",
    body: "A fixed scope, price and delivery time, valid for 7 days.",
  },
  {
    title: "Advance and content",
    body: `Pay ${payStart.percent}% and send your products, photos and prices in one sheet. The delivery clock starts.`,
    payment: payStart,
  },
  {
    title: "Design approval",
    body: `Review the design on your phone. Pay ${payDesign.percent}% once you approve it.`,
    payment: payDesign,
  },
  {
    title: "Go live",
    body: `Pay the final ${payLaunch.percent}%. We publish your store and hand over every login.`,
    payment: payLaunch,
  },
];

/** The free concept offer (home page explainer and /concept). */
export const freeConcept = {
  what: "Your homepage, designed with your own products, so you can see your store before you pay.",
  // TODO(ayan): confirm who qualifies (any minimum, e.g. followers or catalogue size?).
  whoFor:
    "Instagram-first brands selling fashion, jewellery, skincare, food and bakery, or cafés. Send us your handle and we’ll say honestly if we’re a good fit.",
  noObligation: "Free: no advance, no card. Like it? We build it. If not, you owe nothing.",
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
      body: `If your brand is a fit, we design your homepage with your own products before you pay anything. ${freeConcept.noObligation}`,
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
 * The worked example on /pricing: the rate card's sample quote (page 7).
 * Every amount comes from the package, extra and care plan prices above.
 */
export const sampleQuote: {
  example: string;
  packageId: Package["id"];
  /** Extra ids from `extras`, each added once. */
  extraIds: string[];
  /** Shown as an optional extra after launch. */
  carePlan: "monthly" | "yearly";
} = {
  example: "A Launch store with 50 products, as you’d receive it.",
  packageId: "launch",
  extraIds: ["extra-products"],
  carePlan: "monthly",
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

// Every answer restates the 2026 rate card.
const [launchPkg, storePkg, signaturePkg] = packages;

export const faq: FaqItem[] = [
  {
    question: "How does payment work?",
    answer: `You pay ${formatList(paymentTerms.map((t) => `${t.percent}% ${t.when}`))}. Nothing is due after. ${pricingNotes.prices}`,
  },
  {
    question: "How long does it take?",
    answer: `${launchPkg.name} takes ${launchPkg.timeline}, ${storePkg.name} ${storePkg.timeline} and ${signaturePkg.name} ${signaturePkg.timeline}. ${pricingNotes.timelineStart}`,
  },
  {
    question: "What do I get with the Launch package?",
    answer: `${capitalize(formatList(launchPkg.includes))}.`,
  },
  {
    question: "Is the domain included?",
    answer: `Yes. The domain is registered in your name and the first year is included, with basic SEO and Analytics. Renewal from the second year is about ${formatINR(domainRenewal)} a year, at cost.`,
  },
  {
    question: "What happens after launch?",
    answer: `You get ${launchPkg.fixes} of free fixes on ${launchPkg.name}, ${storePkg.fixes} on ${storePkg.name} and ${signaturePkg.fixes.replace(", priority", " with priority support")} on ${signaturePkg.name}. After that, you can add the care plan for ${formatINR(carePlan.monthly)} a month or ${formatINR(carePlan.yearly)} a year: up to ${carePlan.updatesPerMonth} updates a month, ${carePlan.minutesPerUpdate} minutes each.`,
  },
  {
    question: "What is the free concept?",
    answer: `Send us your Instagram handle. If your brand is a fit, we design your homepage with your own products. ${freeConcept.noObligation}`,
  },
];
