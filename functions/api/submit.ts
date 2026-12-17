/**
 * POST /api/submit: the Cloudflare Pages Function the site's forms post to.
 *
 * Checks the entry against lib/forms.ts, then at the same time
 *  - saves it to MongoDB (collection "enquiries"), and
 *  - passes it on to the Apps Script (scripts/apps-script.gs), which adds the
 *    Sheet row and emails business@.
 * The visitor sees "sent" if either one kept it (an offer: only if the Apps
 * Script did).
 *
 * Settings (Cloudflare Pages → Settings → Variables and Secrets; locally in
 * .dev.vars): MONGODB_URI, APPS_SCRIPT_URL, and optionally MONGODB_DB.
 * The runtime flags it needs are in wrangler.toml.
 *
 * Same reply as the Apps Script: { ok } as JSON when the form sends
 * format=json (with JS), a small HTML page when the browser posts it itself.
 */
import { MongoClient } from "mongodb";
import { contact, studio } from "../../content/site";
import {
  FORMS,
  HONEYPOT_NAME,
  MAX_LENGTH,
  cleanHandle,
  isFormName,
  isHandle,
  type FieldDef,
  type FormName,
} from "../../lib/forms";

interface Env {
  /** MongoDB Atlas connection string (secret). */
  MONGODB_URI?: string;
  /** Database name. Defaults to "d2a". */
  MONGODB_DB?: string;
  /** The Apps Script web app URL, ending in /exec (secret). */
  APPS_SCRIPT_URL?: string;
}

/** The parts of the Pages Functions context used here. */
type Context = {
  request: Request;
  env: Env;
  waitUntil(promise: Promise<unknown>): void;
};

type Entry = Record<string, string | string[]>;

const COLLECTION = "enquiries";
/** Far more than any real entry; anything bigger isn't one of our forms. */
const MAX_BODY_BYTES = 64 * 1024;
/** Most boxes one checkbox group can send. */
const MAX_VALUES = 20;

export async function onRequestPost({ request, env, waitUntil }: Context): Promise<Response> {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return reply(false, false, 413);
  }

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return reply(false, false, 400);
  }
  const json = data.get("format") === "json";

  // A bot filled the hidden field: say thanks, keep nothing.
  if (text(data.get(HONEYPOT_NAME))) return reply(json, true);

  const form = data.get("form");
  if (!isFormName(form)) return reply(json, false, 400);
  const entry = readEntry(form, data);
  if (!entry) return reply(json, false, 400);

  const [saved, forwarded] = await Promise.allSettled([
    save(env, form, entry, waitUntil),
    forward(env, data, entry),
  ]);
  // Errors go to the Functions log; never the entry itself (it's personal data).
  if (saved.status === "rejected") console.error("MongoDB save failed:", errorText(saved.reason));
  if (forwarded.status === "rejected") console.error("Apps Script failed:", errorText(forwarded.reason));

  const inSheet = forwarded.status === "fulfilled" && forwarded.value;
  // An offer code is shown only once the lead is in the Sheet, which also
  // emails the code: MongoDB alone isn't enough (the visitor would be told
  // "we've sent it" with nothing sent).
  const kept =
    form === "offer" ? inSheet : [saved, forwarded].some((r) => r.status === "fulfilled" && r.value);
  if (!kept && saved.status === "fulfilled" && forwarded.status === "fulfilled") {
    console.error("Neither MONGODB_URI nor APPS_SCRIPT_URL is set: the entry was not kept.");
  }
  return reply(json, kept);
}

/**
 * The form's fields, trimmed and capped; null if a required one is empty.
 * The Instagram handle is cleaned (no "@", out of a pasted link) and must
 * follow Instagram's rules, as the forms check (lib/forms.ts).
 */
function readEntry(form: FormName, data: FormData): Entry | null {
  const fields: Record<string, FieldDef> = FORMS[form];
  const entry: Entry = {};
  for (const [name, def] of Object.entries(fields)) {
    const values = data
      .getAll(name)
      .map((value) => (name === "instagram" ? cleanHandle(text(value)) : text(value)))
      .filter((value) => (name === "instagram" ? isHandle(value) : Boolean(value)))
      .slice(0, def.multiple ? MAX_VALUES : 1);
    if (def.required && values.length === 0) return null;
    // An optional field may be left out; when it's sent, it must fit.
    if (def.pattern && values.length > 0 && !def.pattern.test(values[0])) return null;
    if (def.multiple) entry[name] = values;
    else if (values.length > 0) entry[name] = values[0];
  }
  return entry;
}

/**
 * One connection per entry, as Cloudflare's MongoDB guide does: Workers can't
 * keep a connection open between requests. Fine at form volume (~300 ms).
 * false = not set up; throws if it is set up and fails.
 */
async function save(
  env: Env,
  form: FormName,
  entry: Entry,
  waitUntil: Context["waitUntil"],
): Promise<boolean> {
  if (!env.MONGODB_URI) return false;
  const client = new MongoClient(env.MONGODB_URI, {
    maxPoolSize: 1,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  });
  try {
    await client
      .db(env.MONGODB_DB || "d2a")
      .collection(COLLECTION)
      .insertOne({ form, ...entry, receivedAt: new Date() });
    return true;
  } finally {
    waitUntil(client.close());
  }
}

/**
 * The entry as the browser sent it, with the cleaned handle, for the Apps
 * Script to save and email. false = not set up.
 */
async function forward(env: Env, data: FormData, entry: Entry): Promise<boolean> {
  if (!env.APPS_SCRIPT_URL) return false;
  const body = new URLSearchParams();
  for (const [key, value] of data) {
    if (typeof value === "string") body.append(key, value);
  }
  if (typeof entry.instagram === "string") body.set("instagram", entry.instagram);
  body.set("format", "json");

  const res = await fetch(env.APPS_SCRIPT_URL, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(15000),
  });
  const result: unknown = await res.json().catch(() => null);
  const ok = typeof result === "object" && result !== null && "ok" in result && result.ok === true;
  if (!res.ok || !ok) throw new Error(`answered ${res.status}, ok=${ok}`);
  return true;
}

function reply(json: boolean, ok: boolean, status = ok ? 200 : 500): Response {
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  if (json) return Response.json({ ok }, { status, headers });

  // Sent without JS: the browser shows this page (like the Apps Script's).
  const message = ok
    ? "<p>Thanks. We’ve got your details and will get back to you.</p>"
    : `<p>Sorry, that didn’t send. Please message us on <a href="${contact.whatsapp.urlWithMessage}">WhatsApp</a> or email <a href="mailto:${contact.email}">${contact.email}</a>.</p>`;
  const html =
    `<!doctype html><html lang="en-IN"><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width, initial-scale=1"><title>${studio.name}</title>` +
    `<body style="font-family: system-ui, sans-serif; max-width: 32rem; margin: 4rem auto; padding: 0 1.5rem; line-height: 1.6; background: #F7F3EC; color: #0E0E0E">` +
    `<h1 style="font-size: 1.75rem">${ok ? "Thank you" : "Not sent"}</h1>${message}` +
    `<p><a href="/">Back to ${studio.domain}</a></p></body></html>`;
  return new Response(html, {
    status,
    headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
  });
}

function text(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim().slice(0, MAX_LENGTH) : "";
}

function errorText(reason: unknown): string {
  return reason instanceof Error ? `${reason.name}: ${reason.message}` : String(reason);
}
