/**
 * Capture verification screenshots for regression review.
 * Usage: node journey/scripts/qa-screenshots-verify.mjs [baseUrl] [buildId]
 */
import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import path from "path";

const base =
  process.argv[2] || "http://127.0.0.1:8765/";
const build = process.argv[3] || "dev";
const baseUrl = base.endsWith("/") ? base : `${base}/`;
const vParam = build ? `&v=${build}` : "";
const outDir = path.join("/opt/cursor/artifacts", `journey-verify-${build}`);

const shots = [
  { step: 1, views: ["before"] },
  { step: 4, views: ["before", "after"] },
  { step: 5, views: ["before", "after"] },
  { step: 8, views: ["before", "after"] },
  { step: 10, views: ["before", "after"] },
  { step: 11, views: ["before"] },
];

async function main() {
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 780 } });
  for (const { step, views } of shots) {
    for (const view of views) {
      const viewQ = view === "after" ? "&view=after" : "";
      await page.goto(`${baseUrl}?step=${step}${viewQ}${vParam}`, {
        waitUntil: "networkidle",
        timeout: 90000,
      });
      await page.waitForTimeout(2200);
      const name = `step-${String(step).padStart(2, "0")}-${view}.png`;
      await page.screenshot({ path: path.join(outDir, name), fullPage: false });
      console.log("wrote", name);
    }
  }
  await browser.close();
  console.log(JSON.stringify({ outDir, build }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});