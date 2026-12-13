/**
 * Live label/callout QA: steps 3–10, Before and After.
 * Usage: node journey/scripts/qa-live-labels.mjs [baseUrl] [buildId]
 */
import { chromium } from "playwright";

const base =
  process.argv[2] || "https://shantanubkr.github.io/tdp-systems-map/journey/";
const build = process.argv[3] || "";
const baseUrl = base.endsWith("/") ? base : `${base}/`;

const MIN_LABEL_SCREEN_PX = 12;
const MAX_LABEL_SCREEN_PX = 16;
const MIN_NAME_SCREEN_W_PX = 120;
const MIN_CALLOUT_NUM_GAP_PX = 10;
const MIN_CALLOUT_CALLOUT_GAP_PX = 12;
const MAP_EDGE_FADE_PX = 24;
const MAP_EDGE_PAD_PX = 6;

async function auditPage(page) {
  return page.evaluate(
    ({
      minLabelPx,
      maxLabelPx,
      minNameScreenW,
      minGapPx,
      calloutCalloutGapPx,
      edgeFadePx,
      edgePadPx,
    }) => {
      const issues = [];
      const vp = document.querySelector(".viewport")?.getBoundingClientRect();
      if (!vp) issues.push("no-viewport");

    const isVisible = (el) => {
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") return false;
      if (el.classList.contains("edge-cut-hidden") || el.classList.contains("callout-hidden")) return false;
      const col = el.closest(".stage-col");
      if (col?.classList.contains("col-clipped")) return false;
      const r = el.getBoundingClientRect();
      return r.width > 2 && r.height > 2;
    };

      const worldEl = document.getElementById("world");
      const worldScale = (() => {
        if (!worldEl) return 1;
        const t = getComputedStyle(worldEl).transform;
        if (!t || t === "none") return 1;
        const m = new DOMMatrix(t);
        return Math.hypot(m.a, m.b) || 1;
      })();
      const screenFont = (el) => {
        const fs = parseFloat(getComputedStyle(el).fontSize) || 0;
        return fs * worldScale;
      };

      const appEl = document.getElementById("app");
      const stageFocus = appEl?.classList.contains("step-stage-focus");
      const labelSels = ".stage-name, .intervention-callout, .stage-num";
      const els = [...document.querySelectorAll(labelSels)].filter((el) => {
        if (!isVisible(el)) return false;
        if (!stageFocus && !el.classList.contains("intervention-callout")) return false;
        return true;
      });
      for (const el of els) {
        const sf = screenFont(el);
        if (sf + 0.5 < minLabelPx) {
          issues.push(
            `font-small:${el.className}:${sf.toFixed(1)}px:${(el.textContent || "").slice(0, 36)}`
          );
        }
        if (sf - 0.5 > maxLabelPx) {
          issues.push(
            `font-large:${el.className}:${sf.toFixed(1)}px:${(el.textContent || "").slice(0, 36)}`
          );
        }
        if (el.classList.contains("stage-name")) {
          const nr = el.getBoundingClientRect();
          if (nr.width > 2 && nr.width + 0.5 < minNameScreenW) {
            issues.push(
              `name-narrow:${nr.width.toFixed(0)}px:${(el.textContent || "").slice(0, 24)}`
            );
          }
        }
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

      if (vp) {
        const safeL = vp.left + edgeFadePx + edgePadPx;
        const safeR = vp.right - edgeFadePx - edgePadPx;
        for (const el of document.querySelectorAll(labelSels)) {
          if (!isVisible(el)) continue;
          const r = el.getBoundingClientRect();
          const partial = r.left < safeL - 0.5 || r.right > safeR + 0.5;
          if (partial) {
            issues.push(
              `edge-partial:${el.className}:${(el.textContent || "").slice(0, 24)}`
            );
          }
        }
      }

      const callouts = [...document.querySelectorAll(".intervention-callout")].filter(isVisible);
      for (let i = 0; i < callouts.length; i++) {
        for (let j = i + 1; j < callouts.length; j++) {
          const a = callouts[i];
          const b = callouts[j];
          const colA = a.closest(".stage-col");
          const colB = b.closest(".stage-col");
          if (!colA || !colB || colA === colB) continue;
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          const g = calloutCalloutGapPx;
          if (
            ra.left < rb.right + g &&
            ra.right > rb.left - g &&
            ra.top < rb.bottom + g &&
            ra.bottom > rb.top - g
          ) {
            issues.push(
              `callout-callout-overlap:${(a.textContent || "").slice(0, 18)} x ${(b.textContent || "").slice(0, 18)}`
            );
          }
        }
      }
      if (stageFocus) for (const co of callouts) {
        const col = co.closest(".stage-col");
        const num = col?.querySelector(".stage-num");
        if (!num || !isVisible(num)) continue;
        const cr = co.getBoundingClientRect();
        const nr = num.getBoundingClientRect();
        const gap = nr.top - cr.bottom;
        if (gap + 0.5 < minGapPx) {
          issues.push(`callout-num-gap:${gap.toFixed(1)}px:${(co.textContent || "").slice(0, 24)}`);
        }
        if (
          cr.left < nr.right &&
          cr.right > nr.left &&
          cr.top < nr.bottom &&
          cr.bottom > nr.top
        ) {
          issues.push(`callout-num-overlap:${(co.textContent || "").slice(0, 24)}`);
        }
      }

      const boxes = stageFocus ? els.map((el) => ({ el, r: el.getBoundingClientRect() })) : [];
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i];
          const b = boxes[j];
          if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
          const colA = a.el.closest(".stage-col");
          const colB = b.el.closest(".stage-col");
          if (colA && colB && colA !== colB) continue;
          if (
            colA &&
            colA === colB &&
            ((a.el.classList.contains("stage-name") && b.el.classList.contains("intervention-callout")) ||
              (b.el.classList.contains("stage-name") && a.el.classList.contains("intervention-callout")))
          ) {
            continue;
          }
          const ra = a.r;
          const rb = b.r;
          if (
            ra.left < rb.right &&
            ra.right > rb.left &&
            ra.top < rb.bottom &&
            ra.bottom > rb.top
          ) {
            issues.push(`overlap:${a.el.className} x ${b.el.className}`);
          }
        }
      }

      const strip = document.querySelector(".path-strip");
      if (strip && document.getElementById("app")?.classList.contains("step-stage-focus")) {
        const sr = strip.getBoundingClientRect();
        const lineY = (sr.top + sr.bottom) / 2;
        document.querySelectorAll(".stage-col:not(.col-clipped) .stage-num").forEach((num) => {
          if (!isVisible(num)) return;
          const nr = num.getBoundingClientRect();
          const cy = (nr.top + nr.bottom) / 2;
          const crosses =
            Math.abs(cy - lineY) < 11 &&
            nr.left < sr.right + 40 &&
            nr.right > sr.left - 40;
          if (crosses) {
            issues.push(`line-through-num:${(num.textContent || "").trim()}`);
          }
        });
      }

      const overviewMode =
        appEl?.classList.contains("step-overview") ||
        appEl?.classList.contains("step-compare");
      if (overviewMode) {
        const nameIconGapPx = 8;
        // matches OVERVIEW_GAP_NAME_ICONS_SCREEN (10px) with subpixel tolerance
        document.querySelectorAll(".stage-col").forEach((col) => {
          const name = col.querySelector(".stage-name");
          const icons = col.querySelector(".stage-icons");
          if (!name || !icons) return;
          const nr = name.getBoundingClientRect();
          const ir = icons.getBoundingClientRect();
          if (nr.height < 2 || ir.height < 2) return;
          if (nr.bottom > ir.top - nameIconGapPx + 0.5) {
            issues.push(
              `overview-name-icon-overlap:${(name.textContent || "").slice(0, 28)}`
            );
          }
        });
        const oStrip = document.querySelector(".path-strip");
        if (oStrip) {
          const sr = oStrip.getBoundingClientRect();
          const lineY = (sr.top + sr.bottom) / 2;
          document.querySelectorAll(".stage-name").forEach((name) => {
            const nr = name.getBoundingClientRect();
            if (nr.height < 2) return;
            if (lineY >= nr.top - 1 && lineY <= nr.bottom + 1) {
              issues.push(
                `overview-name-line-through:${(name.textContent || "").slice(0, 28)}`
              );
            }
          });
        }
        const oCallouts = [...document.querySelectorAll(".intervention-callout")].filter(
          isVisible
        );
        for (const co of oCallouts) {
          const col = co.closest(".stage-col");
          const num = col?.querySelector(".stage-num");
          if (!num) continue;
          const cr = co.getBoundingClientRect();
          const nr = num.getBoundingClientRect();
          const gap = nr.top - cr.bottom;
          if (gap + 0.5 < minGapPx) {
            issues.push(
              `overview-callout-num-gap:${gap.toFixed(1)}:${(co.textContent || "").slice(0, 18)}`
            );
          }
          if (
            cr.left < nr.right &&
            cr.right > nr.left &&
            cr.top < nr.bottom &&
            cr.bottom > nr.top
          ) {
            issues.push(
              `overview-callout-num-overlap:${(co.textContent || "").slice(0, 18)}`
            );
          }
        }
        for (let i = 0; i < oCallouts.length; i++) {
          for (let j = i + 1; j < oCallouts.length; j++) {
            const ra = oCallouts[i].getBoundingClientRect();
            const rb = oCallouts[j].getBoundingClientRect();
            const g = calloutCalloutGapPx;
            if (
              ra.left < rb.right + g &&
              ra.right > rb.left - g &&
              ra.top < rb.bottom + g &&
              ra.bottom > rb.top - g
            ) {
              issues.push(`overview-callout-callout-overlap`);
            }
          }
        }
      }

      if (overviewMode) {
        for (const sel of [".intervention-callout", ".sticky-note"]) {
          const nodes =
            sel === ".intervention-callout"
              ? [...document.querySelectorAll(sel)].filter(isVisible)
              : [...document.querySelectorAll(sel)].filter(
                  (el) => getComputedStyle(el).visibility !== "hidden"
                );
          nodes.forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.width < 2 || r.height < 2) return;
            const sf = screenFont(el);
            if (sf + 0.5 < minLabelPx - 1) {
              issues.push(
                `overview-font-small:${sel}:${sf.toFixed(1)}px:${(el.textContent || "").slice(0, 24)}`
              );
            }
          });
        }
      }

      const data = window.JOURNEY_DATA;
      if (stageFocus && data) {
        const col = document.querySelector(".stage-current");
        const si = col ? +col.dataset.stage : -1;
        const view = appEl?.classList.contains("view-after") ? "after" : "before";
        if (si >= 0) {
          ["c", "a"].forEach((which) => {
            const lane =
              which === "c" ? data.complainant.frustration : data.accused.frustration;
            const expected = view === "after" ? lane.after[si] : lane.today[si];
            const marker = document.querySelector(
              `.pin-persona[data-which="${which}"] .fg-marker`
            );
            if (!marker) return;
            const topPct = parseFloat(marker.style.top || "");
            const expectedTop = (1 - expected) * 100;
            if (!Number.isFinite(topPct) || Math.abs(topPct - expectedTop) > 1.5) {
              issues.push(
                `gauge-value:${which}:stage${si}:${view}:exp${expectedTop.toFixed(1)}:got${String(topPct)}`
              );
            }
          });
        }
      }

      const compareMode = appEl?.classList.contains("step-compare");
      const minAnchorGapPx = 12;
      if (compareMode) {
        for (let i = 0; i < 8; i++) {
          for (const which of ["c", "a"]) {
            const beforeDot = document.querySelector(
              `.fr-compare-before-${which}-dot[data-stage="${i}"]`
            );
            const afterDot = document.querySelector(
              `.fr-compare-after-${which}-dot[data-stage="${i}"]`
            );
            if (!beforeDot || !afterDot) continue;
            const br = beforeDot.getBoundingClientRect();
            const ar = afterDot.getBoundingClientRect();
            const dy = Math.abs((br.top + br.bottom) / 2 - (ar.top + ar.bottom) / 2);
            if (i === 0) {
              if (dy > 4) {
                issues.push(`anchor-col1-split:col${i + 1}:${which}:${dy.toFixed(1)}px`);
              }
            } else if (dy + 0.5 < minAnchorGapPx) {
              issues.push(`anchor-same-y:col${i + 1}:${which}:${dy.toFixed(1)}px`);
            }
          }
        }
      }

      const focus = document.querySelector(".stage-current .stage-name");
      return {
        issues,
        focusText: focus?.textContent?.trim() || null,
        focusEllipsis: focus?.textContent?.includes("…") || focus?.textContent?.includes("..."),
      };
    },
    {
      minLabelPx: MIN_LABEL_SCREEN_PX,
      maxLabelPx: MAX_LABEL_SCREEN_PX,
      minNameScreenW: MIN_NAME_SCREEN_W_PX,
      minGapPx: MIN_CALLOUT_NUM_GAP_PX,
      calloutCalloutGapPx: MIN_CALLOUT_CALLOUT_GAP_PX,
      edgeFadePx: MAP_EDGE_FADE_PX,
      edgePadPx: MAP_EDGE_PAD_PX,
    }
  );
}

