#!/usr/bin/env node
/**
 * Layout audit for journey tour: overlaps, clipping, min font sizes.
 * Usage: node qa-audit.mjs [baseUrl]
 */
import { chromium } from "playwright";

const base = process.argv[2] || "http://127.0.0.1:8765/journey/index.html";
const MIN_PX = 12;
const STAGE_MIN_PX = 13;

const combos = [];
for (let step = 1; step <= 11; step++) {
  combos.push({ step, view: "before" });
  combos.push({ step, view: "after" });
}

function overlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

async function auditPage(page, { step, view }) {
  const url = `${base}?step=${step}&view=${view === "after" ? "after" : ""}&qa=1`;
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(2200);

  return page.evaluate(
    ({ MIN_PX, STAGE_MIN_PX }) => {
      const issues = [];
      const overlaps = (a, b) =>
        a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      const vp = document.getElementById("viewport")?.getBoundingClientRect();
      const panel = document.getElementById("stage-panel")?.getBoundingClientRect();
      const bar = document.querySelector(".bottom-bar")?.getBoundingClientRect();
      const app = document.getElementById("app");
      const stageFocus = app?.classList.contains("step-stage-focus");

      const world = document.getElementById("world");
      const tr = world ? getComputedStyle(world).transform : "";
      let scale = 1;
      if (tr && tr !== "none") {
        const m = tr.match(/matrix\(([^)]+)\)/);
        if (m) scale = parseFloat(m[1].split(",")[0]) || 1;
      }

      const textSelectors = stageFocus
        ? ".stage-col.stage-current .stage-name, .stage-col.stage-current .stage-num, .stage-col.stage-current .intervention-callout, .jump-chip"
        : ".stage-name, .jump-chip, .compare-legend";

      document.querySelectorAll(textSelectors).forEach((el) => {
        if (getComputedStyle(el).visibility === "hidden" || el.offsetParent === null) return;
        const fs = parseFloat(getComputedStyle(el).fontSize) || 0;
        const inWorld = !!el.closest("#world");
        const screen = inWorld ? fs * scale : fs;
        const min = el.classList.contains("jump-chip") ? MIN_PX : stageFocus ? STAGE_MIN_PX : MIN_PX;
        if (screen < min - 0.5) {
          issues.push(`small-text: ${el.className} ${screen.toFixed(1)}px`);
        }
        if (el.scrollWidth > el.clientWidth + 2) {
          issues.push(`ellipsis: ${el.className}`);
        }
      });

      const blocks = [...document.querySelectorAll(".stage-col:not(.dim) .stage-name, .stage-col:not(.dim) .intervention-callout, .sticky-note")].filter(
        (el) => {
          const r = el.getBoundingClientRect();
          return r.width > 2 && getComputedStyle(el).visibility !== "hidden";
        }
      );

      for (let i = 0; i < blocks.length; i++) {
        for (let j = i + 1; j < blocks.length; j++) {
          const a = blocks[i].getBoundingClientRect();
          const b = blocks[j].getBoundingClientRect();
          if (blocks[i].contains(blocks[j]) || blocks[j].contains(blocks[i])) continue;
          if (overlaps(a, b)) {
            issues.push(`overlap: ${blocks[i].className} x ${blocks[j].className}`);
          }
        }
      }

      if (vp) {
        document.querySelectorAll(".stage-col.stage-current .stage-name").forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.right > vp.right - 2 || r.left < vp.left + 2) {
            issues.push(`map-clip: ${el.textContent?.slice(0, 20)}`);
          }
        });
      }

      const footBtn = document.getElementById("stage-panel-changed");
      if (footBtn && !footBtn.closest(".is-hidden")) {
        const r = footBtn.getBoundingClientRect();
        if (bar && r.bottom > bar.top + 2) issues.push("panel-btn behind bar");
      }

      const ovBody = document.getElementById("stage-panel-overlay-body");
      if (ovBody && !ovBody.closest(".is-hidden")) {
        if (ovBody.scrollHeight > ovBody.clientHeight + 8 && ovBody.scrollTop < ovBody.scrollHeight - ovBody.clientHeight - 20) {
          /* scrollable ok */
        }
        const last = ovBody.lastElementChild;
        if (last) {
          const r = last.getBoundingClientRect();
          const ob = ovBody.getBoundingClientRect();
          if (r.bottom > ob.bottom + 4) issues.push("overlay content clipped");
        }
      }

      return issues;
    },
    { MIN_PX, STAGE_MIN_PX }
  );
}

const browser = await chromium.launch();
const page = await browser.newPage();
const viewports = [
  { w: 1440, h: 900, extra: [] },
  { w: 1280, h: 800, extra: [{ step: 3 }, { step: 5 }, { step: 10 }] },
];

let failures = 0;
for (const vp of viewports) {
  await page.setViewportSize({ width: vp.w, height: vp.h });
  const list = vp.w === 1440 ? combos : combos.filter((c) => [3, 5, 10].includes(c.step));
  for (const c of list) {
    const issues = await auditPage(page, c);
    if (issues.length) {
      failures += issues.length;
      console.log(`${vp.w}x${vp.h} step ${c.step} ${c.view}: ${issues.join("; ")}`);
    }
  }
  for (const c of vp.extra || []) {
    for (const view of ["before", "after"]) {
      const issues = await auditPage(page, { step: c.step, view });
      if (issues.length) {
        failures += issues.length;
        console.log(`${vp.w}x${vp.h} step ${c.step} ${view} (extra): ${issues.join("; ")}`);
      }
    }
  }
}

await browser.close();
console.log(failures ? `FAIL ${failures} issue(s)` : "PASS all audits");
process.exit(failures ? 1 : 0);