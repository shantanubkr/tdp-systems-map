/**
 * Live label/callout QA: steps 3–10, Before and After.
 * Usage: node journey/scripts/qa-live-labels.mjs [baseUrl] [buildId]
 */
import { chromium } from "playwright";

const base =
  process.argv[2] || "https://shantanubkr.github.io/tdp-systems-map/journey/";
const build = process.argv[3] || "";
const baseUrl = base.endsWith("/") ? base : `${base}/`;

function intersects(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

async function auditPage(page) {
  return page.evaluate(() => {
    const issues = [];
    const sel = ".stage-name, .intervention-callout";
    const els = [...document.querySelectorAll(sel)].filter((el) => {
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") return false;
      const r = el.getBoundingClientRect();
      return r.width > 2 && r.height > 2;
    });
    for (const el of els) {
      const cs = getComputedStyle(el);
      if (cs.textOverflow === "ellipsis") {
        issues.push(`ellipsis:${el.className}:${(el.textContent || "").slice(0, 32)}`);
      }
      if (el.scrollWidth > el.clientWidth + 1) {
        issues.push(
          `overflow:${el.className}:${el.scrollWidth}>${el.clientWidth}:${(el.textContent || "").slice(0, 40)}`
        );
      }
      if (el.classList.contains("stage-name")) {
        const t = (el.textContent || "").trim();
        if (/\.\.\.|…/.test(t)) issues.push(`name-ellipsis:${t.slice(0, 60)}`);
      }
    }
    const boxes = els.map((el) => ({ el, r: el.getBoundingClientRect() }));
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const ra = a.r;
        const rb = b.r;
        if (
          ra.left < rb.right &&
          ra.right > rb.left &&
          ra.top < rb.bottom &&
          ra.bottom > rb.top
        ) {
          issues.push(
            `overlap:${a.el.className} x ${b.el.className}`
          );
        }
      }
    }
    const focus = document.querySelector(".stage-current .stage-name");
    return {
      issues,
      focusText: focus?.textContent?.trim() || null,
      focusEllipsis: focus?.textContent?.includes("…") || focus?.textContent?.includes("..."),
    };
  });
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 780 } });
  const results = [];
  const vParam = build ? `&v=${build}` : "";
  for (let step = 3; step <= 10; step++) {
    for (const view of ["before", "after"]) {
      const viewQ = view === "after" ? "&view=after" : "";
      const url = `${baseUrl}?step=${step}${viewQ}${vParam}`;
      await page.goto(url, { waitUntil: "networkidle", timeout: 90000 });
      await page.waitForTimeout(2200);
      const buildLive = await page.evaluate(() => window.JOURNEY_BUILD);
      const audit = await auditPage(page);
      results.push({ step, view, build: buildLive, ...audit });
    }
  }
  await browser.close();
  const failed = results.filter((r) => r.issues.length > 0 || r.focusEllipsis);
  console.log(JSON.stringify({ pass: failed.length === 0, failed: failed.length, results }, null, 2));
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});