async function auditFreshLoads(page, vParam) {
  const fresh = [];
  const profiles = [
    { label: "fresh-350ms", wait: 350, waitUntil: "domcontentloaded" },
    { label: "fresh-1200ms", wait: 1200, waitUntil: "domcontentloaded" },
    { label: "nav-next", wait: 800, viaNav: true },
  ];
  for (const prof of profiles) {
    for (const { step, view } of [
      { step: 1, view: "before" },
      { step: 11, view: "before" },
      { step: 4, view: "after" },
      { step: 5, view: "before" },
      { step: 7, view: "after" },
    ]) {
      const viewQ = view === "after" ? "&view=after" : "";
      if (prof.viaNav) {
        await page.goto(`${baseUrl}?step=1${vParam}`, {
          waitUntil: "domcontentloaded",
          timeout: 90000,
        });
        for (let i = 1; i < step; i++) {
          await page.click("#btn-next");
          await page.waitForTimeout(280);
        }
        if (view === "after") {
          await page.click("#view-after");
          await page.waitForTimeout(200);
        }
      } else {
        const url = `${baseUrl}?step=${step}${viewQ}${vParam}`;
        await page.goto(url, { waitUntil: prof.waitUntil, timeout: 90000 });
      }
      await page.waitForTimeout(prof.wait);
      const buildLive = await page.evaluate(() => window.JOURNEY_BUILD);
      const audit = await auditPage(page);
      fresh.push({
        profile: prof.label,
        step,
        view,
        build: buildLive,
        ...audit,
      });
    }
  }
  return fresh;
}

