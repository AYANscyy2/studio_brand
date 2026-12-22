/**
 * Photos for the home "The problem" slider (components/home/ProblemSlider.tsx).
 *
 *   node scripts/problem-images.mjs
 *
 * Downloads each original from Pexels once (free for commercial use, no
 * credit needed) into node_modules/.cache/problem-images/, crops it and
 * writes public/problem/<niche>.webp. Run it again after changing a crop.
 *
 * Crops are shares of the original: left, top, right, bottom. The product
 * sits in the middle of each crop, because the slider's line rests at 50%
 * and cuts through it: keep that if you change one. The grey "feed" side is
 * the same file with a CSS filter, so there's one file per niche.
 *
 * `soften` (optional) is a Gaussian blur radius in px at 864 wide, for a
 * grainy original that won't fit under 120 KB otherwise. At 0.7 it can't be
 * seen at 2× (the photo shows at 432 CSS px) and saves ~90 KB on Fashion.
 *
 * sharp comes with Next (it isn't in package.json).
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const root = join(import.meta.dirname, "..");
const cache = join(root, "node_modules", ".cache", "problem-images");
const out = join(root, "public", "problem");

const WIDTH = 864;
const QUALITY = 78;
const MAX_BYTES = 120 * 1024;

// File names match `photo` in problemExamples (content/site.ts).
const photos = [
  { name: "fashion", id: 28213745, crop: [0.211, 0.182, 0.968, 0.875], soften: 0.7 },
  { name: "jewellery", id: 37601639, crop: [0.156, 0.042, 1, 0.799] },
  { name: "skincare", id: 8054393, crop: [0.154, 0.049, 1, 0.805] },
  { name: "food-bakery", id: 30699756, crop: [0.002, 0.13, 0.88, 0.915] },
  { name: "cafes", id: 35240179, crop: [0.036, 0.206, 0.883, 0.964] },
];

const source = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2000`;

async function original({ id }) {
  const file = join(cache, `${id}.jpeg`);
  if (existsSync(file)) return readFile(file);
  const res = await fetch(source(id));
  if (!res.ok) throw new Error(`Download refused (${res.status}): ${source(id)}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  await writeFile(file, bytes);
  return bytes;
}

await mkdir(cache, { recursive: true });
await mkdir(out, { recursive: true });

let failed = false;
for (const photo of photos) {
  let input;
  try {
    input = await original(photo);
  } catch (error) {
    console.error(error.message);
    failed = true;
    continue;
  }

  const { width, height } = await sharp(input).metadata();
  const [l, t, r, b] = photo.crop;
  const region = {
    left: Math.round(l * width),
    top: Math.round(t * height),
    width: Math.round((r - l) * width),
    height: Math.round((b - t) * height),
  };

  let image = sharp(input).rotate().extract(region).resize({ width: WIDTH });
  if (photo.soften) image = image.blur(photo.soften);
  const webp = await image
    .webp({ quality: QUALITY, effort: 6 })
    .toBuffer({ resolveWithObject: true });

  await writeFile(join(out, `${photo.name}.webp`), webp.data);
  const kb = (webp.data.length / 1024).toFixed(1);
  const warn = webp.data.length > MAX_BYTES ? "  ← over 120 KB" : "";
  console.log(`${photo.name}.webp  ${webp.info.width}×${webp.info.height}  ${kb} KB${warn}`);
}

if (failed) process.exit(1);
