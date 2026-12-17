/**
 * d2a Studio: form endpoint (Google Apps Script web app).
 *
 * Receives the /concept, /creators and /contact forms, the handle boxes at
 * the top of the home page and /creators, and the first-visit offer popup
 * from d2astudio.in, adds a row to this spreadsheet (one tab per form) and
 * emails the details to the studio. It also sends the person a short branded
 * "we've got it" email (see sendAutoReply), or for the offer, their code (see
 * sendOfferCode). Setup steps are in the README ("Forms").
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
 * Auto-replies go out through Resend (resend.com) from this address, never
 * from the Gmail account that owns the script. d2astudio.in must be verified
 * in Resend, and the API key saved in Project Settings → Script Properties as
 * RESEND_API_KEY (never in this file: the repo is public). Until it is, no
 * auto-reply is sent.
 */
const REPLY_FROM = "business@d2astudio.in";
const REPLY_NAME = "d2a Studio";
const RESEND_URL = "https://api.resend.com/emails";
/** One auto-reply per address in this many seconds (repeat sends, bots). */
const REPLY_GAP_SECONDS = 6 * 60 * 60;
/** Contact links in the auto-reply. Keep in step with content/site.ts (contact, socials). */
const WHATSAPP_URL = "https://wa.me/917749977352";
const INSTAGRAM_HANDLE = "@d2astudio.in";
const INSTAGRAM_URL = "https://instagram.com/d2astudio.in";
/** Brand colours, from app/globals.css. */
const INK = "#0E0E0E";
const IVORY = "#F7F3EC";
const WINE = "#A84D74";
const WINE_LIGHT = "#C97A9C";
/** Same as content/site.ts freeConcept.noObligation. */
const NO_OBLIGATION = "Free: no advance, no card. Like it? We build it. If not, you owe nothing.";

/**
 * The first-visit offer. Keep in step with `offer` in content/site.ts
 * (percent, validDays, codePrefix, codeChars, codeLength, the package names).
 */
const OFFER_PERCENT = 10;
const OFFER_VALID_DAYS = 30;
const OFFER_CODE = /^D2A-FIRST-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}$/;
const OFFER_PACKAGES = "Launch, Store, Signature, Creator Site and Creator Store";
/** Dates in the Offer tab and the code email. */
const TIME_ZONE = "Asia/Kolkata";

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
      // Added after the others so existing columns don't move (sheetFor adds the header).
      ["offerCode", "Offer code"],
    ],
    autoReply: (v) => ({
      subject: "We’ve got your free concept request",
      lines: [
        `We’ve got your free concept request${v.handle ? ` for @${v.handle}` : ""}.`,
        "We’ll look at your Instagram and products, then reply on WhatsApp.",
        "If your brand is a fit, we design your homepage with your own products before you pay anything.",
        NO_OBLIGATION,
      ],
    }),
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
      ["offerCode", "Offer code"],
    ],
    autoReply: (v) => ({
      subject: "We’ve got your free concept request",
      lines: [
        `We’ve got your free creator concept request${v.handle ? ` for @${v.handle}` : ""}.`,
        "We’ll look at your Instagram and your work, then reply on WhatsApp.",
        "If it’s a fit, we design your homepage and media kit before you pay anything.",
        NO_OBLIGATION,
      ],
    }),
  },
  contact: {
    sheet: "Contact",
    subject: (v) => `New message from ${v.name}`,
    fields: [
      ["name", "Name"],
      ["reply", "Email or WhatsApp"],
      ["message", "Message"],
      ["offerCode", "Offer code"],
    ],
    autoReply: () => ({
      subject: "We’ve got your message",
      lines: [
        "We’ve got your message. We’ll read it and reply to this email.",
        "You can also reach us on WhatsApp.",
      ],
    }),
  },
  // The handle boxes at the top of the home page (lane "brand") and /creators
  // (lane "creator"): just the handle. They're then asked for the rest, so the
  // same person may also arrive as a "concept" or "creator" entry. No email
  // address here, so no auto-reply.
  quick: {
    sheet: "Quick",
    subject: (v) =>
      `New handle from ${v.lane === "creator" ? "the creators page" : "the home page"}: @${v.instagram}`,
    fields: [
      ["instagram", "Instagram"],
      ["lane", "From"],
    ],
  },
  // The first-visit offer popup: a handle, an email and the code the browser
  // made. The site shows the code only once this answers ok; the code goes to
  // the visitor by email (sendOfferCode), not as the generic auto-reply.
  offer: {
    sheet: "Offer",
    subject: (v) => `New offer code: @${v.instagram} (${v.code})${v.repeat ? ", repeat" : ""}`,
    fields: [
      ["instagram", "Instagram"],
      ["email", "Email"],
      ["code", "Code"],
      ["expires", "Expires"],
      ["page", "Page"],
      ["shownBy", "Shown by"],
      ["repeat", "Repeat"],
    ],
    check: (v) => OFFER_CODE.test(v.code) && isEmail(v.email) && /^[A-Za-z0-9._]{1,30}$/.test(v.instagram),
    // Under the lock, just before the row is added.
    prepare: (v, sheet) => {
      // Worked out here, not taken from the browser, so a request can't extend it.
      v.expires = Utilities.formatDate(offerExpiry(), TIME_ZONE, "yyyy-MM-dd");
      // Still saved and still sent a code; Ayan decides by hand.
      v.repeat = alreadyClaimed(sheet, v) ? "yes" : "";
    },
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
  if (form.check && !form.check(values)) return reply(json, false);

  // Several people sending at once must not overwrite each other's rows.
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = sheetFor(form);
    if (form.prepare) form.prepare(values, sheet);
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
  try {
    sendAutoReply(form, values);
  } catch (err) {
    console.error(err);
  }
  if (form === FORMS.offer) {
    try {
      sendOfferCode(values);
    } catch (err) {
      console.error(err);
    }
  }

  return reply(json, true);
}