async function visiblePanelPanes(page) {
  return page.evaluate(() => {
    const panes = [...document.querySelectorAll("#panel-body-stack .panel-pane")];
    const visible = panes.filter((el) => parseFloat(getComputedStyle(el).opacity) > 0.02);
    return { total: panes.length, visible: visible.length };
  });
}

async function auditPanelTransition(page, vParam) {
  await page.goto(`${baseUrl}?step=4${vParam}`, {
    waitUntil: "networkidle",
    timeout: 90000,
  });
  await page.waitForTimeout(2000);
  await page.click("#btn-next");
  const issues = [];
  let elapsed = 0;
  for (const target of [30, 70, 110, 160, 220, 300]) {
    await page.waitForTimeout(target - elapsed);
    elapsed = target;
    const { visible, total } = await visiblePanelPanes(page);
    if (visible > 1) {
      issues.push(`panel-multi-visible:t${target}:${visible}/${total}`);
    }
  }
  await page.waitForTimeout(400);
  return { issues, mode: "panel-transition" };
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 780 } });
  const results = [];
  const vParam = build ? `&v=${build}` : "";
  for (const step of [1, 11, ...Array.from({ length: 8 }, (_, i) => i + 3)]) {
    const views = step === 1 || step === 11 ? ["before"] : ["before", "after"];
    for (const view of views) {
      const viewQ = view === "after" ? "&view=after" : "";
      const url = `${baseUrl}?step=${step}${viewQ}${vParam}`;
      await page.goto(url, { waitUntil: "networkidle", timeout: 90000 });
      await page.waitForTimeout(2200);
      const buildLive = await page.evaluate(() => window.JOURNEY_BUILD);
      const audit = await auditPage(page);
      results.push({ step, view, build: buildLive, mode: "settled", ...audit });
    }
  }
  const fresh = await auditFreshLoads(page, vParam);
  const panelTransition = await auditPanelTransition(page, vParam);
  await browser.close();
  const all = [...results, ...fresh, panelTransition];
  const failed = all.filter((r) => r.issues.length > 0 || r.focusEllipsis);
  console.log(
    JSON.stringify({ pass: failed.length === 0, failed: failed.length, results, fresh }, null, 2)
  );
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});