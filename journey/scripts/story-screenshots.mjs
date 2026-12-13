import { chromium } from "playwright";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const baseUrl = process.argv[2] || "http://127.0.0.1:8765/";
const outDir = process.argv[3] || "/opt/cursor/artifacts/journey-story4";
const stepCount = parseInt(process.argv[4] || "10", 10);
const build = process.argv[5] || "story4";

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  args: ["--incognito", "--disk-cache-size=1"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 780 } });

const issues = [];
const steps = [];

for (let step = 1; step <= stepCount; step++) {
  for (const view of ["before", "after"]) {
    const vq = view === "after" ? "&view=after" : "";
    await page.goto(`${baseUrl}?step=${step}${vq}&v=${build}`, {
      waitUntil: "networkidle",
      timeout: 60000,
    });
    await page.waitForTimeout(900);
    const label = `step-${String(step).padStart(2, "0")}-${view}`;
    await page.screenshot({ path: path.join(outDir, `${label}.png`) });
    const audit = await page.evaluate(() => {
      const small = [];
      const overlaps = [];
      const chartSpill = [];
      const actorGap = [];

      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
      while (walk.nextNode()) {
        const el = walk.currentNode;
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none") continue;
        const fs = parseFloat(cs.fontSize);
        const t = (el.textContent || "").trim();
        if (t.length > 2 && fs > 0 && fs < 16) {
          small.push({ tag: el.tagName, fs, t: t.slice(0, 40) });
        }
      }

      document.querySelectorAll(".chart-block").forEach((block) => {
        const svg = block.querySelector("svg");
        if (!svg) return;
        const br = block.getBoundingClientRect();
        const sr = svg.getBoundingClientRect();
        if (sr.bottom > br.bottom + 3 || sr.top < br.top - 3) {
          chartSpill.push({
            spill: Math.round(sr.bottom - br.bottom),
            top: Math.round(br.top - sr.top),
          });
        }
      });

      const ac = document.querySelector(".actor-c:not(.is-hidden)");
      const aa = document.querySelector(".actor-a:not(.is-hidden)");
      if (ac && aa) {
        const ra = ac.getBoundingClientRect();
        const rb = aa.getBoundingClientRect();
        const gap = rb.left - ra.right;
        actorGap.push({ gap: Math.round(gap), overlap: gap < 0 });
      }

      const rects = [...document.querySelectorAll(".story-title, .story-lead, .actor:not(.is-hidden), .intervention-banner")].map((el) => ({
        el,
        r: el.getBoundingClientRect(),
      }));
      for (let i = 0; i < rects.length; i++) {
        for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i].r;
          const b = rects[j].r;
          if (a.width < 2 || b.width < 2) continue;
          if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) {
            overlaps.push({
              a: rects[i].el.className,
              b: rects[j].el.className,
            });
          }
        }
      }

      const quoteScroll = [...document.querySelectorAll(".quote-rail, .quote-below")].some(
        (el) => el.scrollHeight > el.clientHeight + 2 && getComputedStyle(el).overflowY !== "visible"
      );

      return {
        small: small.slice(0, 8),
        overlaps: overlaps.slice(0, 6),
        chartSpill,
        actorGap,
        quoteScroll,
      };
    });
    steps.push({ step, view, label });
    const onStage = step >= 2 && step <= 9;
    const actorBad =
      onStage && audit.actorGap.some((g) => g.overlap || (g.gap > 0 && g.gap < 180));
    const bad =
      audit.small.length ||
      audit.overlaps.length ||
      audit.chartSpill.length ||
      actorBad ||
      audit.quoteScroll;
    if (bad) {
      issues.push({ label, ...audit });
    }
  }
}

await writeFile(
  path.join(outDir, "audit.json"),
  JSON.stringify({ steps, issues, build }, null, 2)
);
console.log(JSON.stringify({ outDir, stepCount: steps.length, issues: issues.length }, null, 2));
await browser.close();