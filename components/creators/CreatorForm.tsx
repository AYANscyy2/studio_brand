"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { FormError, FormGroup, FormSent, Honeypot } from "@/components/form/FormParts";
import { HandleCheck, tidyHandleInput } from "@/components/form/handle";
import { useFormSubmit } from "@/components/form/useFormSubmit";
import { Choices, Input, Textarea } from "@/components/Input";
import { Reveal } from "@/components/motion";
import { creatorConcept, creatorWork, followerBands, handleErrors } from "@/content/site";
import { HANDLE_INPUT_MAX, INSTAGRAM_PATTERN, cleanHandle } from "@/lib/forms";
import {
  CreatorPreview,
  EMPTY_CREATOR_PREVIEW,
  type CreatorPreviewValues,
} from "./CreatorPreview";

/** The "What do you do?" option that opens a field for their own words. */
const OTHER = "other";

const workOptions = [
  ...creatorWork.map((work) => ({ value: work.value, label: work.value })),
  { value: OTHER, label: "Something else" },
];
const bandOptions = followerBands.map((band) => ({ value: band, label: band }));

/** "https://www.YourName.in/" → "yourname.in" */
function cleanDomain(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
}

function readPreview(form: HTMLFormElement): CreatorPreviewValues {
  const data = new FormData(form);
  const get = (name: string) => String(data.get(name) ?? "").trim();
  const picked = data.getAll("work").map(String);
  return {
    name: get("name"),
    instagram: cleanHandle(get("instagram")),
    domain: cleanDomain(get("domain")),
    links: creatorWork.filter((work) => picked.includes(work.value)).map((work) => work.link),
  };
}

/**
 * The free concept request for creators (/creators#creator-concept): the
 * /concept layout, with a sketched creator homepage beside it on large
 * screens and above the button on phones. Field names match
 * FORMS.creator in scripts/apps-script.gs.
 */
export function CreatorForm() {
  const { formProps, status, errors } = useFormSubmit();
  const [preview, setPreview] = useState<CreatorPreviewValues>(EMPTY_CREATOR_PREVIEW);

  if (status === "sent") {
    return (
      <FormSent title="Thanks. We’ve got your details.">
        {/* TODO(ayan): review. */}
        <p>
          We’ll look at your profile and reply on WhatsApp. If it’s a good fit, we’ll design your
          homepage and media kit, free.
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
      <input type="hidden" name="form" value="creator" />
      <Honeypot />

      <div className="flex flex-col gap-12 lg:col-start-1">
        <Reveal>
          <p className="max-w-xl text-lg text-ink/75">{creatorConcept.whoFor}</p>
        </Reveal>

        <FormGroup step={1} title="About you" headingAs="h3">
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
              missing="Please add your Instagram handle."
              invalid={handleErrors.chars}
              error={errors.instagram}
              after={<HandleCheck handle={preview.instagram} className="pt-1" />}
            />
          </div>
          <Choices
            legend="Followers"
            name="followers"
            options={bandOptions}
            required
            missing="Please pick your follower count."
            error={errors.followers}
          />
        </FormGroup>

        <FormGroup step={2} title="Your work" headingAs="h3">
          <Choices
            legend="What do you do? Pick any."
            name="work"
            options={workOptions}
            multiple
            required
            missing="Please pick at least one."
            error={errors.work}
            className="group/work"
          >
            {/* Opens for "Something else", in CSS, so it works without JS too. */}
            <div className="mt-2 hidden group-has-[[value=other]:checked]/work:block">
              <Input
                label="Tell us what you do"
                name="workOther"
                optional={false}
                maxLength={100}
                error={errors.workOther}
              />
            </div>
          </Choices>
          <Input
            label="Domain you’d like"
            name="domain"
            placeholder="yourname.in"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={100}
            hint="Don’t have one yet? It’s included."
            error={errors.domain}
          />
        </FormGroup>

        <FormGroup step={3} title="How to reach you" headingAs="h3">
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
        </FormGroup>
      </div>

      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="lg:sticky lg:top-[calc(var(--spacing-nav)+2rem)]">
          <CreatorPreview values={preview} />
        </div>
      </div>

      <Reveal className="flex flex-col items-start gap-6 lg:col-start-1">
        {status === "error" && <FormError />}
        <p className="max-w-xl text-ink/75">{creatorConcept.noObligation}</p>
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Request my free concept"}
        </Button>
      </Reveal>
    </form>
  );
}
