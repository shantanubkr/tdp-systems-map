/**
 * Live label/callout QA: steps 3–10, Before and After.
 * Usage: node journey/scripts/qa-live-labels.mjs [baseUrl] [buildId]
 */
import { chromium } from "playwright";

const base =
  process.argv[2] || "https://shantanubkr.github.io/tdp-systems-map/journey/";
const build = process.argv[3] || "";
const baseUrl = base.endsWith("/") ? base : `${base}/`;

const MIN_LABEL_SCREEN_PX = 13;
const MAX_LABEL_SCREEN_PX = 19;
const MAP_FOCUS_LABEL_MAX_PX = 19;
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
        const maxPx =
          el.classList.contains("stage-name") && stageFocus ? MAP_FOCUS_LABEL_MAX_PX : maxLabelPx;
        if (sf - 0.5 > maxPx) {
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
        const mapR = document.querySelector(".map-shift")?.getBoundingClientRect();
        const safeL = (mapR?.left ?? vp.left) + edgeFadePx + edgePadPx;
        const safeR = (mapR?.right ?? vp.right) - edgeFadePx - edgePadPx;
        const focusCol = document.querySelector(".stage-current");
        const focusIdx = focusCol ? +focusCol.dataset.stage : -1;
        for (const el of document.querySelectorAll(labelSels)) {
          if (!isVisible(el)) continue;
          const col = el.closest(".stage-col");
          if (col?.classList.contains("dim") || col?.classList.contains("col-clipped")) continue;
          const si = col ? +col.dataset.stage : -1;
          if (
            stageFocus &&
            focusIdx >= 0 &&
            Number.isFinite(si) &&
            Math.abs(si - focusIdx) <= 2
          ) {
            continue;
          }
          const r = el.getBoundingClientRect();
          const protrude = Math.max(safeL - r.left, r.right - safeR, 0);
          if (protrude > 14) {
            issues.push(
              `edge-partial:${el.className}:${(el.textContent || "").slice(0, 24)}:${protrude.toFixed(0)}px`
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
        if (!col?.classList.contains("stage-current")) continue;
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
          if (!colA?.classList.contains("stage-current")) continue;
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
        appEl?.classList.contains("step-compare") ||
        appEl?.classList.contains("step-before-wide");
      if (overviewMode) {
        const mapNames = [...document.querySelectorAll(".stage-col .stage-name")].filter(
          isVisible
        );
        for (let i = 0; i < mapNames.length; i++) {
          for (let j = i + 1; j < mapNames.length; j++) {
            const a = mapNames[i].getBoundingClientRect();
            const b = mapNames[j].getBoundingClientRect();
            if (
              a.left < b.right &&
              a.right > b.left &&
              a.top < b.bottom &&
              a.bottom > b.top
            ) {
              issues.push(
                `map-label-overlap:${(mapNames[i].textContent || "").slice(0, 14)}x${(mapNames[j].textContent || "").slice(0, 14)}`
              );
            }
          }
        }
        if (vp) {
          const mapR = document.querySelector(".map-shift")?.getBoundingClientRect();
          const safeL = (mapR?.left ?? vp.left) + edgeFadePx + edgePadPx;
          const safeR = (mapR?.right ?? vp.right) - edgeFadePx - edgePadPx;
          for (const name of mapNames) {
            const r = name.getBoundingClientRect();
            const clip = Math.max(safeL - r.left, r.right - safeR, 0);
            if (clip > 2) {
              issues.push(
                `map-label-clip:${(name.textContent || "").slice(0, 20)}:${clip.toFixed(0)}px`
              );
            }
          }
        }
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

      if (stageFocus) {
        const col = document.querySelector(".stage-current");
        const num = col?.querySelector(".stage-num");
        const name = col?.querySelector(".stage-name");
        if (num && name && !num.classList.contains("edge-cut-hidden")) {
          const gap = name.getBoundingClientRect().top - num.getBoundingClientRect().bottom;
          if (gap + 0.5 < 6) {
            issues.push(`num-name-gap:${gap.toFixed(1)}px`);
          }
        }
        if (typeof window.__journeyCameraState === "function") {
          const cam = window.__journeyCameraState();
          if (cam?.k > 0) {
            if (!window.__qaStageCam) window.__qaStageCam = cam;
            else if (
              Math.abs(cam.k - window.__qaStageCam.k) > 0.02 ||
              Math.abs(cam.y - window.__qaStageCam.y) > 1.5
            ) {
              issues.push(
                `stage-cam-ky-drift:k${cam.k.toFixed(3)}:y${cam.y.toFixed(1)}`
              );
            }
          }
        }
        const sketchC = document.querySelector(
          '.pin-persona[data-which="c"] .persona-sketch'
        );
        const sketchA = document.querySelector(
          '.pin-persona[data-which="a"] .persona-sketch'
        );
        if (sketchC && sketchA) {
          const bc = sketchC.getBoundingClientRect();
          const ba = sketchA.getBoundingClientRect();
          const pinKey = `${Math.round(bc.top)}:${Math.round(bc.left)}:${Math.round(ba.top)}:${Math.round(ba.left)}`;
          if (!window.__qaPersonaPinKey) window.__qaPersonaPinKey = pinKey;
          else if (window.__qaPersonaPinKey !== pinKey) {
            issues.push(`persona-pin-moved:${pinKey}`);
          }
        }
      }

      if (stageFocus && vp) {
        const pinC = document.querySelector('.pin-persona[data-which="c"] .persona-sketch');
        const pinA = document.querySelector('.pin-persona[data-which="a"] .persona-sketch');
        const strip = document.querySelector(".path-strip");
        if (pinC && pinA && strip) {
          const cr = pinC.getBoundingClientRect();
          const ar = pinA.getBoundingClientRect();
          const personaMid = (cr.top + cr.bottom + ar.top + ar.bottom) / 4;
          const sr = strip.getBoundingClientRect();
          const stripMid = (sr.top + sr.bottom) / 2;
          if (Math.abs(stripMid - personaMid) > 55) {
            issues.push(
              `strip-off-center:${stripMid.toFixed(0)}:personaMid${personaMid.toFixed(0)}`
            );
          }
        }
        const visNames = [...document.querySelectorAll(".stage-col .stage-name")].filter(
          (el) => {
            if (!isVisible(el)) return false;
            const col = el.closest(".stage-col");
            if (col?.classList.contains("col-clipped")) return false;
            return true;
          }
        );
        if (visNames.length < 3) {
          issues.push(`neighbor-labels-low:${visNames.length}`);
        }
        document.querySelectorAll("#fr-layer .fr-seg.fr-ghost-c, #fr-layer .fr-seg.fr-ghost-a").forEach((seg) => {
          const op = parseFloat(getComputedStyle(seg).opacity);
          if (op > 0.11) issues.push(`ghost-opacity-high:${op.toFixed(2)}`);
        });
        const band = document.getElementById("stage-highlight");
        const focusCol = document.querySelector(".stage-current");
        const fi = focusCol ? +focusCol.dataset.stage : -1;
        if (band && !band.classList.contains("is-hidden") && strip && fi >= 0) {
          const br = band.getBoundingClientRect();
          const sr = strip.getBoundingClientRect();
          const sm = (sr.top + sr.bottom) / 2;
          if (sm < br.top - 4 || sm > br.bottom + 4) {
            issues.push(`highlight-band-gap-at-strip`);
          }
          if (br.height < vp.height * 0.55) {
            issues.push(`highlight-band-short:${br.height.toFixed(0)}`);
          }
        }
        for (let si = 0; si < 8; si++) {
          const dot = document.querySelector(
            `.fr-main-c-dot[data-stage="${si}"], .fr-compare-before-c-dot[data-stage="${si}"]`
          );
          const upper = document.querySelector(
            `#spine-layer .stage-spine[data-stage="${si}"][data-spine-part="upper"]`
          );
          if (!dot || !upper) continue;
          const dr = dot.getBoundingClientRect();
          const y1 = parseFloat(upper.getAttribute("y1"));
          const y2 = parseFloat(upper.getAttribute("y2"));
          if (!Number.isFinite(y1) || !Number.isFinite(y2)) continue;
          const worldEl = document.getElementById("world");
          const mk = worldEl
            ? (() => {
                const t = getComputedStyle(worldEl).transform;
                if (!t || t === "none") return 1;
                return Math.hypot(new DOMMatrix(t).a, new DOMMatrix(t).b) || 1;
              })()
            : 1;
          const worldCy = y1;
          const dotCy = parseFloat(dot.getAttribute("cy"));
          if (Math.abs(worldCy - dotCy) > 3) {
            issues.push(`spine-upper-misaligned:stage${si}`);
          }
          const len = Math.abs(y2 - y1) * mk;
          if (len < 40 && si === fi) issues.push(`spine-fragment:stage${si}:${len.toFixed(0)}`);
        }
      }

      document.querySelectorAll(".jump-chip").forEach((chip, idx) => {
        const r = chip.getBoundingClientRect();
        const shadowPad = 6;
        if (r.top < (vp?.top ?? 0) + shadowPad) {
          issues.push(`jump-chip-top-clip:${idx + 1}`);
        }
      });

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
          await page.waitForTimeout(step >= 5 ? 850 : 450);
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

async function auditStageTransition(page, vParam) {
  await page.goto(`${baseUrl}?step=4${vParam}`, {
    waitUntil: "networkidle",
    timeout: 90000,
  });
  await page.waitForTimeout(2000);
  await page.click("#btn-next");
  const issues = [];
  let elapsed = 0;
  for (const target of [60, 120, 200, 320, 480, 650, 780]) {
    await page.waitForTimeout(target - elapsed);
    elapsed = target;
    const { visible } = await visiblePanelPanes(page);
    if (visible > 1) issues.push(`map-step-panel-multi:t${target}`);
  }
  const snap = () =>
    page.evaluate(() => {
      const cam = window.__journeyCameraState?.() || {};
      const num = document.querySelector(".stage-current .stage-num");
      const strip = document.querySelector(".path-strip");
      return {
        k: cam.k,
        y: cam.y,
        x: cam.x,
        numTop: num ? parseFloat(num.style.top) : null,
        stripY: strip ? parseFloat(strip.getAttribute("y1")) : null,
      };
    });
  await page.waitForTimeout(Math.max(0, 900 - elapsed));
  const atEnd = await snap();
  await page.waitForTimeout(200);
  const afterWait = await snap();
  if (
    atEnd.numTop != null &&
    afterWait.numTop != null &&
    Math.abs(atEnd.numTop - afterWait.numTop) > 0.6
  ) {
    issues.push(`layout-snap:num:${atEnd.numTop}->${afterWait.numTop}`);
  }
  if (
    atEnd.stripY != null &&
    afterWait.stripY != null &&
    Math.abs(atEnd.stripY - afterWait.stripY) > 0.6
  ) {
    issues.push(`layout-snap:strip:${atEnd.stripY}->${afterWait.stripY}`);
  }
  if (
    Math.abs((atEnd.k || 0) - (afterWait.k || 0)) > 0.015 ||
    Math.abs((atEnd.y || 0) - (afterWait.y || 0)) > 1.2
  ) {
    issues.push("cam-snap-after-end");
  }
  return { issues, mode: "stage-map-transition" };
}

async function auditJumpNavViewport(page, vParam, width, height) {
  await page.setViewportSize({ width, height });
  await page.goto(`${baseUrl}?step=5${vParam}`, {
    waitUntil: "networkidle",
    timeout: 90000,
  });
  await page.waitForTimeout(1600);
  const issues = await page.evaluate(() => {
    const out = [];
    const nav = document.querySelector(".jump-nav")?.getBoundingClientRect();
    document.querySelectorAll(".jump-chip").forEach((chip, idx) => {
      const r = chip.getBoundingClientRect();
      const topLimit = (nav?.top ?? 0) - 1;
      if (r.top < topLimit) out.push(`jump-chip-clip:${idx + 1}`);
    });
    return out;
  });
  return { issues, mode: `jump-nav-${width}x${height}` };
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
      await page.evaluate(() => {
        window.__qaStageCam = null;
        window.__qaPersonaPinKey = null;
      });
      await page.waitForTimeout(2200);
      const buildLive = await page.evaluate(() => window.JOURNEY_BUILD);
      const audit = await auditPage(page);
      results.push({ step, view, build: buildLive, mode: "settled", ...audit });
    }
  }
  const fresh = await auditFreshLoads(page, vParam);
  const panelTransition = await auditPanelTransition(page, vParam);
  const stageTransition = await auditStageTransition(page, vParam);
  const jump1440 = await auditJumpNavViewport(page, vParam, 1440, 780);
  const jump1280 = await auditJumpNavViewport(page, vParam, 1280, 720);
  await browser.close();
  const all = [...results, ...fresh, panelTransition, stageTransition, jump1440, jump1280];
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