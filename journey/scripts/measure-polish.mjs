import { chromium } from "playwright";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const base = process.argv[2] || "http://127.0.0.1:8765/";
const outDir = process.argv[3] || "/opt/cursor/artifacts/journey-story7";
const build = process.argv[4] || "story7";

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ args: ["--incognito"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 780 } });
const rows = [];

for (let step = 1; step <= 10; step++) {
  for (const view of ["before", "after"]) {
    const vq = view === "after" ? "&view=after" : "";
    await page.goto(`${base}?step=${step}${vq}&v=${build}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(700);
    const label = `step-${String(step).padStart(2, "0")}-${view}`;
    await page.screenshot({ path: path.join(outDir, `${label}.png`) });
    const m = await page.evaluate(() => {
      const bar = document.querySelector(".bottom-bar")?.getBoundingClientRect();
      const pickVisible = (sel) => {
        for (const el of document.querySelectorAll(sel)) {
          const st = getComputedStyle(el);
          if (st.display !== "none" && st.visibility !== "hidden" && el.getBoundingClientRect().height > 0) {
            return el;
          }
        }
        return null;
      };
      let contentBottom = 0;
      const charts =
        pickVisible("#story-charts") ||
        pickVisible(".compare-wrap") ||
        pickVisible(".story-scene");
      if (charts) contentBottom = charts.getBoundingClientRect().bottom;
      const gapBottom = bar ? Math.round(bar.top - contentBottom) : null;
      const scene = document.querySelector(".story-scene");
      const sceneBox = scene?.getBoundingClientRect();
      const clipHead = [];
      const onStage = document.querySelector(".app")?.classList.contains("step-stage");
      if (onStage && scene && sceneBox) {
        document.querySelectorAll(".actor:not(.is-hidden) img").forEach((img, i) => {
          const r = img.getBoundingClientRect();
          if (r.top < sceneBox.top + 2) {
            clipHead.push({ who: i === 0 ? "c" : "a", by: Math.round(sceneBox.top + 2 - r.top) });
          }
        });
        document.querySelectorAll(".scene-props .prop-icon").forEach((icon) => {
          const r = icon.getBoundingClientRect();
          if (r.top < sceneBox.top + 2) {
            clipHead.push({ who: "prop", by: Math.round(sceneBox.top + 2 - r.top) });
          }
        });
      }
      const stageChartsEl = document.getElementById("story-charts");
      let chartH = null;
      let paths = null;
      if (stageChartsEl && getComputedStyle(stageChartsEl).display !== "none") {
        chartH = Math.round(stageChartsEl.getBoundingClientRect().height);
        paths = stageChartsEl.querySelectorAll("path").length;
      }
      const compare = document.querySelector(".compare-charts .fr-chart");
      let compareSvgH = compare ? Math.round(compare.getBoundingClientRect().height) : null;
      const actorH = Math.round(
        document.querySelector(".actor:not(.is-hidden) img")?.getBoundingClientRect().height || 0
      );
      const banner = document.querySelector(".intervention-banner");
      const bannerVisible =
        banner &&
        getComputedStyle(banner).visibility !== "hidden" &&
        banner.getBoundingClientRect().height > 4;
      const bannerExtra = bannerVisible
        ? Math.round(banner.getBoundingClientRect().height - banner.scrollHeight)
        : 0;
      return {
        gapBottomPx: gapBottom,
        clipHead,
        chartBandPx: chartH,
        chartPaths: paths,
        compareSvgPx: compareSvgH,
        actorImgPx: actorH,
        bannerPadPx: bannerExtra,
        clippedByBar: gapBottom !== null && gapBottom < 0,
      };
    });
    rows.push({ step, view, label, ...m });
  }
}

await writeFile(path.join(outDir, "measurements.json"), JSON.stringify({ build, rows }, null, 2));
const bad = rows.filter(
  (r) =>
    (r.step >= 2 &&
      r.step <= 9 &&
      (r.gapBottomPx > 22 ||
        r.gapBottomPx < 10 ||
        r.clipHead.length ||
        r.clippedByBar ||
        (r.chartBandPx && r.chartBandPx < 190) ||
        (r.actorImgPx && r.step > 1 && r.actorImgPx < 175 && !(r.step === 4 && r.view === "after")))) ||
    (r.step === 10 && (r.gapBottomPx > 20 || r.gapBottomPx < 10))
);
console.log(
  JSON.stringify(
    {
      outDir,
      build,
      checked: rows.length,
      issues: bad.length,
      table: rows.map((r) => ({
        s: r.step,
        v: r.view[0],
        gap: r.gapBottomPx,
        actor: r.actorImgPx,
        charts: r.chartBandPx,
        clip: r.clipHead.length,
      })),
    },
    null,
    2
  )
);
await browser.close();
process.exit(bad.length ? 1 : 0);