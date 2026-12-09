"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { FormError, FormGroup as Group, FormSent, Honeypot } from "@/components/form/FormParts";
import { HandleCheck, tidyHandleInput } from "@/components/form/handle";
import { useFormSubmit } from "@/components/form/useFormSubmit";
import { Choices, Input, Textarea } from "@/components/Input";
import { Reveal } from "@/components/motion";
import { freeConcept, handleErrors, niches, priceRanges } from "@/content/site";
import { HANDLE_INPUT_MAX, INSTAGRAM_PATTERN, cleanHandle, isHandle } from "@/lib/forms";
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
    instagram: cleanHandle(get("instagram")),
    sells: niche === OTHER ? get("nicheOther") : niche,
    price: get("priceRange"),
  };
}

/**
 * The free concept request: three groups of fields, with a live preview card
 * beside them on large screens and above the button on phones.
 */
export function ConceptForm() {
  const { formProps, status, errors } = useFormSubmit();
  const [preview, setPreview] = useState<PreviewValues>(EMPTY_PREVIEW);

  // From the home page's handle box (/concept?instagram=…): fill the handle in.
  // Read here, not with useSearchParams, which would need a Suspense boundary
  // in the static export.
  useEffect(() => {
    const handle = cleanHandle(new URLSearchParams(window.location.search).get("instagram") ?? "");
    if (!isHandle(handle)) return;
    const input = document.querySelector<HTMLInputElement>('form input[name="instagram"]');
    if (!input?.form || input.value) return;
    input.value = handle;
    // As if typed: the form's onInput updates the preview card.
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, []);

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
    // Drops a typed "@", takes the handle out of a pasted link, and checks Instagram's rules.
    const target = event.target;
    if (target instanceof HTMLInputElement && target.name === "instagram") tidyHandleInput(target);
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
              maxLength={HANDLE_INPUT_MAX}
              pattern={INSTAGRAM_PATTERN}
              required
              missing="Please add your brand’s Instagram handle."
              invalid={handleErrors.chars}
              error={errors.instagram}
              after={<HandleCheck handle={preview.instagram} className="pt-1" />}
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
