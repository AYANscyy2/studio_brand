"use client";

import Link from "next/link";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent } from "react";
import { buttonClasses } from "@/components/Button";
import { Container } from "@/components/Container";
import { FLOATS_ASIDE_ATTR } from "@/components/layout/floats";
import { Logo } from "@/components/Logo";
import { PRICING_PRESET, RevealText } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { OfferLine } from "@/components/offer/OfferLine";
import { OfferAmount, OfferSwap } from "@/components/offer/OfferSwap";
import { useOffer } from "@/components/offer/useOffer";
import { nav, packages, pricingPage, type Package } from "@/content/site";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { QUOTE_ID, START_QUOTE_ATTR } from "./hooks";
import { PricingReader } from "./PricingReader";
import {
  cares,
  careSentence,
  conceptHref,
  firstChoice,
  price,
  quoteFor,
  strips,
  whatsappHref,
  type CareChoice,
  type Choice,
} from "./quote";

const { quote } = pricingPage;

const subscribe = () => () => {};

type Lenis = ReturnType<typeof useLenis>;

/** Glide to `y`: with Lenis where it runs, else the browser's smooth scroll (a jump under reduced motion). */
function glideTo(lenis: Lenis, y: number) {
  if (lenis) lenis.scrollTo(y);
  else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/** A strip's name; a hyphenated word ("pre-orders") never breaks at its hyphen. */
function StripLabel({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\S+-\S+)/).map((part, i) =>
        i % 2 ? (
          <span key={i} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

const actionClasses = "h-[52px] px-[26px] text-base";

/**
 * "Write your own quote.": pick a package, tear off the extras you want,
 * choose the care plan; the paper adds it up as you go (beside the choices
 * from 1024px, held in the middle of the screen; under them on phones, with
 * a bar showing the total until it's in sight). A real form: radios and
 * checkboxes, and the total is read out when it changes. Nothing is sent:
 * "Send on WhatsApp" writes the quote into a message, "Get a free concept"
 * into the concept form.
 *
 * Every price comes from content/site.ts, and the paper is worked out from
 * the same choices as the total, so they always match. Package prices show
 * 10% off once the offer is claimed (OfferSwap: both are in the HTML, so
 * there's no flash); extras and the care plan keep their price.
 *
 * Without JavaScript the choices can't be changed (they'd no longer match
 * the paper): the page shows the first package's quote, laid out flat. The
 * paper's tilt and the bar: engine.ts quote(), through PricingReader.
 */
export function Quote() {
  const [choice, setChoice] = useState<Choice>(firstChoice);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const saved = useOffer();
  const lenis = useLenis();
  const ref = useRef<HTMLElement>(null);

  const full = quoteFor(choice, false);
  const withOffer = quoteFor(choice, true);
  // What the links write out: what the visitor sees.
  const shown = saved ? withOffer : full;
  const { pkg, lines, from } = full;

  const pick = (id: Package["id"]) => setChoice((c) => ({ ...c, pkg: id }));
  const pickCare = (id: CareChoice) => setChoice((c) => ({ ...c, care: id }));

  // "Start a quote with …" on the rolls: pick that package, glide here and
  // move focus to it. Without JavaScript the link just jumps here.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest(`[${START_QUOTE_ATTR}]`) : null;
      const section = ref.current;
      const id = link?.getAttribute(START_QUOTE_ATTR);
      const chosen = packages.find((p) => p.id === id);
      if (!section || !chosen) return;
      event.preventDefault();
      setChoice((c) => ({ ...c, pkg: chosen.id }));
      section.querySelector<HTMLInputElement>(`input[name="quote-package"][value="${chosen.id}"]`)?.focus({ preventScroll: true });
      glideTo(lenis, section.getBoundingClientRect().top + window.scrollY);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [lenis]);

  /** The strip flies to the paper (on phones, to the bar while it shows), and back when it's put back. */
  const tear = (event: ChangeEvent<HTMLInputElement>, id: string) => {
    const on = event.currentTarget.checked;
    const strip = event.currentTarget.closest<HTMLElement>("[data-strip]");
    const bar = ref.current?.querySelector<HTMLElement>("[data-quote-bar]");
    const barShown = bar && bar.getClientRects().length > 0 && window.getComputedStyle(bar).visibility !== "hidden";
    const to = barShown ? bar : ref.current?.querySelector<HTMLElement>("[data-quote-lines]");
    if (strip && to) {
      const a = strip.getBoundingClientRect();
      const L = to.getBoundingClientRect();
      strip.style.setProperty("--dx", (L.left + 30 - a.left).toFixed(0) + "px");
      strip.style.setProperty("--dy", (L.top + 24 - a.top).toFixed(0) + "px");
    }
    setChoice((c) => ({ ...c, torn: on ? c.torn.concat(id) : c.torn.filter((k) => k !== id) }));
  };

  /** The phone's bar: up to the paper, and focus on it. */
  const see = () => {
    const paper = ref.current?.querySelector<HTMLElement>("[data-quote-paper]");
    if (!paper) return;
    paper.focus({ preventScroll: true });
    glideTo(lenis, paper.getBoundingClientRect().top + window.scrollY - PRICING_PRESET.quote.see);
  };

  const count = lines.length;
  const barLine = `${pkg.name}${count ? ` + ${count} ${count === 1 ? quote.bar.extra : quote.bar.extras}` : ""}${from ? `, ${quote.bar.from}` : ""}`;
  const total = <OfferSwap id={pkg.id} full={formatINR(full.total)} offer={formatINR(withOffer.total)} />;

  return (
    <section
      ref={ref}
      id={QUOTE_ID}
      tabIndex={-1}
      aria-labelledby="quote-title"
      {...{ [FLOATS_ASIDE_ATTR]: "" }}
      className="quote-section outline-none"
    >
      <PricingReader part="quote" measureOn="[data-quote-side]">
        <span aria-hidden="true" data-vh className="pricing-vh" />
        <div aria-hidden="true" className="quote-glow" />
        <Container className="relative">
          <div className="quote-grid">
            {/* The choices, over the paper: a torn strip flies across it. */}
            <div className="relative z-2">
              <RevealText as="h2" id="quote-title" className="quote-title">
                {quote.title.lines[0]}
                <br className="lg:hidden" /> {quote.title.lines[1]}{" "}
                {/* The last of the page's three Fraunces words (one per part). */}
                <span className="font-serif font-light tracking-[-0.03em] italic">{quote.title.accent}</span>
              </RevealText>

              <div role="radiogroup" aria-labelledby="quote-title" className="quote-options">
                {packages.map((p) => {
                  const on = choice.pkg === p.id;
                  return (
                    <label key={p.id} data-on={on || undefined} className="quote-option">
                      <input
                        type="radio"
                        name="quote-package"
                        value={p.id}
                        checked={on}
                        disabled={!ready}
                        onChange={() => pick(p.id)}
                        className="quote-input sr-only"
                      />
                      <span aria-hidden="true" className="quote-ring" />
                      <span className="min-w-0 flex-1">
                        <span className="quote-name">{p.name}</span>
                        <span className="quote-for">
                          {quote.who} {p.who}.
                        </span>
                      </span>
                      <span className={cn("quote-price", p.id === "signature" && "quote-gold")}>
                        {p.priceFrom && "from "}
                        <OfferAmount id={p.id} price={p.price} />
                      </span>
                      <span aria-hidden="true" className="quote-focus" />
                    </label>
                  );
                })}
              </div>

              <h3 id="quote-extras-title" className="quote-h3">
                {quote.extras.title[0]}
                <br className="lg:hidden" /> {quote.extras.title[1]}
              </h3>
              <div role="group" aria-labelledby="quote-extras-title" className="quote-strips">
                {strips.map((strip) => {
                  const on = choice.torn.includes(strip.id);
                  return (
                    <label key={strip.id} data-strip data-on={on || undefined} className="quote-strip">
                      <input
                        type="checkbox"
                        name="quote-extras"
                        value={strip.id}
                        checked={on}
                        disabled={!ready}
                        onChange={(event) => tear(event, strip.id)}
                        className="quote-input sr-only"
                      />
                      {/* What's left where it was torn off. */}
                      <span aria-hidden="true" className="quote-hole">
                        <span>{quote.extras.torn}</span>
                        <b>{quote.extras.putBack}</b>
                      </span>
                      <span className="quote-flap">
                        <span>
                          <StripLabel text={strip.label} />
                        </span>
                        <b>{price(strip.price, strip.priceFrom)}</b>
                      </span>
                      <span aria-hidden="true" className="quote-focus" />
                    </label>
                  );
                })}
              </div>

              <h3 id="quote-care-title" className="quote-h3">
                {quote.care.title}
              </h3>
              <div role="radiogroup" aria-labelledby="quote-care-title" className="quote-cares">
                {cares.map((care) => {
                  const on = choice.care === care.id;
                  return (
                    <label key={care.id} data-on={on || undefined} className="quote-care">
                      <input
                        type="radio"
                        name="quote-care"
                        value={care.id}
                        checked={on}
                        disabled={!ready}
                        onChange={() => pickCare(care.id)}
                        className="quote-input sr-only"
                      />
                      <span className="quote-care-big">{care.amount === null ? quote.care.none.title : formatINR(care.amount)}</span>
                      <span className="quote-care-note">{care.unit}</span>
                      <span aria-hidden="true" className="quote-focus" />
                    </label>
                  );
                })}
              </div>
              <p className="quote-care-body">{quote.care.body}</p>

              {/* Phones: the total, until the paper is in sight. */}
              <div data-quote-bar suppressHydrationWarning className="quote-bar">
                <p>
                  <span className="quote-bar-line">{barLine}</span>
                  <span className="quote-bar-total">{total}</span>
                </p>
                <button type="button" onClick={see} className="quote-bar-see">
                  {quote.bar.see}
                </button>
              </div>
            </div>

            <div data-quote-side className="quote-side">
              <div data-quote-paper tabIndex={-1} suppressHydrationWarning className="quote-paper">
                <div className="flex items-end justify-between gap-4">
                  <Logo tone="ink" className="quote-logo p-0" />
                  <span className="text-[15px] font-semibold">{quote.paper.valid}</span>
                </div>
                <div data-quote-lines className="quote-lines">
                  <p className="quote-ln text-[18px]">
                    <span className="font-semibold">
                      {pkg.name} {quote.paper.package}
                    </span>
                    <b>
                      {pkg.priceFrom && "from "}
                      <OfferAmount id={pkg.id} price={pkg.price} />
                    </b>
                  </p>
                  {lines.map((strip) => (
                    <p key={strip.id} className="quote-ln">
                      <span>
                        {strip.label}
                        {strip.note && `. ${strip.note}`}
                      </span>
                      <b>{price(strip.price, strip.priceFrom)}</b>
                    </p>
                  ))}
                </div>
                {/* Read out when it changes. */}
                <p aria-live="polite" aria-atomic="true" className="quote-total">
                  <span className="quote-total-word">{from ? quote.paper.totalFrom : quote.paper.total}</span>
                  <span className="quote-tot">{total}</span>
                </p>
                <OfferLine id={pkg.id} className="text-right text-wine" />
                <p className="quote-note">{from ? quote.paper.notFinal : quote.paper.final}</p>
                <dl className="quote-pay">
                  {full.payments.map((part, i) => (
                    <div key={part.when} className="quote-ln">
                      <dt>
                        {part.percent}% {quote.paper.pay[i]}
                      </dt>
                      <dd>
                        <OfferSwap
                          id={pkg.id}
                          full={formatINR(part.amount)}
                          offer={formatINR(withOffer.payments[i].amount)}
                        />
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="quote-terms">
                  {quote.paper.ready.before} <b>{pkg.timeline}</b>
                  {quote.paper.ready.after} {quote.paper.fixes.before}{" "}
                  <b>
                    {pkg.fixDays} {quote.paper.fixes.days}
                    {pkg.priorityFixes && quote.paper.fixes.priority}
                  </b>
                  . {careSentence(full)}
                </p>
              </div>
              <div className="quote-actions">
                <Link href={conceptHref(shown)} className={buttonClasses({ variant: "primary", tone: "ivory", className: actionClasses })}>
                  {nav.cta.label}
                </Link>
                <a
                  href={whatsappHref(shown)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({ variant: "secondary", tone: "ivory", className: actionClasses })}
                >
                  {quote.whatsapp}
                </a>
              </div>
            </div>
          </div>
        </Container>
      </PricingReader>
    </section>
  );
}
