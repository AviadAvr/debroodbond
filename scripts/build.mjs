// Production build: TinaCMS admin + Next.js static export into ./out.
//
// Works around a Windows-only race in Next's `output: 'export'`: it copies
// public/ into out/ with a parallel copy that intermittently throws `EEXIST`.
// We hide public/ during `next build`, then copy it into out/ ourselves.
//
// Without TINA_TOKEN (e.g. a local test build) the admin is built in local
// mode, so the build works before the Tina Cloud project exists.

import { rmSync, existsSync, renameSync, cpSync, copyFileSync } from "node:fs";
import { execSync } from "node:child_process";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });

const PUBLIC = "public";
const HIDDEN = ".public-hidden";

if (!existsSync(PUBLIC) && existsSync(HIDDEN)) renameSync(HIDDEN, PUBLIC);

rmSync("out", { recursive: true, force: true });
rmSync(".next", { recursive: true, force: true });

process.env.TINA_PUBLIC_BASE_PATH = process.env.BASE_PATH || "";
if (process.env.TINA_TOKEN) {
  run("tinacms build --skip-cloud-checks");
} else {
  console.log("TINA_TOKEN not set: building the /admin editor in local mode.");
  run("tinacms build --local --skip-cloud-checks --port 4011 --datalayer-port 9011");
}

let hidden = false;
try {
  renameSync(PUBLIC, HIDDEN);
  hidden = true;
  run("next build");
} finally {
  if (hidden && existsSync(HIDDEN)) renameSync(HIDDEN, PUBLIC);
}

cpSync(PUBLIC, "out", { recursive: true, force: true });

// Cloudflare Pages serves `404.html` for unknown URLs.
if (!existsSync("out/404.html") && existsSync("out/404/index.html")) {
  copyFileSync("out/404/index.html", "out/404.html");
}

console.log("\nBuild succeeded -> ./out");
