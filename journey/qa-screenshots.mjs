#!/usr/bin/env node
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const base = process.argv[2] || "http://127.0.0.1:8765/journey/index.html";
const outDir = "/opt/cursor/artifacts/journey-dd462fd-review";
fs.mkdirSync(outDir, { recursive: true });

const shots = [];
for (let step = 1; step <= 11; step++) {
  for (const view of ["before", "after"]) shots.push({ step, view, name: `step${step}-${view}` });
}
for (const step of [3, 5, 10]) {
  for (const view of ["before", "after"]) {
    if (!shots.find((s) => s.step === step && s.view === view)) continue;
  }
}
shots.push({ step: 6, view: "before", name: "step6-artefact-before", artefact: "summons", extra: true });
shots.push({ step: 6, view: "before", name: "step6-changed-before", changed: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

for (const s of shots.filter((x) => !x.extra)) {
  const url = `${base}?step=${s.step}${s.view === "after" ? "&view=after" : ""}`;
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(outDir, `${s.name}-1440.png`) });
}

await page.setViewportSize({ width: 1280, height: 800 });
for (const step of [3, 5, 10]) {
  for (const view of ["before", "after"]) {
    const url = `${base}?step=${step}${view === "after" ? "&view=after" : ""}`;
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(outDir, `step${step}-${view}-1280.png`) });
  }
}

await page.setViewportSize({ width: 1440, height: 900 });
for (const spec of [
  { step: 5, artefact: "complaint", tag: "step5" },
  { step: 6, artefact: "summons", tag: "step6" },
]) {
  await page.goto(`${base}?step=${spec.step}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1400);
  const btn = page.locator(`.icon-btn[data-artefact="${spec.artefact}"]`).first();
  if (!(await btn.count())) {
    console.warn("no artefact btn", spec);
    continue;
  }
  await btn.click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(outDir, `${spec.tag}-artefact-1440.png`) });
  await page.click("#stage-panel-changed");
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(outDir, `${spec.tag}-changed-overlay-1440.png`) });
  await page.click("#stage-panel-overlay-close");
  await page.waitForTimeout(200);
}

await browser.close();
console.log("Saved to", outDir);