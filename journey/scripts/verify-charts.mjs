import { chromium } from "playwright";

const base = process.argv[2] || "http://127.0.0.1:8765/";
const build = process.argv[3] || "story6";

const browser = await chromium.launch({ args: ["--incognito"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 780 } });
const report = [];

for (let step = 1; step <= 10; step++) {
  for (const view of ["before", "after"]) {
    const vq = view === "after" ? "&view=after" : "";
    await page.goto(`${base}?step=${step}${vq}&v=${build}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const row = await page.evaluate(() => {
      const bar = document.querySelector(".bottom-bar")?.getBoundingClientRect();
      const charts = document.getElementById("story-charts");
      if (!charts || getComputedStyle(charts).display === "none") {
        return { step: null, chartsVisible: "n/a", paths: 0, clipped: false };
      }
      const blocks = [...charts.querySelectorAll(".chart-block")];
      const paths = blocks.reduce((n, b) => n + b.querySelectorAll("path").length, 0);
      let clipped = false;
      let empty = false;
      blocks.forEach((b) => {
        const r = b.getBoundingClientRect();
        const svg = b.querySelector("svg");
        if (!svg) {
          empty = true;
          return;
        }
        const sr = svg.getBoundingClientRect();
        if (sr.height < 40 || paths < 2) empty = true;
        if (bar && r.bottom > bar.top + 2) clipped = true;
        if (sr.bottom > r.bottom + 8) clipped = true;
      });
      const scene = document.querySelector(".story-scene");
      const floor = scene ? scene.querySelector(".scene-floor") : null;
      const path = scene ? scene.querySelector(".scene-path") : null;
      const floorVis = floor && floor.getBoundingClientRect().height > 4;
      const pathVis =
        path &&
        getComputedStyle(path).display !== "none" &&
        path.getBoundingClientRect().height > 2;
      return {
        chartsVisible: true,
        paths,
        empty,
        clipped,
        floorVis,
        pathVis,
      };
    });
    report.push({
      step,
      view,
      ...row,
      ok:
        row.chartsVisible === "n/a"
          ? step === 1 || step === 10
          : !row.empty && !row.clipped && row.paths >= 2,
    });
  }
}

await browser.close();
const stageFails = report.filter((r) => r.step >= 2 && r.step <= 9 && !r.ok);
console.log(JSON.stringify({ report, stageFails: stageFails.length, stageFailsDetail: stageFails }, null, 2));
process.exit(stageFails.length ? 1 : 0);