/** Open the script URL in a browser to check the deployment works. */
function doGet() {
  return ContentService.createTextOutput("d2a Studio form endpoint is live.");
}

/**
 * The form's tab, created with a header row the first time. A field added at
 * the end of a form later (e.g. "Offer code") gets its header added too.
 */
function sheetFor(form) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const header = ["Received"].concat(form.fields.map(([, label]) => label));
  let sheet = book.getSheetByName(form.sheet);
  if (!sheet) {
    sheet = book.insertSheet(form.sheet);
    sheet.appendRow(header);
    sheet.setFrozenRows(1);
  } else if (sheet.getLastColumn() < header.length) {
    const from = sheet.getLastColumn() + 1;
    sheet.getRange(1, from, 1, header.length - from + 1).setValues([header.slice(from - 1)]);
  }
  sheet.getRange(1, 1, 1, header.length).setFontWeight("bold");
  return sheet;
}

/** offer.validDays from now. */
function offerExpiry() {
  return new Date(Date.now() + OFFER_VALID_DAYS * 24 * 60 * 60 * 1000);
}

/** true if this Instagram handle or email is already in the Offer tab. */
function alreadyClaimed(sheet, values) {
  const rows = sheet.getDataRange().getValues();
  const header = rows[0] || [];
  const handleCol = header.indexOf("Instagram");
  const emailCol = header.indexOf("Email");
  const handle = String(values.instagram).toLowerCase();
  const email = String(values.email).toLowerCase();
  return rows.slice(1).some(
    (row) =>
      (handleCol >= 0 && String(row[handleCol]).replace(/^'/, "").toLowerCase() === handle) ||
      (emailCol >= 0 && String(row[emailCol]).replace(/^'/, "").toLowerCase() === email),
  );
}

/**
 * The visitor's code, by email. Through Resend from REPLY_FROM when
 * RESEND_API_KEY is set (like the auto-replies), otherwise with MailApp from
 * the account that owns this script. Fixed words apart from the code, the
 * date and a checked handle, so it can't carry someone else's text.
 */
function sendOfferCode(values) {
  const to = values.email;
  if (!isEmail(to) || !OFFER_CODE.test(values.code)) return;

  // One code email per address in REPLY_GAP_SECONDS (repeat sends, bots).
  const cache = CacheService.getScriptCache();
  const key = "offer:" + to.toLowerCase();
  if (cache.get(key)) return;

  const handle = /^[A-Za-z0-9._]{1,30}$/.test(values.instagram || "") ? values.instagram : "";
  const expires = Utilities.formatDate(offerExpiry(), TIME_ZONE, "d MMMM yyyy");
  const subject = `Your d2a code: ${OFFER_PERCENT}% off your first build`;
  const body = [
    "Hi,",
    "",
    `Here’s your code: ${values.code}`,
    "",
    `It takes ${OFFER_PERCENT}% off the package price of your first project with us (${OFFER_PACKAGES}). It’s valid till ${expires}.`,
    "Not with any other offer, and not on extras or the care plan. We take it off on your written quote.",
    "",
    "Start with a free concept: we design your homepage with your own products before you pay anything.",
    `${SITE_URL}/concept${handle ? `?instagram=${encodeURIComponent(handle)}` : ""}`,
    "",
    "See the packages:",
    `${SITE_URL}/pricing`,
    "",
    `Questions? Reply to this email or message us on WhatsApp: ${WHATSAPP_URL}`,
    "",
    "d2a Studio",
    "",
    "You’re getting this because you asked for a code on d2astudio.in. Not you? Just reply and tell us.",
  ].join("\n");

  const apiKey = PropertiesService.getScriptProperties().getProperty("RESEND_API_KEY");
  let sent = false;
  if (apiKey) {
    const response = UrlFetchApp.fetch(RESEND_URL, {
      method: "post",
      contentType: "application/json",
      headers: { Authorization: "Bearer " + apiKey },
      payload: JSON.stringify({
        from: `${REPLY_NAME} <${REPLY_FROM}>`,
        to: [to],
        reply_to: REPLY_FROM,
        subject,
        text: body,
      }),
      muteHttpExceptions: true,
    });
    const status = response.getResponseCode();
    sent = status >= 200 && status < 300;
    if (!sent) console.error(`Offer code not sent through Resend (${status}): ${response.getContentText()}`);
  }
  if (!sent) {
    MailApp.sendEmail({ to, subject, body, name: REPLY_NAME, replyTo: REPLY_FROM });
  }
  cache.put(key, "1", REPLY_GAP_SECONDS);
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

/**
 * The "we've got it" email to the person who sent the form, from REPLY_FROM.
 * Only their first name and a valid handle are used, never their message, so
 * the form can't be used to send someone else's text to a stranger's inbox.
 */
function sendAutoReply(form, values) {
  if (!form.autoReply) return;
  const to = [values.email, values.reply].find(isEmail);
  if (!to) return;

  const apiKey = PropertiesService.getScriptProperties().getProperty("RESEND_API_KEY");
  if (!apiKey) {
    console.warn("No auto-reply sent: add RESEND_API_KEY in Project Settings → Script Properties.");
    return;
  }

  const cache = CacheService.getScriptCache();
  const key = "replied:" + to.toLowerCase();
  if (cache.get(key)) return;

  const handle = /^[A-Za-z0-9._]{1,30}$/.test(values.instagram || "") ? values.instagram : "";
  const message = form.autoReply({ handle });
  const first = firstName(values.name);

  const response = UrlFetchApp.fetch(RESEND_URL, {
    method: "post",
    contentType: "application/json",
    headers: { Authorization: "Bearer " + apiKey },
    payload: JSON.stringify({
      from: `${REPLY_NAME} <${REPLY_FROM}>`,
      to: [to],
      reply_to: REPLY_FROM,
      subject: message.subject,
      text: autoReplyText(message, first),
      html: autoReplyHtml(message, first),
    }),
    muteHttpExceptions: true,
  });
  const status = response.getResponseCode();
  if (status < 200 || status >= 300) {
    console.error(`Auto-reply not sent: Resend answered ${status}: ${response.getContentText()}`);
    return;
  }
  cache.put(key, "1", REPLY_GAP_SECONDS);
}

/** "Priya" from "Priya Sharma"; empty if it doesn't look like a name. */
function firstName(name) {
  const first = String(name || "").trim().split(/\s+/)[0] || "";
  return first.length <= 30 && !/[<>@/:]/.test(first) ? first : "";
}

function autoReplyText(message, first) {
  return [
    first ? `Thanks, ${first}.` : "Thanks.",
    "",
    message.lines.join("\n\n"),
    "",
    `WhatsApp: ${WHATSAPP_URL}`,
    `Instagram: ${INSTAGRAM_HANDLE} (${INSTAGRAM_URL})`,
    `Website: ${SITE_URL}`,
    "",
    "d2a Studio",
    "",
    "You’re getting this because you sent a form on d2astudio.in. Not you? Just reply and tell us.",
  ].join("\n");
}

/**
 * The branded HTML version: tables and inline styles so Gmail, Apple Mail and
 * Outlook all show it the same. The wordmark is text, so it shows even with
 * images off; web fonts don't load in most mail apps, so Georgia stands in
 * for Fraunces and Arial for Epilogue and Manrope.
 */
function autoReplyHtml(message, first) {
  const e = escapeHtml;
  const serif = "Georgia, 'Times New Roman', serif";
  const sans = "Arial, Helvetica, sans-serif";
  const heading = first ? `Thanks, ${e(first)}.` : "Thanks.";
  const body = message.lines
    .map(
      (line) =>
        `<p style="margin:0 0 16px; font-family:${sans}; font-size:16px; line-height:1.6; color:${INK};">${e(line)}</p>`,
    )
    .join("");
  const footerLink = (href, label) =>
    `<a href="${href}" style="color:${IVORY}; text-decoration:underline;">${e(label)}</a>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${e(message.subject)}</title>
</head>
<body style="margin:0; padding:0; background-color:${IVORY};">
<div style="display:none; max-height:0; overflow:hidden; mso-hide:all;">${e(message.lines[0])}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${IVORY};">
  <tr>
    <td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
        <tr>
          <td bgcolor="${INK}" style="background-color:${INK}; padding:28px 32px; border-radius:16px 16px 0 0;">
            <a href="${SITE_URL}" style="text-decoration:none; color:${IVORY};">
              <span style="font-family:${serif}; font-size:34px; line-height:1; color:${IVORY};">d<span style="font-style:italic; color:${WINE};">2</span>a</span>
              <span style="font-family:${sans}; font-size:11px; letter-spacing:4px; color:${IVORY}; padding-left:6px;">STUDIO</span>
            </a>
          </td>
        </tr>
        <tr>
          <td style="background-color:${IVORY}; padding:36px 32px 8px; border-left:1px solid #E2DDD5; border-right:1px solid #E2DDD5;">
            <h1 style="margin:0 0 20px; font-family:${sans}; font-size:28px; line-height:1.2; font-weight:700; color:${INK};">${heading}</h1>
            ${body}
          </td>
        </tr>
        <tr>
          <td style="background-color:${IVORY}; padding:8px 32px 36px; border-left:1px solid #E2DDD5; border-right:1px solid #E2DDD5;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td bgcolor="${WINE}" style="background-color:${WINE}; border-radius:999px;">
                  <a href="${WHATSAPP_URL}" style="display:inline-block; padding:14px 26px; font-family:${sans}; font-size:15px; font-weight:700; line-height:1; color:${IVORY}; text-decoration:none; border-radius:999px;">Message us on WhatsApp</a>
                </td>
              </tr>
            </table>
            <p style="margin:28px 0 0; font-family:${sans}; font-size:16px; line-height:1.6; color:${INK};">d2a Studio</p>
          </td>
        </tr>
        <tr>
          <td bgcolor="${INK}" style="background-color:${INK}; padding:24px 32px; border-radius:0 0 16px 16px; font-family:${sans}; font-size:13px; line-height:1.7; color:${IVORY};">
            ${footerLink("mailto:" + REPLY_FROM, REPLY_FROM)} &nbsp;·&nbsp; ${footerLink(INSTAGRAM_URL, INSTAGRAM_HANDLE)} &nbsp;·&nbsp; ${footerLink(SITE_URL, "d2astudio.in")}
            <div style="padding-top:10px; color:${WINE_LIGHT};">You’re getting this because you sent a form on d2astudio.in. Not you? Just reply and tell us.</div>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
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
