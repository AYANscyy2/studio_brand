/**
 * d2a Studio: form endpoint (Google Apps Script web app).
 *
 * Receives the /concept, /creators and /contact forms and the handle boxes
 * at the top of the home page and /creators from d2astudio.in, adds a row to
 * this spreadsheet (one tab per form) and emails the details to the studio.
 * Setup steps are in the README ("Forms").
 *
 * Entries normally arrive from the site's Cloudflare function
 * (functions/api/submit.ts), which also saves them to MongoDB and sends
 * format=json. The site can also post here directly (NEXT_PUBLIC_FORM_ENDPOINT):
 * URL-encoded fields (e.parameter); with JavaScript it adds format=json and
 * reads { ok: true }; without JavaScript the browser opens this script's
 * reply, so it gets a small "thanks" page instead.
 */

/** Where new enquiries are emailed. */
const NOTIFY_EMAIL = "business@d2astudio.in";
/** Linked from the "thanks" page shown when a form is sent without JavaScript. */
const SITE_URL = "https://d2astudio.in";
/** The hidden field only bots fill in (HONEYPOT_NAME in components/form/useFormSubmit.ts). */
const HONEYPOT = "website";
/** Longest value kept from any field. */
const MAX_LENGTH = 2000;

/**
 * Fields per form, in column order. Keep these in step with the `name`s in
 * components/concept/ConceptForm.tsx, components/creators/CreatorForm.tsx,
 * components/contact/ContactForm.tsx, components/home/HeroLead.tsx and lib/forms.ts. A field sent more than once (ticked
 * checkboxes) is saved as one cell, "a, b".
 */
const FORMS = {
  concept: {
    sheet: "Concept",
    subject: (v) => `New concept request: ${v.brand || v.name} (@${v.instagram})`,
    fields: [
      ["name", "Name"],
      ["brand", "Brand"],
      ["instagram", "Instagram"],
      ["site", "Current website"],
      ["niche", "Sells"],
      ["nicheOther", "Sells (other)"],
      ["priceRange", "Typical price"],
      ["whatsapp", "WhatsApp"],
      ["email", "Email"],
      ["message", "Message"],
    ],
  },
  creator: {
    sheet: "Creators",
    subject: (v) => `New creator concept: @${v.instagram} (${v.followers})`,
    fields: [
      ["name", "Name"],
      ["instagram", "Instagram"],
      ["followers", "Followers"],
      ["work", "Does"],
      ["workOther", "Does (other)"],
      ["domain", "Domain wanted"],
      ["whatsapp", "WhatsApp"],
      ["email", "Email"],
      ["message", "Message"],
    ],
  },
  contact: {
    sheet: "Contact",
    subject: (v) => `New message from ${v.name}`,
    fields: [
      ["name", "Name"],
      ["reply", "Email or WhatsApp"],
      ["message", "Message"],
    ],
  },
  // The handle boxes at the top of the home page (lane "brand") and /creators
  // (lane "creator"): just the handle. They're then asked for the rest, so the
  // same person may also arrive as a "concept" or "creator" entry.
  quick: {
    sheet: "Quick",
    subject: (v) =>
      `New handle from ${v.lane === "creator" ? "the creators page" : "the home page"}: @${v.instagram}`,
    fields: [
      ["instagram", "Instagram"],
      ["lane", "From"],
    ],
  },
};

function doPost(e) {
  const params = (e && e.parameter) || {};
  // e.parameter keeps only the first value of a field; e.parameters has them all.
  const lists = (e && e.parameters) || {};
  const json = params.format === "json";

  // A bot filled the hidden field: say thanks, keep nothing.
  if (params[HONEYPOT]) return reply(json, true);

  const form = FORMS[params.form];
  if (!form) return reply(json, false);

  const values = {};
  form.fields.forEach(([name]) => {
    const list = lists[name];
    values[name] = clean(Array.isArray(list) && list.length > 1 ? list.join(", ") : params[name]);
  });
  if (values.instagram) values.instagram = values.instagram.replace(/^@+/, "");

  // Match lib/forms.ts when the browser submits directly to this endpoint.
  const phone = /^\+?[0-9](?:[ -]*[0-9]){9,14}$/;
  if ("whatsapp" in values && !phone.test(values.whatsapp)) return reply(json, false);
  if ("reply" in values && !isEmail(values.reply) && !phone.test(values.reply)) return reply(json, false);

  // Several people sending at once must not overwrite each other's rows.
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = sheetFor(form);
    sheet.appendRow([new Date()].concat(form.fields.map(([name]) => safeCell(values[name]))));
  } catch (err) {
    console.error(err);
    return reply(json, false);
  } finally {
    lock.releaseLock();
  }

  // The row is saved; a mail problem shouldn't turn that into an error.
  try {
    notify(form, values);
  } catch (err) {
    console.error(err);
  }

  return reply(json, true);
}

/** Open the script URL in a browser to check the deployment works. */
function doGet() {
  return ContentService.createTextOutput("d2a Studio form endpoint is live.");
}

/** The form's tab, created with a header row the first time. */
function sheetFor(form) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(form.sheet);
  if (!sheet) {
    sheet = book.insertSheet(form.sheet);
    sheet.appendRow(["Received"].concat(form.fields.map(([, label]) => label)));
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, form.fields.length + 1).setFontWeight("bold");
  }
  return sheet;
}

function notify(form, values) {
  const lines = form.fields
    .filter(([name]) => values[name])
    .map(([name, label]) => `${label}: ${name === "instagram" ? "@" : ""}${values[name]}`);
  lines.push("", `All enquiries: ${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`);

  const options = {
    to: NOTIFY_EMAIL,
    subject: form.subject(values).replace(/\s+/g, " "),
    body: lines.join("\n"),
    name: "d2a Studio website",
  };
  const replyTo = [values.email, values.reply].find(isEmail);
  if (replyTo) options.replyTo = replyTo;
  MailApp.sendEmail(options);
}

function reply(json, ok) {
  if (json) {
    return ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(
      ContentService.MimeType.JSON,
    );
  }
  const message = ok
    ? "Thanks. We’ve got your details and will get back to you."
    : "Sorry, that didn’t send. Please message us on WhatsApp or email " + NOTIFY_EMAIL + ".";
  return HtmlService.createHtmlOutput(
    `<base target="_top"><meta name="viewport" content="width=device-width, initial-scale=1">` +
      `<div style="font-family: system-ui, sans-serif; max-width: 32rem; margin: 4rem auto; padding: 0 1.5rem; line-height: 1.6">` +
      `<h1 style="font-size: 1.75rem">${ok ? "Thank you" : "Not sent"}</h1>` +
      `<p>${message}</p><p><a href="${SITE_URL}">Back to d2astudio.in</a></p></div>`,
  ).setTitle("d2a Studio");
}

/** A trimmed string of at most MAX_LENGTH characters. */
function clean(value) {
  return String(value == null ? "" : value).trim().slice(0, MAX_LENGTH);
}

/** Sheets runs anything starting with = + - @ as a formula; a leading ' keeps it as text. */
function safeCell(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function isEmail(value) {
  return typeof value === "string" && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value);
}
