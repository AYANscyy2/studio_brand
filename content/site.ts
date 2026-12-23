/**
 * Single source of truth for the site's content.
 * Components import from here: no emails, numbers or prices anywhere else.
 * Values come from the "Facts" section of PROGRESS.md and the 2026 rate card.
 * Anything marked TODO(ayan) is waiting on Ayan; UI hides empty values.
 */

import { capitalize, formatINR, formatList } from "@/lib/format";
import type { HandleProblem } from "@/lib/forms";
import type { CaseStudy } from "@/types/project";

export const studio = {
  name: "d2a Studio",
  meaning: "dream to action",
  // First-visit loader: the stage labels under the count (shown uppercase), d2a's process in four words.
  loaderStages: ["Free concept", "Design", "Build", "Go live"],
  founder: "Mohammed Ayan",
  cofounders: ["Shreeya Mahapatra", "Dhrutinandan Swain"],
  domain: "d2astudio.in",
  url: "https://d2astudio.in",
  audience:
    "Instagram-first brands across India selling fashion, jewellery, skincare, food and bakery, and cafés.",
  description:
    "We turn Instagram-first brands into proper online stores: product pages, a bag, Razorpay checkout and WhatsApp ordering.",
} as const;

/** "Mohammed Ayan, Shreeya Mahapatra and Dhrutinandan Swain" (about page, metadata). */
export const founderNames = new Intl.ListFormat("en-IN", { type: "conjunction" }).format([
  studio.founder,
  ...studio.cofounders,
]);

/** The kinds of brands we build for (home page marquee). */
export const niches = ["Fashion", "Jewellery", "Skincare", "Food & bakery", "Cafés"] as const;
export type Niche = (typeof niches)[number];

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

/** The creators lane (/creators): footer, sitemap and the home hero's creator line. */
const creatorsPage: NavLink = { label: "For creators", href: "/creators" };

/** The quiet line under the home hero's buttons. */
export const creatorTeaser = { lead: "Creator?", label: "See creator packages", href: creatorsPage.href } as const;

