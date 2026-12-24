/**
 * Makes the wine version of a photo, in the look of the home work wall's
 * posters (public/work/flight/posters/*-wine.*), for the photos that fly past
 * each project in the work flight. The desktop and phone screens and the page
 * shots stay in real colour; only photos go wine.
 *
 *   node scripts/wine-photos.mjs public/work/flight/<project>/photo-<name>.webp …
 *
 * Writes <name>-wine.webp and <name>-wine.avif next to each input. Point the
 * flight at the -wine file in content/site.ts. Keep the real-colour original
 * out of public/ unless something else uses it.
 *
 * How: each photo's brightness is stretched to its own range (0.5% to 99.5%),
 * its edges are softly darkened, then brightness becomes a colour on WINE
 * below, from near-ink to a pale rose. That ramp was measured from all 28
 * real/wine poster pairs on the wall, so the photos match them.
 *
 * sharp comes with Next (it's in node_modules), so this adds no dependency.
 */

import sharp from "sharp";

/** Brightness 0 → 1, evenly spaced. Measured from the wall's posters. */
const WINE = [
  "#0f0b0c", "#150d0f", "#1a1013", "#201216", "#28161b", "#2e191f", "#2f1a20", "#351d24",
  "#371f26", "#3c2129", "#40232c", "#45272f", "#4a2a33", "#4e2c36", "#522f39", "#57323c",
  "#5d3641", "#633b45", "#693f4a", "#70444f", "#774a54", "#7f515a", "#895a62", "#93636a",
  "#9d6d72", "#a9797b", "#b48584", "#c2958f", "#cea399", "#dbb2a5", "#e5c0b0", "#eccbbb",
  "#f7ded0",
].map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));

/** The brightness range kept, as shares of the photo's pixels. */
const LOW = 0.005;
const HIGH = 0.995;
/** How much darker the corners get (centre 1, corners 1 − EDGE). */
const EDGE = 0.3;
/** Same file sizes as the posters' wine files. */
const WEBP = { quality: 80, effort: 6 };
const AVIF = { quality: 56, effort: 6 };

async function toWine(input) {
  const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const light = new Float32Array(width * height);
  for (let j = 0; j < light.length; j++) {
    light[j] = 0.299 * data[j * 3] + 0.587 * data[j * 3 + 1] + 0.114 * data[j * 3 + 2];
  }
  const sorted = Float32Array.from(light).sort();
  const low = sorted[Math.floor(LOW * sorted.length)];
  const high = sorted[Math.min(sorted.length - 1, Math.floor(HIGH * sorted.length))];
  const span = Math.max(1, high - low);

  const out = Buffer.alloc(width * height * 3);
  const last = WINE.length - 1;
  for (let j = 0; j < light.length; j++) {
    const x = (j % width) / width - 0.5;
    const y = Math.floor(j / width) / height - 0.5;
    let t = Math.min(1, Math.max(0, (light[j] - low) / span));
    t *= 1 - EDGE * (x * x + y * y) * 2;
    const f = t * last;
    const k = Math.min(last - 1, Math.floor(f));
    const r = f - k;
    for (let c = 0; c < 3; c++) {
      out[j * 3 + c] = Math.round(WINE[k][c] + (WINE[k + 1][c] - WINE[k][c]) * r);
    }
  }
  return sharp(out, { raw: { width, height, channels: 3 } });
}

const inputs = process.argv.slice(2);
if (!inputs.length) {
  console.error("Usage: node scripts/wine-photos.mjs <photo> …");
  process.exit(1);
}
for (const input of inputs) {
  const base = input.replace(/\.(webp|avif|png|jpe?g)$/i, "");
  const image = await toWine(input);
  const png = await image.png().toBuffer();
  await sharp(png).webp(WEBP).toFile(`${base}-wine.webp`);
  await sharp(png).avif(AVIF).toFile(`${base}-wine.avif`);
  console.log(`${base}-wine.webp, .avif`);
}
