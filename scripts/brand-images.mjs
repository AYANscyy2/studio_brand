/**
 * Puts the brand images in app/ as plain files, so the static export serves
 * them with the right extension and type. (Generated icon.tsx /
 * opengraph-image.tsx routes would be exported without a file extension, and
 * Cloudflare Pages would serve them with the wrong type.)
 *
 *   node scripts/brand-images.mjs
 *
 * Run it again after changing anything here or in the logo kit. It needs the
 * internet: the fonts come from Google Fonts, the same families next/font loads.
 *
 * The favicon is the kit's bare symbol (assets/d2a-logo-kit/symbol/), moon +
 * arrow on a transparent background, no ink tile:
 *   app/favicon.ico            16 + 32 + 48 px   ink moon (for light tabs)
 *   app/icon.svg               ink moon, ivory moon when the browser is dark
 *   app/icon.png               512 px            ink moon
 * From the kit's web/ folder, re-saved as RGBA (iOS needs an opaque tile):
 *   app/apple-icon.png         180 px
 * Draws:
 *   app/opengraph-image.png    1200 × 630   kit wordmark + the home hero line
 *   app/opengraph-image.alt.txt
 *
 * The text in the OG image (hero line and domain) is baked in here; keep it in
 * step with components/home/Hero.tsx and studio.domain in content/site.ts.
 */

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createElement as h } from "react";
import { ImageResponse } from "next/og.js";

const root = join(import.meta.dirname, "..");
const app = (file) => join(root, "app", file);
const kit = join(root, "assets", "d2a-logo-kit");

// Brand tokens (app/globals.css)
const ink = "#0e0e0e";
const ivory = "#f7f3ec";
const wineLight = "#c97a9c"; // wine for text on ink (6.2:1)

const tagline = { lines: ["Your Instagram,", "turned into a"], accent: "store", after: "." };
const TAGLINE_SIZE = 84;
// Baseline fixes, in em of the element's own row (found by eye; re-check after font changes).
const BASELINE = { accent: 0.0 };
const domain = "d2astudio.in";
const alt = `d2a Studio: ${tagline.lines.join(" ")} ${tagline.accent}${tagline.after}`;