export const nav: {
  links: NavLink[];
  cta: NavLink;
  /** Footer and sitemap only: pages that stay out of the main navbar (brands come first). */
  secondary: NavLink[];
  legal: NavLink[];
} = {
  links: [
    { label: "Work", href: "/work" },
    { label: "Pricing", href: "/pricing" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  cta: { label: "Get a free concept", href: "/concept" },
  secondary: [creatorsPage],
  legal: [{ label: "Terms", href: "/terms" }],
};

/** The footer's call to action, inside the moon on every page. Its button is nav.cta. */
export const footerCta = {
  /** The h2, always on two lines. */
  title: ["Ready to sell", "beyond the DMs?"],
  whatsappLabel: "Chat on WhatsApp",
} as const;

/** Prices are in rupees; format them with formatINR() from lib/format.ts. */
export type PackageBase = {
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
};

export type Package = PackageBase & { id: "launch" | "store" | "signature" };

// From the 2026 rate card (assets/d2a Studio Rate Card).
export const packages: Package[] = [
  {
    id: "launch",
    name: "Launch",
    tagline: "Start selling",
    price: 17999,
    priceFrom: false,
    summary: "Made for brands taking orders in DMs who want a real checkout.",
    timeline: "1–2 weeks",
    fixes: "15 days",
    includes: [
      "Up to 25 products with size and colour variants",
      "Bag and Razorpay checkout on your own account",
      "Order alerts by email, WhatsApp and Google Sheet",
      "Order on WhatsApp from any product",
      "Domain for 1 year, basic SEO and Analytics",
      "2 rounds of design changes",
      "15 days of free fixes",
    ],
  },
  {
    id: "store",
    name: "Store",
    tagline: "Run the whole shop",
    price: 34999,
    priceFrom: false,
    summary: "Made for brands shipping daily that need stock, COD and tracking.",
    timeline: "2–3 weeks",
    fixes: "30 days",
    includes: [
      "Everything in Launch, plus",
      "Up to 150 products with stock tracking",
      "Customer accounts and order history",
      "Cash on delivery and shipping rules",
      "Shiprocket courier tracking",
      "Order panel, coupons and GST invoices",
      "30 days of free fixes",
    ],
  },
  {
    id: "signature",
    name: "Signature",
    tagline: "Built around your brand",
    price: 54999,
    priceFrom: true,
    summary: "Made for established labels where the website is the brand.",
    timeline: "3–4 weeks",
    fixes: "60 days, priority",
    includes: [
      "Everything in Store, plus",
      "Fully custom design for your brand",
      "Lookbook and brand story pages",
      "Unlimited products",
      "Custom features and integrations",
      "Speed and SEO tuning",
      "60 days of priority support",
    ],
  },
];

const [launchPkg, storePkg, signaturePkg] = packages;
export const brandPackagePricing = `${launchPkg.name} and ${storePkg.name} have fixed prices. ${signaturePkg.name} starts at ${formatINR(signaturePkg.price)}.`;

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
/** How long a written quote stays valid. */
export const quoteValidDays = 7;

export const pricingNotes = {
  timelineStart:
    "The clock starts once we have all your content: products, photos, prices and logo.",
  thirdParty:
    "Running costs, like domain renewal from the second year or Razorpay’s fee, are paid by you directly or passed on at actual cost. No markup.",
  ownership: "Your domain, store, Razorpay account and every login are in your name.",
  prices: "Prices are final and in rupees. No GST is added.",
  quotes: `Every quote is in writing, with a fixed scope, price and delivery time. It’s valid for ${quoteValidDays} days.`,
  scope: "Anything that isn’t listed is quoted in writing before work starts.",
} as const;

/** Domain renewal from the second year, roughly, paid at cost. */
export const domainRenewal = 1000;

/** Razorpay's fee per payment, roughly, charged by Razorpay to the client's account. */
export const razorpayFee = "about 2%";

/** Running costs after launch (rate card page 6). Paid at cost, no markup. */
export const runningCosts: { item: string; detail?: string; cost: string }[] = [
  { item: "Domain renewal", detail: "from year 2", cost: `about ${formatINR(domainRenewal)} a year` },
  { item: "Hosting and SSL", detail: "on your account", cost: "Usually free" },
  { item: "Razorpay fee", detail: "per payment", cost: razorpayFee },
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
export type PaymentTerm = { readonly percent: number; readonly when: string };

export const paymentTerms = [
  { percent: 30, when: "to start" },
  { percent: 40, when: "on design approval" },
  { percent: 30, when: "before go-live" },
] as const satisfies readonly PaymentTerm[];

/**
 * Home "How it works": the payment split as one sentence. The percentages
 * come from paymentTerms; `when` has one phrase per part, in the same order.
 * "You pay 30% to start, 40% once you approve the design, and 30% before
 * your store goes live. Nothing is due after that."
 */
type OnePhraseEach<T extends readonly unknown[]> = { readonly [K in keyof T]: string };

export const paymentSentence: {
  lead: string;
  when: OnePhraseEach<typeof paymentTerms>;
  after: string;
} = {
  lead: "You pay",
  when: ["to start", "once you approve the design", "before your store goes live"],
  after: "Nothing is due after that.",
};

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

/**
 * Home "The problem" slider (components/home/ProblemSlider.tsx): the same
 * photo as a grey Instagram post full of DMs, then as a product page. These
 * are example products, always labelled "for example": they are not clients.
 */
export type ProblemExample = {
  /** Made by scripts/problem-images.mjs (Pexels, free for commercial use). */
  photo: string;
  /** Feed side: these pop in on the left (over the photo on phones). */
  dms: readonly [string, string, string, string];
  /** Feed side, right: seen only while the line is at 100% (all feed). */
  moreDms: readonly [string, string, string];
  product: string;
  price: number;
  option: { label: string; values: readonly string[]; selected: number };
  /** For the screen-reader sentence: "…, ₹1,899, four sizes, add to bag." */
  optionsSummary: string;
  button: "Add to bag" | "Add to order";
};

// TODO(ayan): confirm the example prices.
export const problemExamples: Record<Niche, ProblemExample> = {
  Fashion: {
    photo: "/problem/fashion.webp",
    dms: ["price?", "size M??", "kya fabric hai?", "is this available"],
    moreDms: ["any other colour?", "pp pls", "hello?"],
    product: "Mustard printed kurta",
    price: 1899,
    option: { label: "Size", values: ["S", "M", "L", "XL"], selected: 1 },
    optionsSummary: "four sizes",
    button: "Add to bag",
  },
  Jewellery: {
    photo: "/problem/jewellery.webp",
    dms: ["price?", "pp pls", "is this available", "order kaise karu?"],
    moreDms: ["real pic pls", "silver mein hai?", "hello?"],
    product: "Antique gold jhumkas",
    price: 2499,
    option: { label: "Finish", values: ["Antique gold", "Silver"], selected: 0 },
    optionsSummary: "two finishes",
    button: "Add to bag",
  },
  Skincare: {
    photo: "/problem/skincare.webp",
    dms: ["price pls", "oily skin ke liye?", "kitne ml?", "order kaise karu?"],
    moreDms: ["ingredients?", "link pls", "hello?"],
    product: "Daily face serum",
    price: 799,
    option: { label: "Size", values: ["15 ml", "30 ml"], selected: 1 },
    optionsSummary: "two sizes",
    button: "Add to bag",
  },
  "Food & bakery": {
    photo: "/problem/food-bakery.webp",
    dms: ["eggless hai?", "1 kg ka rate?", "kal tak milega?", "price?"],
    moreDms: ["delivery hai?", "menu pls", "hello?"],
    product: "Dark chocolate cake",
    price: 1250,
    option: { label: "Weight", values: ["½ kg", "1 kg"], selected: 1 },
    optionsSummary: "two weights",
    button: "Add to bag",
  },
  Cafés: {
    photo: "/problem/cafes.webp",
    dms: ["menu pls", "price?", "delivery hai?", "kab tak open?"],
    moreDms: ["oat milk hai?", "location?", "hello?"],
    product: "Iced latte",
    price: 220,
    option: { label: "Milk", values: ["Regular", "Oat"], selected: 0 },
    optionsSummary: "two kinds of milk",
    button: "Add to order",
  },
};

/** The slider's own words. No cash on delivery in `payment`: Launch doesn't include it. */
export const problemSlider = {
  feedLabel: "On your feed",
  storeLabel: "In your store, for example",
  dmForPrice: "DM for price",
  /** Store side, left: seen only when someone drags the line left. */
  storeLine: "Price, options and checkout, right under the photo.",
  /** Phones: the dark panel under the photo, before the product wipes over it. */
  waitLine: "Every order starts with a DM and a wait.",
  payment: "UPI, cards and netbanking",
  nichesLabel: "Pick a kind of brand",
  sliderLabel: "Compare your feed with your store",
  pause: "Pause the example",
  play: "Play the example",
} as const;

export type ProcessStep = {
  /** Picks the step's video (stepVideos in content/videos.ts). */
  id: "concept" | "call" | "quote" | "advance" | "approval" | "launch";
  title: string;
  /** A few words under the title ("Valid for 7 days"). */
  tag: string;
  body: string;
  /** The payment due at this step, if any. */
  payment?: PaymentTerm;
};

const [payStart, payDesign, payLaunch] = paymentTerms;

/** "30% to start" */
export function paymentLabel(term: PaymentTerm): string {
  return `${term.percent}% ${term.when}`;
}

// The six steps from the rate card (page 5, "How we work").
// TODO(ayan): review the tags.
export const processSteps: ProcessStep[] = [
  {
    id: "concept",
    title: "Free concept",
    tag: "No advance, no card",
    body: "Send us your Instagram handle on WhatsApp or email. If your brand is a fit, we design your homepage, free.",
  },
  {
    id: "call",
    title: "Short call",
    tag: "We agree a package",
    body: "We walk you through the concept and agree on a package.",
  },
  {
    id: "quote",
    title: "Written quote",
    tag: `Valid for ${quoteValidDays} days`,
    body: `A fixed scope, price and delivery time, valid for ${quoteValidDays} days.`,
  },
  {
    id: "advance",
    title: "Advance and content",
    tag: paymentLabel(payStart),
    body: `Pay ${payStart.percent}% and send your products, photos and prices in one sheet. The delivery clock starts.`,
    payment: payStart,
  },
  {
    id: "approval",
    title: "Design approval",
    tag: paymentLabel(payDesign),
    body: `Review the design on your phone. Pay ${payDesign.percent}% once you approve it.`,
    payment: payDesign,
  },
  {
    id: "launch",
    title: "Go live",
    tag: paymentLabel(payLaunch),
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

/**
 * What's wrong with a typed Instagram handle (lib/forms.ts handleProblem()),
 * for every handle field: the hero boxes and both concept forms.
 */
export const handleErrors: Record<HandleProblem, string> = {
  link: "Type just your handle, not a link to a post.",
  chars: "Use only letters, numbers, full stops and underscores.",
  long: "A handle can be 30 characters at most.",
  dotStart: "A handle can’t start with a full stop.",
  dotEnd: "A handle can’t end with a full stop.",
  dots: "A handle can’t have two full stops in a row.",
};

/** Under a handle field once the handle is valid: a link to the profile (components/form/HandleCheck.tsx). */
export const handleCheck = {
  label: "Check it’s you:",
  newTab: "(opens in a new tab)",
} as const;

/** Words for a hero handle box (components/HeroLead.tsx). */
export type LeadCopy = {
  /** Tagline above the box (screen-reader only from xl). */
  label: string;
  /** The field's label, inside the box with the Instagram icon. */
  fieldLabel: string;
  placeholder: string;
  button: string;
  /** Around the live domain preview: "We’ll design yourbrand.in as a homepage…" */
  noteBefore: string;
  noteAfter: string;
  missing: string;
  /** The link at the end of the note. */
  workLink: { label: string; href: string };
};

/**
 * The home hero's handle box. Pressing the button saves the handle (a
 * "quick" lead) and opens /concept with it filled in for the rest.
 */
export const heroLead: LeadCopy = {
  label: "See your brand as a store — free",
  fieldLabel: "Your Instagram handle",
  placeholder: "yourbrand",
  button: "Start my free concept request",
  noteBefore: "Send your handle to start a request for",
  noteAfter: "and tell us about your products in the next step. We’ll review your request and reply on WhatsApp.",
  missing: "Please add your brand’s Instagram handle.",
  workLink: { label: "See our work", href: "/work" },
};

/**
 * The same handle box on the /creators hero. Pressing the button saves the
 * handle (a "quick" lead, lane "creator") and fills it into the creator form
 * further down the page.
 * TODO(ayan): review this copy.
 */
export const creatorLead: LeadCopy = {
  label: "See your own site — free",
  fieldLabel: "Your Instagram handle",
  placeholder: "yourname",
  button: "Start my free concept request",
  noteBefore: "Send your handle to start a request for",
  noteAfter: "and tell us about your work in the next step. We’ll review your request and reply on WhatsApp.",
  missing: "Please add your Instagram handle.",
  workLink: { label: "See packages", href: "#creator-packages" },
};

/** One line of the /about bill: what it is, and what you pay for it. */
export type BillRow = { label: string; value: string };

/** One label per payment part, in the order of paymentTerms. */
const billPaymentLabels: OnePhraseEach<typeof paymentTerms> = [
  "To start the build",
  "When you approve the design",
  "Before go-live",
];

/**
 * /about (components/about/). Facts only: every line restates something
 * already on the site (the free concept, the payment terms, pricingNotes).
 * Copy speaks as "we", like the rest of the site. Wording from the approved
 * design (canvas "d2a inner pages", 2026-12-23).
 */
export const about = {
  /** Under the hero heading. */
  intro:
    "You bring the dream: the brand you’ve built on Instagram. We bring the action: a store that takes orders.",
  /** The hero's five moon phases, new to full (images: public/moon/moon-1…5). */
  phases: [
    { title: "Your feed", line: "People like it." },
    { title: "Free concept", line: "You see it first." },
    { title: "Design", line: "You approve it." },
    { title: "Build", line: "We wire it up." },
    { title: "Your store", line: "People buy." },
  ],
  team: {
    title: ["Four people work on your store.", "You already know one of them."],
    people: [
      { name: studio.founder, role: "Founder" },
      ...studio.cofounders.map((name) => ({ name, role: "Co-founder" })),
    ],
    /** The fourth person, set in wine. */
    you: {
      name: "You",
      role: "Brand owner. You know your customers best, so nothing goes live without your yes.",
    },
  },
  promise: {
    title: "You see it before you pay.",
    body: "If your brand is a fit, we design your homepage with your own products first. Like it? We build it. If not, you owe nothing.",
    bill: {
      title: "What you can count on",
      rows: [
        { label: "Homepage concept", value: formatINR(0) },
        { label: "If you don’t like it", value: formatINR(0) },
        ...paymentTerms.map((term, i) => ({ label: billPaymentLabels[i], value: `${term.percent}%` })),
        // pricingNotes.prices: no GST is added.
        { label: "GST added", value: formatINR(0) },
        // pricingNotes.thirdParty: passed on at actual cost, no markup.
        { label: "Markup on running costs", value: formatINR(0) },
      ] satisfies BillRow[],
      total: { label: "Owed to us after launch", value: "Nothing" },
    },
    points: [
      {
        title: "One person to talk to",
        body: "From your first message to launch, you talk to the same person on our team. No being passed around.",
      },
      {
        title: "Made for phones first",
        body: "Your customers find you on Instagram, on their phones. So every store is designed for a small screen first.",
      },
      { title: "Yours to keep", body: pricingNotes.ownership },
    ],
  },
  workLink: { label: "See our work", href: "/work" },
} as const;

/**
 * /contact (components/contact/). The form's field names, rules and error
 * texts stay in components/contact/OrderSlip.tsx and lib/forms.ts; these are
 * the words around them.
 */
export const contactPage = {
  /** Under the heading. The rows come first on phones, the slip first in reading order from lg. */
  intro: {
    wide: "Fill in the slip, or message us directly. Asking costs nothing.",
    narrow: "Message us directly, or fill in the slip. Asking costs nothing.",
  },
  rows: { whatsapp: "WhatsApp", email: "Email", instagram: "Instagram" },
  slip: {
    title: "Order slip",
    name: { label: "Your name", placeholder: "Who are we talking to?" },
    reply: { label: "Email or WhatsApp", placeholder: "Where we reply" },
    message: {
      label: "What you need",
      placeholder: "What you sell, how many products, how you take orders today",
    },
    total: { label: "Total today", value: formatINR(0) },
    submit: "Send the slip",
    sending: "Sending…",
    sent: {
      stamp: "Got it",
      title: "Thanks. Your slip is with us.",
      body: "We’ll reply by WhatsApp or email, whichever you gave us.",
      conceptPrompt: "Want to see your store first?",
    },
  },
  after: {
    title: "What happens after you send it.",
    steps: [
      {
        title: "We reply",
        body: "By WhatsApp or email, whichever you gave us. If you’re not a good fit, we’ll say so.",
      },
      {
        title: "You see your homepage",
        body: "If your brand is a fit, we design it with your own products, free. Like it? We build it.",
      },
      {
        title: "You get it in writing",
        body: `A fixed scope, price and delivery time, valid for ${quoteValidDays} days. You decide from there.`,
      },
    ],
  },
} as const;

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
    screenshots: [
      {
        src: "/work/bombay-creamery/partnership.webp",
        alt: "Bombay Creamery’s ice cream range and the “Become a partner” enquiry button.",
        width: 2720,
        height: 1700,
        mobileCard: {
          src: "/work/bombay-creamery/partnership-mobile.webp",
          width: 780,
          height: 900,
        },
      },
    ],
  },
  {
    slug: "unplan",
    name: "Unplan",
    url: "https://www.gounplan.com",
    kind: "Group travel platform",
    summary: "Creator-led group travel platform with trip search, a host dashboard and chat.",
    lead: false,
    overview: [],
    built: ["Trip search", "Host dashboard", "Chat"],
    results: [],
    screenshots: [
      {
        src: "/work/unplan/homepage.webp",
        alt: "Unplan’s travel homepage with its Host a Trip and Join a Trip actions.",
        width: 2720,
        height: 1700,
        mobileCard: {
          src: "/work/unplan/homepage-mobile.webp",
          width: 780,
          height: 1560,
        },
      },
    ],
  },
  {
    slug: "zharnyx",
    name: "Zharnyx",
    url: "https://www.zharnyx.com",
    kind: "Cybersecurity academy",
    summary: "Cybersecurity academy. A large multi-page site with student login.",
    lead: false,
    overview: [],
    built: ["A large multi-page site", "Student login"],
    results: [],
    screenshots: [
      {
        src: "/work/zharnyx/homepage.webp",
        alt: "Zharnyx’s cybersecurity academy homepage with its program blueprint and enrolment options.",
        width: 2720,
        height: 1700,
        mobileCard: {
          src: "/work/zharnyx/homepage-mobile.webp",
          width: 780,
          height: 1560,
        },
      },
    ],
  },
];

export type FaqItem = { question: string; answer: string };

// Every answer restates the 2026 rate card.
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

/* ------------------------------------------------------------------------ */
/* Creators (/creators): the second lane, for creators who need a site.     */
/* Facts: PROGRESS.md → "Facts → Creators" (Ayan, 2026-12-08).              */
/* ------------------------------------------------------------------------ */

/** The follower range the creator packages are made for. */
const creatorFollowers = "30k–300k";

/** Who the creator packages are for, in one line. */
export const creatorAudience = `Made for creators with about ${creatorFollowers} followers.`;

/* ------------------------------------------------------------------------ */
/* Announcement bar: the ink strip above the navbar on every page but home. */
/* ------------------------------------------------------------------------ */

/** A plain line, then a bold link. The sequence is shared across pages. */
export type Announcement = { text: string; link: NavLink };

/** Empty list → no bar. Real offers only: no discounts, countdowns or "limited". */
// TODO(ayan): approve these three lines.
export const announcements: Announcement[] = [
  {
    text: "We design your homepage with your own products before you pay anything",
    link: nav.cta,
  },
  {
    text: `Online stores from ${formatINR(launchPkg.price)} with Razorpay checkout and WhatsApp ordering`,
    link: { label: "See pricing", href: "/pricing" },
  },
  {
    text: `Creators with ${creatorFollowers} followers get a site of their own too`,
    link: creatorsPage,
  },
];

export type CreatorSegment = {
  id: "sell" | "deals" | "personal";
  title: string;
  body: string;
  examples: string[];
};

// TODO(ayan): review the wording.
export const creatorSegments: CreatorSegment[] = [
  {
    id: "sell",
    title: "Creators who sell",
    body: "You sell courses, presets, coaching or merch, and want the sales on a site of your own.",
    examples: ["Courses", "Presets", "Coaching", "Merch"],
  },
  {
    id: "deals",
    title: "Creators doing brand deals",
    body: "Brands reach out for collabs, and you want one page that answers their questions.",
    examples: ["Fashion", "Beauty", "Food", "Travel"],
  },
  {
    id: "personal",
    title: "Personal brands",
    body: "People follow you for what you know, and you want a home for it that isn’t one app.",
    examples: ["LinkedIn creators", "Fitness coaches", "Doctors", "Educators"],
  },
];

export type CreatorPackage = PackageBase & {
  id: "creator-site" | "creator-store";
  /** How this package is paid; amounts via paymentSchedule(price, payment). */
  payment: readonly PaymentTerm[];
};

/** Creator Site is paid in two halves; Creator Store like the brand packages. */
const creatorSitePayment = [
  { percent: 50, when: "to start" },
  { percent: 50, when: "before go-live" },
] as const satisfies readonly PaymentTerm[];

// Prices, timelines and inclusions: the creator rate card (PROGRESS.md → Facts).
// TODO(ayan): review the taglines and "Made for" lines (written by Claude).
export const creatorPackages: CreatorPackage[] = [
  {
    id: "creator-site",
    name: "Creator Site",
    tagline: "Your own page, your own link",
    price: 11999,
    priceFrom: false,
    summary: "Made for creators doing brand deals who want one link to send.",
    timeline: "7 working days",
    fixes: "30 days",
    payment: creatorSitePayment,
    includes: [
      "Custom design from our creator template, with the d2a motion",
      "Home page and media kit page",
      "Link-in-bio page on your own domain (replaces Linktree)",
      "Brand enquiry form, saved to a Google Sheet with a WhatsApp alert",
      "Email signup",
      "Domain for 1 year, basic SEO and Analytics",
      "2 rounds of design changes",
      "30 days of free fixes",
    ],
  },
  {
    id: "creator-store",
    name: "Creator Store",
    tagline: "Sell from your own site",
    price: 17999,
    priceFrom: false,
    summary: "Made for creators selling courses, presets, coaching or merch.",
    timeline: "10–14 working days",
    fixes: "30 days",
    payment: paymentTerms,
    includes: [
      "Everything in Creator Site, plus",
      "Up to 25 courses, presets or merch items",
      "Paid 1:1 calls with booking",
      "Razorpay checkout on your own account, no platform cut",
      "Downloads sent to buyers automatically",
      "Sale alerts by email and WhatsApp",
    ],
  },
];

type OfferPackageId = Package["id"] | CreatorPackage["id"];

const offerPercent = 10;
const offerValidDays = 30;
const offerPackages: OfferPackageId[] = ["launch", "store", "signature", "creator-site", "creator-store"];
// Names, so not formatList() (which lower-cases each item).
const offerPackageNames = new Intl.ListFormat("en-IN", { type: "conjunction" }).format(
  [...packages, ...creatorPackages].filter((pkg) => offerPackages.includes(pkg.id)).map((pkg) => pkg.name),
);

/**
 * The first-visit offer (components/offer/): a brand gives its Instagram
 * handle and email and gets a personal code for 10% off its first build.
 * Change the deal here; the popup, every package price line, /terms and the
 * Apps Script email (OFFER_* constants there: keep in step) follow.
 */
export const offer = {
  percent: offerPercent,
  validDays: offerValidDays,
  /** The packages whose prices drop once it's claimed. Not extras or the care plan. */
  appliesTo: offerPackages,
  /**
   * The popup opens by itself this long after a packages section ([data-offer-zone]:
   * /pricing, home, /creators) comes into the middle of the screen.
   */
  delayMs: 2000,
  popup: {
    eyebrow: "First project offer",
    /** "10% off your *first* build.": the italic word is the dialog's one accent. */
    title: { before: `${offerPercent}% off your`, accent: "first", after: "build." },
    body: `Leave your brand’s Instagram and email, and every package price on the site drops by ${offerPercent}% for your first project.`,
    bodyShort: `Leave your Instagram and email, and every package price drops by ${offerPercent}%.`,
    clientsLabel: "Stores we’ve built:",
    handleLabel: "Your brand’s Instagram",
    handlePlaceholder: "yourbrand",
    handleError: "Add your brand’s Instagram handle, like bombaycreamery.",
    emailLabel: "Your email",
    emailPlaceholder: "you@yourbrand.com",
    emailError: "Check the email: it needs an @ and a domain, like you@brand.com.",
    emailNote: "No newsletter. We only write about your project.",
    button: `Apply my ${offerPercent}% off`,
    sending: "Applying…",
    doneTitle: { before: `Your ${offerPercent}% off is`, accent: "applied", after: "." },
    done: (date: string) =>
      `Every package price on the site now shows your ${offerPercent}% off, till ${date}. It’s for your first project, on any package. Not with any other offer or the care plan.`,
    pricesButton: "See the prices",
    conceptButton: "Get my free concept",
    close: "Close",
  },
  /** The pill that reopens the popup once it's been closed without claiming. */
  pill: `${offerPercent}% off your first build`,
  /** Under a package price once claimed: "10% off applied · till 16 Jan · no GST added". */
  priceLine: { applied: `${offerPercent}% off applied`, till: "till", noGst: "no GST added", compact: `${offerPercent}% off` },
  /** /concept and /creators success panels. */
  noted: `Your ${offerPercent}% off is noted with your request.`,
  /** The "First-project offer" section of /terms. */
  terms: [
    `${offerPercent}% off the package price of your first project with us: ${offerPackageNames}.`,
    `You claim it once, by leaving your brand’s Instagram and email in the offer pop-up. It’s valid for ${offerValidDays} days from that day, and the prices on the site show it while it’s valid.`,
    "One per brand. It can’t be combined with any other offer, and it doesn’t apply to extras, the care plan or later projects.",
    "We take it off on your written quote.",
    "We can stop offering it to new visitors at any time. Offers already claimed stay valid until they expire.",
  ],
} as const;

export type CreatorFeature = {
  id: "media-kit" | "link-in-bio" | "enquiries" | "email-list" | "sell" | "calls";
  title: string;
  body: string;
  /** Only in Creator Store. */
  storeOnly?: boolean;
};

/** "What you get" on /creators. Written from the creator package inclusions. */
// TODO(ayan): review the wording.
export const creatorFeatures: CreatorFeature[] = [
  {
    id: "media-kit",
    title: "A media kit page",
    body: "Who you are, who follows you and who you’ve worked with, on one page brands can open.",
  },
  {
    id: "link-in-bio",
    title: "Link-in-bio on your domain",
    body: "Every link you share, on one page at your own address, like yourname.in.",
  },
  {
    id: "enquiries",
    title: "Brand enquiries",
    body: "Brands fill in a short form. It lands in a Google Sheet and you get a WhatsApp alert.",
  },
  {
    id: "email-list",
    title: "Your own email list",
    body: "Followers sign up on your site, and the list is yours to keep.",
  },
  {
    id: "sell",
    title: "Courses, presets and merch",
    body: "Customers pay on your site through your own Razorpay account, and downloads go out on their own.",
    storeOnly: true,
  },
  {
    id: "calls",
    title: "Paid 1:1 calls",
    body: "People pick a time and pay when they book. You get an alert by email and WhatsApp.",
    storeOnly: true,
  },
];

/**
 * "Why your own site": the money argument, in plain words. No competitors,
 * no quoted fees but Razorpay's own, no numbers we can't back up.
 */
// TODO(ayan): review the wording.
export const creatorWhy: { title: string; body: string }[] = [
  {
    title: "Brands ask. You send one link.",
    body: "Your media kit sits on your own site, with your latest collabs, so every brand gets the same clear answer.",
  },
  {
    title: "Your sales land in your account.",
    body: `Customers pay through your own Razorpay account. Razorpay keeps ${razorpayFee} a payment, and no platform takes a cut on top.`,
  },
  {
    title: "Your list stays yours.",
    body: "People who sign up join your email list, not an app’s. If an app changes its rules, you can still reach them.",
  },
];

/** The care plan for creators: the same prices, creator-sized updates. */
export const creatorCarePlan = {
  ...carePlan,
  covers: `We update your media kit numbers, add new collabs, and change your links for each launch: up to ${careUpdates} updates a month, 30 minutes each. Plus minor fixes, uptime and domain renewal checks, and priority replies on WhatsApp.`,
} as const;

/** The line in every creator site's footer. */
export const creatorCreditLabel = "Site by d2a";

/** Shown under the creator package cards, and in the terms. */
export const creatorCredit = `Every creator site has a small “${creatorCreditLabel}” credit in the footer.`;

/** The free concept, for creators (/creators form). */
// TODO(ayan): review the wording.
export const creatorConcept = {
  what: "Your homepage and media kit, designed before you pay anything, so you can see your own site first.",
  whoFor: `${creatorAudience} Smaller than that? Send your handle anyway, and we’ll tell you honestly if it’s a fit.`,
  noObligation: freeConcept.noObligation,
} as const;

/** "Followers" options on the creator form. */
export const followerBands = ["Under 30k", "30k–100k", "100k–300k", "300k+"];

/** "What do you do?" options on the creator form (pick any). */
export const creatorWork: { value: string }[] = [
  { value: "Brand deals" },
  { value: "Sell courses or presets" },
  { value: "Coaching or calls" },
  { value: "Merch" },
];

/** The steps on /creators: the brand steps, with the payment per package. */
export type CreatorProcessStep = {
  title: string;
  body: string;
  /** The payment moment (a PaymentTerm's `when`); each package shows its own share. */
  when?: string;
};

const [conceptStep, callStep, quoteStep, contentStep, designStep, liveStep] = processSteps;

// TODO(ayan): review the wording.
export const creatorProcessSteps: CreatorProcessStep[] = [
  {
    title: conceptStep.title,
    body: "Send us your handle. If you’re a fit, we design your homepage and media kit, free.",
  },
  { title: callStep.title, body: callStep.body },
  { title: quoteStep.title, body: quoteStep.body },
  {
    title: contentStep.title,
    body: "Pay the first part and send your photos, links and collabs, and anything you sell. The delivery clock starts.",
    when: payStart.when,
  },
  {
    title: designStep.title,
    body: "Review the design on your phone. On Creator Store, the second part is due once you approve it.",
    when: payDesign.when,
  },
  {
    title: liveStep.title,
    body: "Pay the final part. We publish your site and hand over every login.",
    when: payLaunch.when,
  },
];

const [creatorSite, creatorStore] = creatorPackages;

// TODO(ayan): review. Written only from the creator facts in PROGRESS.md.
export const creatorFaq: FaqItem[] = [
  {
    question: "Do I need my own domain?",
    answer: `No, it’s included. We register one like yourname.in in your name, and the first year is part of the package. Renewal from the second year is about ${formatINR(domainRenewal)} a year, at cost. Already have one? We use it.`,
  },
  {
    question: "What happens to my Linktree?",
    answer: "You can let it go. Your site has its own link-in-bio page on your own domain, so the link in your bio points to a page you own.",
  },
  {
    question: "Who owns the site?",
    answer: "You do. The domain, the site, your Razorpay account and every login are in your name. The only thing of ours on it is a small credit in the footer.",
  },
  {
    question: "Can I sell courses later?",
    answer: `Yes. Start with ${creatorSite.name}, and move up to ${creatorStore.name} when you’re ready to sell. We quote the upgrade in writing before any work starts.`,
  },
  {
    question: "What’s the d2a credit?",
    answer: `${creatorCredit} It’s a single line, and it’s in our terms, so you know about it before you start.`,
  },
  {
    question: "I have fewer than 30k followers. Is this for me?",
    answer: "We focus on creators with about 30k to 300k followers. Send your handle anyway: if a site makes sense for you now, we’ll say so, and if it doesn’t yet, we’ll tell you that too.",
  },
];
