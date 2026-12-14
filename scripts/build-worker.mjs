/**
 * Bundles the form function (functions/api/submit.ts) into out/_worker.js
 * after `next build`, with this project's Wrangler 4.
 *
 * Why: Cloudflare Pages compiles a functions/ folder with its own Wrangler 3,
 * whose bundler breaks the MongoDB driver's `bson` (it rewrites a class so it
 * refers to itself before it exists: "Cannot read properties of undefined
 * (reading 'resetState')"). A ready-made _worker.js plus `no_bundle = true` in
 * wrangler.toml makes Pages upload our bundle as it is.
 *
 * _routes.json limits the worker to /api/*, so every page, _headers and
 * _redirects are served exactly as before.
 *
 * On Cloudflare's build machine (CF_PAGES is set) the cloned functions/ folder
 * is removed afterwards, so Pages can't also compile it with Wrangler 3.
 * Locally nothing is removed.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { builtinModules } from "node:module";
import { join } from "node:path";

const OUT = "out";
const TMP = join(OUT, ".worker-build");

// Same runtime settings as the Pages project (wrangler.toml).
const toml = readFileSync("wrangler.toml", "utf8");
const date = toml.match(/^compatibility_date\s*=\s*"([^"]+)"/m)?.[1];
const flags = [...(toml.match(/^compatibility_flags\s*=\s*\[([^\]]*)\]/m)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map(
  (m) => m[1],
);
if (!date) throw new Error("build-worker: no compatibility_date in wrangler.toml");

rmSync(TMP, { recursive: true, force: true });
execFileSync(
  join("node_modules", ".bin", "wrangler"),
  [
    "pages",
    "functions",
    "build",
    "functions",
    "--outdir",
    TMP,
    "--output-routes-path",
    join(OUT, "_routes.json"),
    "--compatibility-date",
    date,
    ...flags.flatMap((flag) => ["--compatibility-flags", flag]),
  ],
  { stdio: "inherit", env: { ...process.env, WRANGLER_HIDE_BANNER: "true", WRANGLER_SEND_METRICS: "false" } },
);

const bundle = join(TMP, "index.js");
if (!existsSync(bundle)) throw new Error("build-worker: Wrangler made no index.js");
// One file only: a single-file _worker.js can't carry extra modules.
const extra = readdirSync(TMP).filter((name) => name !== "index.js" && !name.endsWith(".map"));
if (extra.length > 0) throw new Error(`build-worker: unexpected extra modules: ${extra.join(", ")}`);
// Wrangler 4 leaves some Node built-ins as bare imports ("timers"). Pages'
// Wrangler 3 takes those for files and refuses an unbundled _worker.js, so
// give them the "node:" prefix the runtime also accepts.
const builtins = new Set(builtinModules.filter((name) => !name.startsWith("_")));
const code = readFileSync(bundle, "utf8").replace(
  /^((?:import|export)\b[^;\n]*?\bfrom\s*)"([^"]+)"/gm,
  (match, head, spec) => (builtins.has(spec) ? `${head}"node:${spec}"` : match),
);
writeFileSync(join(OUT, "_worker.js"), code);
rmSync(TMP, { recursive: true, force: true });
console.log("build-worker: wrote out/_worker.js and out/_routes.json");

if (process.env.CF_PAGES) {
  rmSync("functions", { recursive: true, force: true });
  console.log("build-worker: removed functions/ on the Pages build machine (bundled above)");
}