/** Fetches a TTF subset (only `text`) of a Google font. Satori can't read woff2. */
async function googleFont(family, axes, text) {
  const url = `https://fonts.googleapis.com/css2?family=${family}:${axes}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(url)).text();
  const faces = [...css.matchAll(/font-style: (\w+);\s*font-weight: (\d+);\s*src: url\(([^)]+)\) format\('truetype'\)/g)];
  if (faces.length === 0) throw new Error(`No TTF in the Google Fonts response for ${family}`);
  return Promise.all(
    faces.map(async ([, style, weight, src]) => ({
      name: family,
      style,
      weight: Number(weight),
      data: await (await fetch(src)).arrayBuffer(),
    })),
  );
}

const fonts = (
  await Promise.all([
    googleFont("Fraunces", "ital,wght@1,300", tagline.accent),
    googleFont("Manrope", "wght@600", domain),
    googleFont("Epilogue", "wght@600", tagline.lines.join("") + tagline.after),
  ])
).flat();

async function png(element, width, height) {
  const response = new ImageResponse(element, { width, height, fonts });
  return Buffer.from(await response.arrayBuffer());
}

/**
 * The kit's wordmark for dark backgrounds, trimmed to the artwork, as a data
 * URL Satori can draw. Drawn at `height` px tall (the file is 389 px tall).
 */
const kitWordmark = await readFile(join(kit, "wordmark", "d2a-wordmark-horizontal-transparent-for-dark-bg.png"));
const WORDMARK = { width: 1026, height: 389, left: 86, top: 80 }; // trim box in the kit file
function wordmark(height) {
  const scale = height / WORDMARK.height;
  return h(
    "div",
    { style: { display: "flex", width: WORDMARK.width * scale, height, overflow: "hidden", position: "relative" } },
    h("img", {
      src: `data:image/png;base64,${kitWordmark.toString("base64")}`,
      width: 1186 * scale,
      height: 536 * scale,
      style: { position: "absolute", left: -WORDMARK.left * scale, top: -WORDMARK.top * scale },
    }),
  );
}

function ogImage() {
  return h(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 88px 80px",
        background: ink,
        color: ivory,
      },
    },
    wordmark(120),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 36 } },
      // Two lines, as in the desktop hero.
      h(
        "div",
        {
          style: {
            display: "flex",
            flexDirection: "column",
            fontFamily: "Epilogue",
            fontWeight: 600,
            fontSize: TAGLINE_SIZE,
            lineHeight: 1.05,
            letterSpacing: -0.04 * TAGLINE_SIZE,
          },
        },
        h("div", { style: { display: "flex" } }, tagline.lines[0]),
        h(
          "div",
          { style: { display: "flex", alignItems: "flex-end" } },
          tagline.lines[1],
          h(
            "span",
            {
              style: {
                fontFamily: "Fraunces",
                fontStyle: "italic",
                fontWeight: 300,
                color: wineLight,
                letterSpacing: 0,
                marginLeft: TAGLINE_SIZE * 0.26,
                marginBottom: TAGLINE_SIZE * BASELINE.accent,
              },
            },
            tagline.accent,
          ),
          // Pull the full stop in past the italic "e"'s overhang.
          h("span", { style: { marginLeft: -TAGLINE_SIZE * 0.08 } }, tagline.after),
        ),
      ),
      h(
        "div",
        { style: { fontFamily: "Manrope", fontWeight: 600, fontSize: 28, color: "rgba(247, 243, 236, 0.7)" } },
        domain,
      ),
    ),
  );
}

/**
 * Re-saves one of the kit's square PNGs as RGBA at `size` px. The kit's files
 * are RGB, and Next's build refuses an .ico whose PNGs aren't RGBA.
 */
async function kitPng(file, size) {
  const data = await readFile(join(kit, "web", file));
  return png(h("img", { src: `data:image/png;base64,${data.toString("base64")}`, width: size, height: size }), size, size);
}

/** A .ico that holds PNGs (every current browser reads these). */
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, data }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size, 0);
    entry.writeUInt8(size, 1);
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
}

/**
 * The kit's symbol paths (symbol/d2a-symbol-for-light-bg.svg) in a square
 * viewBox, transparent. `moon` is the crescent's fill; `dark` adds a
 * prefers-color-scheme rule that turns it ivory on dark browser chrome.
 */
function symbolSvg(moon, dark) {
  const style = dark
    ? `<style>.moon{fill:${moon}}@media (prefers-color-scheme: dark){.moon{fill:#F7F3EC}}</style>`
    : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="12 14 176 176"><title>d2a studio symbol</title>${style}` +
    `<path class="moon" d="M132.4,79.5 A60,60 0 1,0 132.4,180.5 A52,52 0 1,1 132.4,79.5 Z" fill="${moon}"/>` +
    `<rect x="132" y="48" width="16" height="142" fill="#A84D74"/>` +
    `<polygon points="120,54 140,18 160,54" fill="#A84D74"/></svg>`
  );
}

async function symbolPng(size) {
  const src = `data:image/svg+xml;base64,${Buffer.from(symbolSvg("#0E0E0E", false)).toString("base64")}`;
  return png(h("img", { src, width: size, height: size }), size, size);
}

const favicon = ico([
  { size: 16, data: await symbolPng(16) },
  { size: 32, data: await symbolPng(32) },
  { size: 48, data: await symbolPng(48) },
]);

await Promise.all([
  writeFile(app("favicon.ico"), favicon),
  writeFile(app("icon.svg"), symbolSvg("#0E0E0E", true)),
  writeFile(app("icon.png"), await symbolPng(512)),
  writeFile(app("apple-icon.png"), await kitPng("apple-touch-icon.png", 180)),
  writeFile(app("opengraph-image.png"), await png(ogImage(), 1200, 630)),
  writeFile(app("opengraph-image.alt.txt"), alt),
]);

console.log("Wrote app/favicon.ico, icon.svg, icon.png, apple-icon.png, opengraph-image.png and its alt text.");
