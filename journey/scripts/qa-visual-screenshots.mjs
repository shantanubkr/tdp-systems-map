import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import path from "path";

const baseUrl = process.argv[2] || "http://127.0.0.1:8765/";
const build = process.argv[3] || "";
const outDir =
  process.argv[4] || `/opt/cursor/artifacts/journey-visual-${build || "local"}`;
const vParam = build ? `&v=${build}` : "";

const steps = [1, 5, 8, 9, 10];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 780 } });

for (const step of steps) {
  for (const view of ["before", "after"]) {
    const viewQ = view === "after" ? "&view=after" : "";
    await page.goto(`${baseUrl}?step=${step}${viewQ}${vParam}`, {
      waitUntil: "networkidle",
      timeout: 90000,
    });
    await page.waitForTimeout(2800);
    const file = path.join(outDir, `step-${String(step).padStart(2, "0")}-${view}.png`);
    await page.screenshot({ path: file, fullPage: false });
    console.log("wrote", path.basename(file));
  }
}

await browser.close();
console.log(JSON.stringify({ outDir, build }, null, 2));