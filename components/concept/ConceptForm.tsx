"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/Button";
import { FormError, FormSent, Honeypot } from "@/components/form/FormParts";
import { useFormSubmit } from "@/components/form/useFormSubmit";
import { Choices, Input, Textarea } from "@/components/Input";
import { Reveal } from "@/components/motion";
import { freeConcept, niches, priceRanges } from "@/content/site";
import { ConceptPreview, EMPTY_PREVIEW, type PreviewValues } from "./ConceptPreview";

/** The niche option that opens a "What do you sell?" field. */
const OTHER = "other";

const nicheOptions = [
  ...niches.map((niche) => ({ value: niche, label: niche })),
  { value: OTHER, label: "Something else" },
];
const priceOptions = priceRanges.map((range) => ({ value: range, label: range }));

function readPreview(form: HTMLFormElement): PreviewValues {
  const data = new FormData(form);
  const get = (name: string) => String(data.get(name) ?? "").trim();
  const niche = get("niche");
  return {
    brand: get("brand"),
    instagram: get("instagram").replace(/^@+/, ""),
    sells: niche === OTHER ? get("nicheOther") : niche,
    price: get("priceRange"),
  };
}

/** One numbered block of the form: "1 Your brand", … */
function Group({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  const id = useId();
  return (
    <Reveal>
      <div role="group" aria-labelledby={id} className="flex flex-col gap-6 border-t border-ink/15 pt-6 md:gap-8">
        <h2 id={id} className="flex items-baseline gap-3 text-2xl tracking-[-0.02em] md:text-3xl">
          <span aria-hidden="true" className="text-base font-semibold text-ink/70 tabular-nums">
            {String(step).padStart(2, "0")}
          </span>
          {title}
        </h2>
        {children}
      </div>
    </Reveal>
  );
}

/**
 * The free concept request: three groups of fields, with a live preview card
 * beside them on large screens and above the button on phones.
 */
export function ConceptForm() {
  const { formProps, status, errors } = useFormSubmit();
  const [preview, setPreview] = useState<PreviewValues>(EMPTY_PREVIEW);

  if (status === "sent") {
    return (
      <FormSent title="Thanks. We’ve got your details.">
        <p>
          We’ll look at your brand and reply on WhatsApp. If it’s a good fit, we’ll design your
          concept homepage, free.
        </p>
      </FormSent>
    );
  }

  const onInput = (event: FormEvent<HTMLFormElement>) => {
    // The "@" is already shown before the box; drop a typed or pasted one.
    const target = event.target;
    if (target instanceof HTMLInputElement && target.name === "instagram" && target.value.startsWith("@")) {
      target.value = target.value.replace(/^@+/, "");
    }
    formProps.onInput(event);
    setPreview(readPreview(event.currentTarget));
  };

  return (
    <form
      {...formProps}
      onInput={onInput}
      className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-x-20"
    >
      <input type="hidden" name="form" value="concept" />
      <Honeypot />

      <div className="flex flex-col gap-12 lg:col-start-1">
        <Reveal>
          <p className="max-w-xl text-lg text-ink/75">{freeConcept.whoFor}</p>
        </Reveal>

        <Group step={1} title="Your brand">
          <div className="grid gap-6 md:grid-cols-2">
            <Input
              label="Your name"
              name="name"
              autoComplete="name"
              maxLength={100}
              required
              missing="Please tell us your name."
              error={errors.name}
            />
            <Input
              label="Brand name"
              name="brand"
              autoComplete="organization"
              maxLength={100}
              required
              missing="Please tell us your brand’s name."
              error={errors.brand}
            />
            <Input
              label="Instagram handle"
              name="instagram"
              prefix="@"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={31}
              pattern="@?[A-Za-z0-9._]{1,30}"
              required
              missing="Please add your brand’s Instagram handle."
              invalid="Use only letters, numbers, full stops and underscores."
              error={errors.instagram}
            />
            <Input
              label="Current website"
              name="site"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={200}
              hint="If you have one."
              error={errors.site}
            />
          </div>
        </Group>

        <Group step={2} title="Your products">
          <Choices
            legend="What do you sell?"
            name="niche"
            options={nicheOptions}
            required
            missing="Please pick what you sell."
            error={errors.niche}
            className="group/niche"
          >
            {/* Opens for "Something else", in CSS, so it works without JS too. */}
            <div className="mt-2 hidden group-has-[[value=other]:checked]/niche:block">
              <Input
                label="Tell us what you sell"
                name="nicheOther"
                optional={false}
                maxLength={100}
                error={errors.nicheOther}
              />
            </div>
          </Choices>
          <Choices
            legend="Typical product price"
            name="priceRange"
            options={priceOptions}
            required
            missing="Please pick a price range."
            error={errors.priceRange}
          />
        </Group>

        <Group step={3} title="How to reach you">
          <div className="grid gap-6 md:grid-cols-2">
            <Input
              label="WhatsApp number"
              name="whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={16}
              pattern="\+?[0-9 \-]{10,16}"
              required
              missing="Please add your WhatsApp number."
              invalid="Please check the number: 10 digits, with +91 if you like."
              error={errors.whatsapp}
            />
            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={200}
              invalid="Please check your email address."
              error={errors.email}
            />
          </div>
          <Textarea
            label="Anything else we should know?"
            name="message"
            maxLength={2000}
            error={errors.message}
          />
        </Group>
      </div>

      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="lg:sticky lg:top-[calc(var(--spacing-nav)+2rem)]">
          <ConceptPreview values={preview} />
        </div>
      </div>

      <Reveal className="flex flex-col items-start gap-6 lg:col-start-1">
        {status === "error" && <FormError />}
        <p className="max-w-xl text-ink/75">{freeConcept.noObligation}</p>
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Request my free concept"}
        </Button>
      </Reveal>
    </form>
  );
}
