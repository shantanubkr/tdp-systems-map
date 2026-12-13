(function () {
  const D = window.JOURNEY_DATA;
  const INK = "#470008";
  const RED = "#75080e";
  const SAGE = "#6d7562";
  const MUTE = "#5b5e29";

  const STAGE_N = 8;
  const COL_W = 300;
  const STAGE_X = Array.from({ length: STAGE_N }, (_, i) => 268 + i * 308);
  const MAP_W = 2700;
  const MAP_TOP = 12;
  const PANEL_INSET = 28;
  const LANE_RAIL_W = 248;
  const FR_PAD = 14;
  const TITLE_SLOT_H = 80;
  const ICON_SLOT_H = 50;
  const STAGE_PANEL_W = 388;
  const NEIGHBOR_PEEK = 0.35;
  const STAGE_GAP = 12;
  const STAGE_NUM_H = 22;

  const bodyTop = MAP_TOP + PANEL_INSET + 2;
  const gap = 12;
  const pathBlock = 336;
  const laneInner = 1000;
  const frLane = Math.round(laneInner * 0.44);
  const pathTop = bodyTop + frLane + gap;
  const iconsSlotTop = pathTop + 58;
  const stripY = iconsSlotTop + ICON_SLOT_H + 8;
  const pathBottom = pathTop + pathBlock;
  const detailTop = stripY + 22;
  const BUILD = window.JOURNEY_BUILD || "";
  function bust(path) {
    return BUILD ? `${path}?v=${BUILD}` : path;
  }

  const STAGE_MIN_SCREEN_PX = 13;
  const MAP_EDGE_FADE_PX = 24;
  const INTERVENTIONS = [
    { stage: 1, lines: ["First Step pack"] },
    {
      stage: 2,
      lines: ["Settlement Companion", "QR response", "Cost of delay sheet"],
      stack: true,
    },
    { stage: 3, lines: ["Mediator or Lok Adalat"] },
    { stage: 4, lines: ["Early settlement"] },
  ];
  const cBand = { top: bodyTop, bottom: pathTop - gap };
  const aBand = { top: pathBottom + gap, bottom: pathBottom + gap + frLane };
  const MAP_H = aBand.bottom + PANEL_INSET + 6;

  const overviewMapBox = { x: 0, y: 0, w: MAP_W, h: MAP_H };

  const PERSONA_CONTENT_GAP_PX = 24;
  const STAGE_FOCUS_BIAS = 0.4;
  const STAGE_PIN_FRAC_C = 0.26;
  const STAGE_PIN_FRAC_A = 0.72;
  const MIN_NUM_NAME_GAP_SCREEN_PX = 6;
  const STAGE_LOCK_REF = 2;
  let stageLockedKyCache = null;
  let stageFocusScreenCx = null;

  function interventionForStage(i) {
    return INTERVENTIONS.find((inv) => inv.stage === i);
  }

  const CALLOUT_STACK_H = 112;
  const CALLOUT_SINGLE_H = 42;
  const CALLOUT_ZONE_H = CALLOUT_STACK_H;
  const GAP_CALLOUT_NUM_SCREEN_PX = 10;
  const GAP_CALLOUT_NUM_LAYOUT_WORLD = 18;
  const CALLOUT_FOCUS_SCREEN_PX = 14;
  const CALLOUT_NEIGH_SCREEN_PX = 12;
  const CALLOUT_GAP_SCREEN_PX = 12;
  const OVERVIEW_LABEL_SCREEN_PX = 12;
  const OVERVIEW_STICKY_SCREEN_PX = 11;
  const STAGE_STICKY_SCREEN_PX = 12;
  const OVERVIEW_GAP_NAME_ICONS_SCREEN = 10;
  const OVERVIEW_TITLE_SLOT_MIN = 58;
  const STRIP_LABEL_MIN_SCREEN_PX = 12;
  const STRIP_FONT_MIN_SCREEN_PX = 13;
  const STRIP_FONT_MAX_SCREEN_PX = 16;
  const MAP_COLUMN_LABEL_SCREEN_PX = 13;
  const MAP_COLUMN_LABEL_FOCUS_SCREEN_PX = 18;
  const STRIP_NAME_MIN_SCREEN_W_PX = 120;
  const FOCUS_NAME_FONT_SCREEN_PX = 15;
  const NEIGH_NAME_FONT_SCREEN_PX = 13;
  const FOCUS_NUM_FONT_SCREEN_PX = 15;
  const NEIGH_NUM_FONT_SCREEN_PX = 12;
  const LAYOUT_ZOOM_READY = 0.18;
  const GAP_NUM_NAME = 6;
  const GAP_NAME_ICONS = 10;
  const GAP_OVERVIEW_NUM_NAME = 30;
  const FOCUS_NAME_SCREEN_MAX_PX = 240;
  const FOCUS_NAME_MAX_LINES = 2;
  const CALLOUT_PAD_PX = 8;

  function calloutHeight(inv, compact) {
    if (!inv) return 0;
    if (inv.stack && compact) return CALLOUT_SINGLE_H;
    return inv.stack ? CALLOUT_STACK_H : CALLOUT_SINGLE_H;
  }

  function stripModeForStep(step) {
    if (step && (step.id === "overview" || step.id === "compare")) return "overview";
    if (step && (step.id === "before-intro" || step.id === "before-journey")) return "overview";
    return "stage";
  }

  function mapColumnShortLabel(i, view) {
    if (view === "after") {
      const after = [
        "Cheque",
        "Notice pack",
        "15 days",
        "Mediator",
        "Settlement",
        "Settled",
        "Settled",
        "Settled",
      ];
      if (after[i]) return after[i];
    }
    return laserStripLabel(i, D.stages[i].name);
  }

  function mapColumnLabelsShowAll(step) {
    if (!step) return false;
    return (
      step.id === "overview" ||
      step.id === "compare" ||
      step.id === "before-intro" ||
      step.id === "before-journey"
    );
  }

  function syncMapColumnLabels(step) {
    if (!step) return;
    const k = Math.max(LAYOUT_ZOOM_READY, camera.getState().k);
    const showAll = mapColumnLabelsShowAll(step);
    const focus = step.stage != null ? step.stage : -1;
    world.querySelectorAll(".stage-col").forEach((col) => {
      const i = +col.dataset.stage;
      const slot = col.querySelector(".title-slot");
      const name = col.querySelector(".stage-name");
      const num = col.querySelector(".stage-num");
      if (!name || !slot) return;
      name.textContent = mapColumnShortLabel(i, viewMode);
      name.style.whiteSpace = "nowrap";
      name.style.wordWrap = "normal";
      name.style.overflowWrap = "normal";
      name.style.maxWidth = "none";
      name.style.minWidth = "0";
      name.style.width = "auto";
      name.style.overflow = "visible";
      name.style.textOverflow = "clip";
      name.style.maxHeight = "none";
      name.style.display = "inline-block";
      const show = showAll || (focus >= 0 && i === focus);
      slot.style.visibility = show ? "visible" : "hidden";
      if (num) num.style.visibility = show ? "visible" : "hidden";
      if (!show) return;
      const screenPx = showAll ? MAP_COLUMN_LABEL_SCREEN_PX : MAP_COLUMN_LABEL_FOCUS_SCREEN_PX;
      name.style.fontSize = `${screenPx / k}px`;
      name.style.removeProperty("min-width");
      name.style.removeProperty("max-width");
    });
  }

  function columnStripForMode(mode) {
    const iconsTop = iconsSlotTop;
    const iconsBottom = iconsTop + ICON_SLOT_H;
    if (mode === "overview") {
      const nameTop = pathTop;
      const iconsTop = pathTop + 58;
      const numTop = nameTop - GAP_OVERVIEW_NUM_NAME - STAGE_NUM_H;
      const calloutZoneTop = numTop - GAP_OVERVIEW_NUM_NAME - CALLOUT_ZONE_H;
      return {
        mode,
        iconsTop,
        nameTop,
        numTop,
        calloutZoneTop,
        iconsBottom: iconsTop + ICON_SLOT_H,
        spineUpperStop: calloutZoneTop - 6,
        spineLowerStart: iconsTop + ICON_SLOT_H + 6,
        gapAboveNum: GAP_OVERVIEW_NUM_NAME,
        titleSlotH: 58,
      };
    }
    const nameTop = iconsTop - GAP_NAME_ICONS - TITLE_SLOT_H;
    const numTop = nameTop - GAP_NUM_NAME - STAGE_NUM_H;
    const calloutZoneTop = numTop - GAP_CALLOUT_NUM_LAYOUT_WORLD - CALLOUT_ZONE_H;
    return {
      mode,
      iconsTop,
      nameTop,
      numTop,
      calloutZoneTop,
      iconsBottom,
      spineUpperStop: calloutZoneTop - 6,
      spineLowerStart: iconsBottom + 6,
      gapAboveNum: GAP_CALLOUT_NUM_LAYOUT_WORLD,
      titleSlotH: TITLE_SLOT_H,
    };
  }

  function stageStackLayout(i, stripOpt) {
    const strip = stripOpt || columnStripForMode("stage");
    const inv = interventionForStage(i);
    const calloutTop =
      inv != null ? strip.numTop - strip.gapAboveNum - calloutHeight(inv) : null;
    const stackTop = calloutTop != null ? calloutTop : strip.calloutZoneTop;
    return {
      inv,
      titleTop: strip.nameTop,
      numTop: strip.numTop,
      calloutTop,
      iconsTop: strip.iconsTop,
      iconsBottom: strip.iconsBottom,
      stackTop,
      spineUpperEnd: stackTop - 4,
      spineLowerStart: strip.spineLowerStart,
    };
  }

  function currentStripYWorld() {
    const pathStrip = world.querySelector(".path-strip");
    if (pathStrip) {
      const y1 = parseFloat(pathStrip.getAttribute("y1"));
      if (Number.isFinite(y1)) return y1;
    }
    return stripY;
  }

  function syncStageFocusLabelOnStripBand(step) {
    if (!app.classList.contains("step-stage-focus") || viewMode !== "after") return;
    if (step?.stage == null || !layoutZoomReady()) return;
    world.querySelectorAll(".title-slot.strip-band-label").forEach((slot) => {
      if (!slot.closest(".stage-col")?.classList.contains("stage-current")) {
        slot.classList.remove("strip-band-label");
      }
    });
    const col = world.querySelector(`.stage-col[data-stage="${step.stage}"]`);
    if (!col) return;
    const slot = col.querySelector(".title-slot");
    const name = col.querySelector(".stage-name");
    const num = col.querySelector(".stage-num");
    if (!slot || !name) return;
    const k = layoutZoomK();
    const yStrip = currentStripYWorld();
    const h = Math.max(
      TITLE_SLOT_H,
      (MAP_COLUMN_LABEL_FOCUS_SCREEN_PX * 1.12 + 12) / k
    );
    const gapW = 6 / k;
    const nameTop = yStrip + gapW;
    slot.style.top = `${nameTop}px`;
    slot.style.height = `${h}px`;
    slot.classList.add("strip-band-label");
    if (num) num.style.top = `${nameTop - GAP_NUM_NAME - STAGE_NUM_H}px`;
  }

  function syncStageStripLayout(step) {
    syncCalloutPresentation(step);
    const strip = columnStripForMode(stripModeForStep(step));
    for (let i = 0; i < STAGE_N; i++) {
      const L = stageStackLayout(i, strip);
      const col = world.querySelector(`.stage-col[data-stage="${i}"]`);
      if (!col) continue;
      const titleSlot = col.querySelector(".title-slot");
      const icons = col.querySelector(".stage-icons");
      const num = col.querySelector(".stage-num");
      const callout = col.querySelector(".intervention-callout");
      if (titleSlot) {
        titleSlot.style.top = `${L.titleTop}px`;
        titleSlot.style.height = `${strip.titleSlotH}px`;
      }
      if (icons) icons.style.top = `${L.iconsTop}px`;
      if (num) num.style.top = `${L.numTop}px`;
      if (callout) callout.style.top = `${L.calloutTop}px`;
    }
  if (layoutZoomReady()) syncMapColumnLabels(step);
  if (stripModeForStep(step) === "stage" && layoutZoomReady()) {
    syncStageStripTypography();
    syncStageNameAndIconBaseline(step, strip);
  } else if (stripModeForStep(step) === "overview" && layoutZoomReady()) {
    syncOverviewStripLayout(step);
  }
  if (stripModeForStep(step) !== "overview") syncInterventionLeaders(strip);
  if (app.classList.contains("step-stage-focus") && layoutZoomReady()) {
    syncCalloutScreenTypography();
    syncCalloutBoxSize();
    enforceCalloutNumGap();
    syncEdgeClipLabels();
    syncStageFocusLabelOnStripBand(step);
  } else {
    syncCalloutBoxSize();
  }
}

  function measureNameBlockHeight(nameEl, maxWorldW, maxLines) {
    if (!nameEl) return TITLE_SLOT_H;
    const prevMax = nameEl.style.maxWidth;
    const prevMaxH = nameEl.style.maxHeight;
    nameEl.style.maxWidth = maxWorldW ? `${maxWorldW}px` : "";
    nameEl.style.maxHeight = "";
    const lineH =
      parseFloat(getComputedStyle(nameEl).lineHeight) ||
      parseFloat(getComputedStyle(nameEl).fontSize) * 1.12;
    const cap = lineH * maxLines;
    const natural = Math.ceil(nameEl.scrollHeight);
    nameEl.style.maxWidth = prevMax;
    nameEl.style.maxHeight = prevMaxH;
    return Math.max(STAGE_NUM_H, Math.min(cap, natural));
  }

  function syncStageNameAndIconBaseline(step, strip) {
    if (!layoutZoomReady()) return;
    if (step && (step.stage != null || mapColumnLabelsShowAll(step))) return;
    const k = layoutZoomK();
    syncStageStripTypography();
    const nameMinWorldW = STRIP_NAME_MIN_SCREEN_W_PX / k;
    const focusWorldW = Math.max(nameMinWorldW, Math.min(286, FOCUS_NAME_SCREEN_MAX_PX / k));
    const neighWorldW = Math.max(nameMinWorldW, 220 / k + 20);
    const cols = [...world.querySelectorAll(".stage-col")];
    const heights = cols.map((col) => {
      const name = col.querySelector(".stage-name");
      const w = col.classList.contains("stage-current") ? focusWorldW : neighWorldW;
      return measureNameBlockHeight(name, w, FOCUS_NAME_MAX_LINES);
    });
    const maxH = Math.max(TITLE_SLOT_H, ...heights);
    let iconsTop = strip.iconsTop;
    if (maxH > TITLE_SLOT_H) {
      iconsTop += maxH - TITLE_SLOT_H;
    }
    cols.forEach((col, i) => {
      const name = col.querySelector(".stage-name");
      const slot = col.querySelector(".title-slot");
      const num = col.querySelector(".stage-num");
      const callout = col.querySelector(".intervention-callout");
      const h = heights[i];
      const nameTop = iconsTop - GAP_NAME_ICONS - h;
      if (slot) {
        slot.style.top = `${nameTop}px`;
        slot.style.height = `${h}px`;
      }
      if (name) {
        name.style.minWidth = `${nameMinWorldW}px`;
        name.style.maxWidth = col.classList.contains("stage-current")
          ? `${focusWorldW}px`
          : `${neighWorldW}px`;
        const lineH =
          parseFloat(getComputedStyle(name).lineHeight) ||
          parseFloat(getComputedStyle(name).fontSize) * 1.12;
        name.style.maxHeight = `${lineH * FOCUS_NAME_MAX_LINES}px`;
        name.style.overflow = "visible";
        name.style.textOverflow = "clip";
      }
      const numTop = nameTop - GAP_NUM_NAME - STAGE_NUM_H;
      if (num) num.style.top = `${numTop}px`;
      if (callout) {
        const inv = interventionForStage(+col.dataset.stage);
        const ch = inv ? calloutHeight(inv, col.classList.contains("callout-neighbour-short")) : 0;
        if (inv) {
          const gapW = GAP_CALLOUT_NUM_SCREEN_PX / k;
          let lift = 0;
          if (col.classList.contains("stage-current")) {
            lift = inv.stack ? 88 / k : 56 / k;
          }
          callout.style.top = `${numTop - gapW - ch - lift}px`;
        }
      }
      const icons = col.querySelector(".stage-icons");
      if (icons) icons.style.top = `${iconsTop}px`;
    });
  }

  function syncOverviewStripLayout(step) {
    const on =
      app.classList.contains("step-overview") ||
      app.classList.contains("step-compare") ||
      app.classList.contains("step-before-wide");
    if (!on || !layoutZoomReady()) return;
    const k = layoutZoomK();
    syncOverviewMapTypography();
    const gapNameIconsW = OVERVIEW_GAP_NAME_ICONS_SCREEN / k;
    const gapCalloutNumW = GAP_CALLOUT_NUM_SCREEN_PX / k;
    const cols = [...world.querySelectorAll(".stage-col")];
    const h = Math.max(OVERVIEW_TITLE_SLOT_MIN / k, (MAP_COLUMN_LABEL_SCREEN_PX * 1.14 + 10) / k);
    const baseStrip = columnStripForMode("overview");
    const iconsTop = baseStrip.iconsTop;

    const onStrip = app.classList.contains("step-compare") || app.classList.contains("step-overview");
    cols.forEach((col) => {
      const slot = col.querySelector(".title-slot");
      const num = col.querySelector(".stage-num");
      const icons = col.querySelector(".stage-icons");
      const nameTop = onStrip ? stripY - h - 20 : iconsTop - gapNameIconsW - h;
      if (slot) {
        slot.style.top = `${nameTop}px`;
        slot.style.height = `${h}px`;
        slot.classList.toggle("strip-band-label", onStrip);
      }
      const numTop = nameTop - GAP_NUM_NAME - STAGE_NUM_H;
      if (num) num.style.top = `${numTop}px`;
      if (icons) icons.style.top = `${iconsTop}px`;
    });

    syncCalloutBoxSize();

    cols.forEach((col) => {
      const callout = col.querySelector(".intervention-callout");
      if (!callout) return;
      const num = col.querySelector(".stage-num");
      if (!num) return;
      const numTop = parseFloat(num.style.top);
      if (!Number.isFinite(numTop)) return;
      const inv = interventionForStage(+col.dataset.stage);
      let ch = Math.ceil(callout.getBoundingClientRect().height / k);
      if (!ch || ch < 4) ch = inv ? calloutHeight(inv, false) : 0;
      if (inv) callout.style.top = `${numTop - gapCalloutNumW - ch}px`;
    });

    cols.forEach((col) => {
      const callout = col.querySelector(".intervention-callout");
      const num = col.querySelector(".stage-num");
      if (!callout || !num) return;
      const cr = callout.getBoundingClientRect();
      const nr = num.getBoundingClientRect();
      if (cr.height < 2 || nr.height < 2) return;
      const deficit = GAP_CALLOUT_NUM_SCREEN_PX - (nr.top - cr.bottom);
      if (deficit > 0.5) {
        const top = parseFloat(callout.style.top) || 0;
        callout.style.top = `${top - deficit / k}px`;
      }
    });

    syncInterventionLeaders();
    syncPathStripToIconRow();
    syncStageSpineToIconRow();
    liftOverviewElementsAboveFrLine();
  }

  const OVERVIEW_FR_CLEAR_SCREEN_PX = 12;

  function frGeometryTopScreenNearColumn(stageIdx) {
    const sx = STAGE_X[stageIdx];
    const vpr = viewport.getBoundingClientRect();
    const k = layoutZoomK();
    const cam = camera.getState();
    const toScreen = (wx, wy) => ({
      x: vpr.left + cam.x + wx * k,
      y: vpr.top + cam.y + wy * k,
    });
    let minTop = Infinity;
    const bump = (sy, pad) => {
      minTop = Math.min(minTop, sy - pad);
    };
    world.querySelectorAll("#fr-layer .fr-seg").forEach((seg) => {
      const cs = getComputedStyle(seg);
      if (parseFloat(cs.opacity) < 0.12) return;
      const wx1 = parseFloat(seg.getAttribute("x1"));
      const wy1 = parseFloat(seg.getAttribute("y1"));
      const wx2 = parseFloat(seg.getAttribute("x2"));
      const wy2 = parseFloat(seg.getAttribute("y2"));
      if (![wx1, wy1, wx2, wy2].every(Number.isFinite)) return;
      const minX = Math.min(wx1, wx2) - 32;
      const maxX = Math.max(wx1, wx2) + 32;
      if (sx < minX || sx > maxX) return;
      const sw = parseFloat(seg.getAttribute("stroke-width") || "4");
      const pad = (sw * k) / 2;
      const p1 = toScreen(wx1, wy1);
      const p2 = toScreen(wx2, wy2);
      bump(Math.min(p1.y, p2.y), pad);
      const dx = wx2 - wx1;
      const t = Math.abs(dx) < 0.5 ? 0.5 : (sx - wx1) / dx;
      const tc = Math.max(0, Math.min(1, t));
      const wy = wy1 + (wy2 - wy1) * tc;
      bump(toScreen(sx, wy).y, pad);
    });
    world.querySelectorAll(`#fr-layer .fr-dot[data-stage="${stageIdx}"]`).forEach((dot) => {
      const cs = getComputedStyle(dot);
      if (parseFloat(cs.opacity) < 0.12) return;
      const r = dot.getBoundingClientRect();
      if (r.width < 1) return;
      minTop = Math.min(minTop, r.top);
    });
    return minTop < Infinity ? minTop : null;
  }

  function liftOverviewElementsAboveFrLine() {
    if (!app.classList.contains("step-overview") || viewMode !== "after") return;
    const k = Math.max(LAYOUT_ZOOM_READY, layoutZoomK());
    const gap = OVERVIEW_FR_CLEAR_SCREEN_PX;
    const nudgeWorld = 14 / k;
    for (let pass = 0; pass < 24; pass++) {
      let moved = false;
      world.querySelectorAll(".stage-col").forEach((col) => {
        const callout = col.querySelector(
          ".intervention-callout:not(.callout-hidden):not(.callout-view-hidden)"
        );
        if (callout) {
          const cr = callout.getBoundingClientRect();
          if (cr.height > 2 && !stickyNoteClearOfJourneyGeometry(cr, gap)) {
            callout.style.top = `${(parseFloat(callout.style.top) || 0) - nudgeWorld}px`;
            moved = true;
          }
        }
        const slot = col.querySelector(".title-slot");
        const name = col.querySelector(".stage-name");
        if (slot && name && getComputedStyle(slot).visibility !== "hidden") {
          const nr = name.getBoundingClientRect();
          if (nr.height > 2 && !stickyNoteClearOfJourneyGeometry(nr, gap)) {
            slot.style.top = `${(parseFloat(slot.style.top) || 0) - nudgeWorld}px`;
            const num = col.querySelector(".stage-num");
            if (num) num.style.top = `${(parseFloat(num.style.top) || 0) - nudgeWorld}px`;
            moved = true;
          }
        }
      });
      if (!moved) break;
    }
  }

  let overviewLayoutToken = 0;
  function scheduleOverviewLayout() {
    if (
      !app.classList.contains("step-overview") &&
      !app.classList.contains("step-compare") &&
      !app.classList.contains("step-before-wide")
    ) {
      return;
    }
    const token = ++overviewLayoutToken;
    const run = () => {
      if (token !== overviewLayoutToken) return;
      syncOverviewStripLayout(D.presentation[stepIndex]);
    };
    run();
    requestAnimationFrame(run);
    requestAnimationFrame(() => requestAnimationFrame(run));
    for (const ms of [50, 150, 320, 600]) window.setTimeout(run, ms);
  }

  function mapStripLayoutActive() {
    return (
      app.classList.contains("step-stage-focus") ||
      app.classList.contains("step-overview") ||
      app.classList.contains("step-compare") ||
      app.classList.contains("step-before-wide")
    );
  }

  function syncCalloutBoxSize() {
    if (!mapStripLayoutActive()) return;
    const k = layoutZoomK();
    const padWorld = CALLOUT_PAD_PX / k;
    world.querySelectorAll(".intervention-callout").forEach((co) => {
      if (co.classList.contains("callout-hidden")) return;
      co.style.setProperty("padding", `${padWorld}px`);
      co.style.width = "auto";
      co.style.minWidth = "0";
      co.style.maxWidth = "none";
      co.querySelectorAll(".callout-label, .callout-short").forEach((ln) => {
        ln.style.maxWidth = "none";
        ln.style.width = "auto";
      });
      const need = Math.ceil(Math.max(co.scrollWidth, co.offsetWidth));
      if (need > 0) co.style.width = `${need + 2}px`;
    });
  }

  function highlightBandRect(focus) {
    const pad = 14;
    return {
      left: STAGE_X[focus] - COL_W / 2,
      width: COL_W,
      top: cBand.top - pad,
      height: aBand.bottom - cBand.top + pad * 2,
    };
  }

  function stageColumnBox(i0, i1) {
    const x = STAGE_X[i0] - COL_W / 2;
    const w = STAGE_X[i1] + COL_W / 2 - x;
    return { x, w };
  }

  function stageViewBox(focus, inset) {
    const pad = 18;
    const Lf = stageStackLayout(focus);
    const y = Math.min(cBand.top - 28, Lf.stackTop - 36);
    const h = aBand.bottom + 20 - y;
    const ins = inset || { left: MAP_EDGE_FADE_PX, top: 72, right: MAP_EDGE_FADE_PX, bottom: 58 };
    let vw = 760;
    let vh = 716;
    if (typeof document !== "undefined") {
      const vp = document.getElementById("viewport");
      if (vp) {
        const r = vp.getBoundingClientRect();
        vw = Math.max(80, r.width - ins.left - ins.right);
        vh = Math.max(80, r.height - ins.top - ins.bottom);
      }
    }
    let pick = null;
    for (let r = 2; r >= 0; r--) {
      const i0 = Math.max(0, focus - r);
      const i1 = Math.min(STAGE_N - 1, focus + r);
      const col = stageColumnBox(i0, i1);
      const kEst = Math.min((vw - pad * 2) / col.w, (vh - pad * 2) / h);
      pick = { x: col.x, y, w: col.w, h, i0, i1, kEst };
      if (kEst >= 0.42) break;
    }
    return pick || { x: 0, y, w: MAP_W, h, i0: 0, i1: STAGE_N - 1, kEst: 0.1 };
  }

  function stageCameraY(focus, view, k, x) {
    const v = camera.view();
    const cy = valueToY(cBand, frustrationVals("c", view)[focus]);
    const ay = valueToY(aBand, frustrationVals("a", view)[focus]);
    const targetCy = v.T + v.vh * 0.26;
    const targetAy = v.T + v.vh * 0.72;
    const yForC = targetCy - cy * k;
    const yForA = targetAy - ay * k;
    return yForC * 0.55 + yForA * 0.45;
  }

  function refineStageCameraVert(focus) {
    const step = D.presentation[stepIndex];
    if (step && step.stage != null) return;
    const st = camera.getState();
    const y = stageCameraY(focus, viewMode, st.k, st.x);
    camera.setState({ k: st.k, x: st.x, y });
  }

  function invalidateStageLockedKy() {
    stageLockedKyCache = null;
    stageFocusScreenCx = null;
  }

  function getStageFocusScreenCx() {
    if (stageFocusScreenCx != null) return stageFocusScreenCx;
    const vpr = viewport.getBoundingClientRect();
    const v = camera.view();
    stageFocusScreenCx = vpr.left + v.L + v.vw * STAGE_FOCUS_BIAS;
    return stageFocusScreenCx;
  }

  function cameraXForStageFocus(stageIdx, k) {
    const vpr = viewport.getBoundingClientRect();
    return getStageFocusScreenCx() - vpr.left - STAGE_X[stageIdx] * k;
  }

  function ensureStageFocusCameraX() {
    const step = D.presentation[stepIndex];
    if (step.stage == null) return;
    const locked = getStageLockedKy();
    const x = cameraXForStageFocus(step.stage, locked.k);
    const st = camera.getState();
    if (
      Math.abs(st.k - locked.k) > 0.0001 ||
      Math.abs(st.y - locked.y) > 0.1 ||
      Math.abs(st.x - x) > 0.5
    ) {
      camera.setState({ k: locked.k, y: locked.y, x });
    }
  }

  function getStageLockedKy() {
    if (stageLockedKyCache) return stageLockedKyCache;
    const refStage = STAGE_LOCK_REF;
    const ins = getCameraInsets();
    const box = stageViewBox(refStage, ins);
    const resolved = camera.resolveBoxTarget(box, 16, false, {
      maxK: 2.05,
      focusX: STAGE_X[refStage],
      focusBias: STAGE_FOCUS_BIAS,
    });
    const k = resolved.k;
    const x = resolved.x;
    const y = stageCameraY(refStage, "before", k, x);
    stageLockedKyCache = { k, y };
    return stageLockedKyCache;
  }

  function cameraTargetForStep(step) {
    const shot = tourShot(step);
    let box = shot.box;
    if (step.stage != null) box = stageViewBox(step.stage, getCameraInsets());
    const pad = shot.pad == null ? viewportMargin() : shot.pad;
    if (step.stage != null) {
      const locked = getStageLockedKy();
      return {
        k: locked.k,
        y: locked.y,
        x: cameraXForStageFocus(step.stage, locked.k),
      };
    }
    return camera.resolveBoxTarget(box, pad, shot.solo, {
      maxK: shot.maxK,
      focusX: shot.focusX != null ? shot.focusX : undefined,
      focusBias: shot.focusBias,
    });
  }

  function laneDotWorldY(which, stageIdx, view, valsOpt) {
    const band = which === "c" ? cBand : aBand;
    const vals = valsOpt || frustrationVals(which, view);
    return valueToY(band, vals[stageIdx]);
  }

  const TOKEN_SCREEN_H = 56;
  const TOKEN_SCREEN_W = 48;
  const TOKEN_CLEAR = 8;
  let tokenLayout = null;

  function lineTokenDotWorld(which, stageIdx, valsC, valsA) {
    const xOff = which === "c" ? 14 : -14;
    const x = STAGE_X[stageIdx] + xOff;
    const y =
      which === "c"
        ? valueToY(cBand, valsC[stageIdx])
        : valueToY(aBand, valsA[stageIdx]);
    return { x, y };
  }

  function ensureLineTokenLayer() {
    let layer = document.getElementById("line-token-layer");
    if (!layer) {
      const vp = document.getElementById("viewport");
      if (!vp) return null;
      layer = document.createElement("div");
      layer.id = "line-token-layer";
      layer.className = "line-token-layer is-hidden";
      vp.appendChild(layer);
    }
    if (!layer) return null;
    ["c", "a"].forEach((which) => {
      if (layer.querySelector(`.line-token[data-which="${which}"]`)) return;
      const p = personaRecord(which);
      const el = document.createElement("div");
      el.className = "line-token";
      el.dataset.which = which;
      el.innerHTML = `<img src="${bust(`./${personaPortrait(p)}`)}" alt="" />`;
      layer.appendChild(el);
    });
    return layer;
  }

  function worldToViewport(wx, wy) {
    const st = camera.getState();
    return { x: st.x + wx * st.k, y: st.y + wy * st.k };
  }

  function mapTitleBandHeight() {
    const band = document.getElementById("slide-chrome");
    if (!band || band.classList.contains("is-hidden")) return 0;
    return band.offsetHeight || 0;
  }

  function viewportSafeTokenBox() {
    const vr = viewport.getBoundingClientRect();
    const bar = document.querySelector(".bottom-bar")?.getBoundingClientRect();
    const top = mapTitleBandHeight() + TOKEN_CLEAR;
    const bottom = (bar ? bar.top : vr.bottom - 54) - vr.top - TOKEN_CLEAR;
    let left = MAP_EDGE_FADE_PX + TOKEN_CLEAR;
    let right = vr.width - MAP_EDGE_FADE_PX - TOKEN_CLEAR;
    const board = document.getElementById("persona-pinboard");
    if (board && !board.classList.contains("is-hidden")) {
      const br = board.getBoundingClientRect();
      left = Math.max(left, br.right - vr.left + TOKEN_CLEAR);
    }
    return { left, top, right, bottom };
  }

  function tokenScreenBox(sx, sy, anchor) {
    const w = TOKEN_SCREEN_W;
    const h = TOKEN_SCREEN_H;
    if (anchor === "center") {
      return { left: sx - w / 2, top: sy - h / 2, right: sx + w / 2, bottom: sy + h / 2 };
    }
    if (anchor === "below") {
      return { left: sx - w / 2, top: sy, right: sx + w / 2, bottom: sy + h };
    }
    return { left: sx - w / 2, top: sy - h, right: sx + w / 2, bottom: sy };
  }

  function rectInflate(r, pad) {
    return {
      left: r.left - pad,
      top: r.top - pad,
      right: r.right + pad,
      bottom: r.bottom + pad,
    };
  }

  function collectTokenBlockers(stageIdx) {
    const vr = viewport.getBoundingClientRect();
    const local = (r) => ({
      left: r.left - vr.left,
      top: r.top - vr.top,
      right: r.right - vr.left,
      bottom: r.bottom - vr.top,
    });
    const out = [];
    const cols = app.classList.contains("step-stage-focus")
      ? world.querySelectorAll(".stage-col:not(.dim):not(.col-clipped)")
      : world.querySelectorAll(`.stage-col[data-stage="${stageIdx}"]`);
    cols.forEach((col) => {
      col.querySelectorAll(".intervention-callout, .stage-icons, .intervention-stack").forEach((el) => {
        if (el.classList.contains("callout-hidden") || el.classList.contains("callout-view-hidden")) return;
        const r = el.getBoundingClientRect();
        if (r.width > 3 && r.height > 3) out.push(local(r));
      });
    });
    world.querySelectorAll(".sticky-note").forEach((el) => {
      if (getComputedStyle(el).visibility === "hidden") return;
      const r = el.getBoundingClientRect();
      if (r.bottom < vr.top + 20 || r.top > vr.bottom - 20) return;
      if (r.width > 3) out.push(local(r));
    });
    world.querySelectorAll(".stage-name").forEach((el) => {
      if (el.classList.contains("edge-cut-hidden")) return;
      const r = el.getBoundingClientRect();
      if (r.width > 3) out.push(local(r));
    });
    world.querySelectorAll(`#fr-layer .fr-dot[data-stage="${stageIdx}"]`).forEach((dot) => {
      const r = dot.getBoundingClientRect();
      if (r.width > 2) out.push(local(r));
    });
    return out;
  }

  function setLineTokenDom(which, sx, sy, anchor) {
    const el = document.querySelector(`#line-token-layer .line-token[data-which="${which}"]`);
    if (!el) return;
    const mode = anchor || "center";
    el.dataset.anchor = mode;
    const ty = mode === "below" ? "0" : mode === "above" ? "-100%" : "-50%";
    el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, ${ty})`;
  }

  const TOKEN_MAX_NUDGE = 72;
  const TOKEN_FOCUS_MAX_VERT = 22;

  function tokenHitsBlockers(sx, sy, anchor, blockers) {
    const box = tokenScreenBox(sx, sy, anchor);
    return blockers.some((b) => rectsOverlap(box, rectInflate(b, TOKEN_CLEAR)));
  }

  function nudgeTokenFromBlockers(sx, sy, anchor, blockers, safe) {
    for (let i = 0; i < 28; i++) {
      const box = tokenScreenBox(sx, sy, anchor);
      let dx = 0;
      let dy = 0;
      if (box.top < safe.top) dy += safe.top - box.top;
      if (box.bottom > safe.bottom) dy -= box.bottom - safe.bottom;
      if (box.left < safe.left) dx += safe.left - box.left;
      if (box.right > safe.right) dx -= box.right - safe.right;
      for (const b of blockers) {
        const hit = rectInflate(b, TOKEN_CLEAR);
        if (!rectsOverlap(box, hit)) continue;
        const overlapY = Math.min(box.bottom, hit.bottom) - Math.max(box.top, hit.top);
        const overlapX = Math.min(box.right, hit.right) - Math.max(box.left, hit.left);
        if (overlapY > 2 && overlapX > 2) {
          if (overlapY >= overlapX) {
            dy += box.top + box.height / 2 < hit.top + hit.height / 2 ? -overlapY - TOKEN_CLEAR : overlapY + TOKEN_CLEAR;
          } else {
            dx += box.left + box.width / 2 < hit.left + hit.width / 2 ? -overlapX - TOKEN_CLEAR : overlapX + TOKEN_CLEAR;
          }
        }
      }
      if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) break;
      sx += dx;
      sy += dy;
    }
    return { sx, sy };
  }

  function focusColumnBlockerRect(stageIdx) {
    const col = world.querySelector(`.stage-col[data-stage="${stageIdx}"]`);
    if (!col) return null;
    let best = null;
    col.querySelectorAll(".intervention-callout, .sticky-note").forEach((el) => {
      if (
        el.classList.contains("callout-hidden") ||
        el.classList.contains("callout-view-hidden") ||
        el.classList.contains("callout-focus-hidden")
      ) {
        return;
      }
      if (getComputedStyle(el).visibility === "hidden") return;
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return;
      best = r;
    });
    return best;
  }

  const TOKEN_DOT_GAP_SCREEN_PX = 8;

  function screenYToViewport(sy) {
    return sy - viewport.getBoundingClientRect().top;
  }

  function personaLineExtremeScreen(which, stageIdx, edge, wx, wy) {
    const col = world.querySelector(`.stage-col[data-stage="${stageIdx}"]`);
    const colR = col?.getBoundingClientRect();
    const cls = which === "c" ? "fr-main-c" : "fr-main-a";
    let best = edge === "bottom" ? -Infinity : Infinity;
    const use = (y) => {
      if (edge === "bottom") best = Math.max(best, y);
      else best = Math.min(best, y);
    };
    world.querySelectorAll(`#fr-layer .fr-seg.${cls}`).forEach((seg) => {
      const r = seg.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      if (colR && (r.right < colR.left - 28 || r.left > colR.right + 28)) return;
      use(edge === "bottom" ? r.bottom : r.top);
    });
    world
      .querySelectorAll(`#fr-layer .fr-dot[data-which="${which}"][data-stage="${stageIdx}"]`)
      .forEach((dot) => {
        const r = dot.getBoundingClientRect();
        if (r.width < 1) return;
        use(edge === "bottom" ? r.bottom : r.top);
      });
    if (edge === "bottom" && best > -Infinity) return best;
    if (edge === "top" && best < Infinity) return best;
    const p = worldToViewport(wx, wy);
    const vr = viewport.getBoundingClientRect();
    return vr.top + p.y + (edge === "bottom" ? 4 : -4);
  }

  function placeOneLineToken(which, wx, wy, stageIdx) {
    const p = worldToViewport(wx, wy);
    if (which === "c") {
      setLineTokenDom("c", p.x, p.y - TOKEN_DOT_GAP_SCREEN_PX, "above");
      return { sx: p.x, sy: p.y - TOKEN_DOT_GAP_SCREEN_PX, anchor: "above" };
    }
    const lineBottomScreen = personaLineExtremeScreen("a", stageIdx, "bottom", wx, wy);
    const sy = screenYToViewport(lineBottomScreen) + TOKEN_DOT_GAP_SCREEN_PX;
    setLineTokenDom("a", p.x, sy, "below");
    return { sx: p.x, sy, anchor: "below" };
  }

  function separateLineTokens() {
    const cEl = document.querySelector('#line-token-layer .line-token[data-which="c"]');
    const aEl = document.querySelector('#line-token-layer .line-token[data-which="a"]');
    if (!cEl || !aEl) return;
    const vr = viewport.getBoundingClientRect();
    const cr = cEl.getBoundingClientRect();
    const ar = aEl.getBoundingClientRect();
    const c = {
      left: cr.left - vr.left,
      top: cr.top - vr.top,
      right: cr.right - vr.left,
      bottom: cr.bottom - vr.top,
    };
    const a = {
      left: ar.left - vr.left,
      top: ar.top - vr.top,
      right: ar.right - vr.left,
      bottom: ar.bottom - vr.top,
    };
    if (!rectsOverlap(c, rectInflate(a, TOKEN_CLEAR))) return;
    const csx = parseFloat(cEl.style.transform.match(/translate3d\(([-0-9.]+)px/)?.[1] || "0");
    const csy = parseFloat(cEl.style.transform.match(/translate3d\([-0-9.]+px, ([-0-9.]+)px/)?.[1] || "0");
    const asx = parseFloat(aEl.style.transform.match(/translate3d\(([-0-9.]+)px/)?.[1] || "0");
    const asy = parseFloat(aEl.style.transform.match(/translate3d\([-0-9.]+px, ([-0-9.]+)px/)?.[1] || "0");
    setLineTokenDom("c", csx - 18, csy, "center");
    setLineTokenDom("a", asx + 18, asy, "center");
  }

  function lineTokensOnScreen() {
    const step = D.presentation[stepIndex];
    return app.classList.contains("step-stage-focus") || (step && step.id === "before-journey");
  }

  function nudgeCalloutsAboveTokens(stageIdx) {
    if (!app.classList.contains("step-stage-focus")) return;
    const col = world.querySelector(`.stage-col[data-stage="${stageIdx}"]`);
    const callout = col?.querySelector(".intervention-callout:not(.callout-hidden)");
    if (!callout) return;
    const k = layoutZoomK();
    const tokenRects = () =>
      [...document.querySelectorAll("#line-token-layer .line-token img")].map((img) => img.getBoundingClientRect());
    for (let pass = 0; pass < 6; pass++) {
      let needWorld = 0;
      const cr = callout.getBoundingClientRect();
      for (const tr of tokenRects()) {
        if (tr.width < 2) continue;
        const overlap = tr.left < cr.right && tr.right > cr.left && tr.top < cr.bottom && tr.bottom > cr.top;
        if (!overlap) continue;
        needWorld = Math.max(needWorld, (cr.bottom - tr.top + 18) / k);
      }
      if (needWorld <= 0.5) break;
      const top = parseFloat(callout.style.top) || 0;
      callout.style.top = `${top - needWorld}px`;
    }
  }

  function refreshLineTokenScreen() {
    if (!tokenLayout || !lineTokensOnScreen()) return;
    const { stageIdx, valsC, valsA, c, a } = tokenLayout;
    placeOneLineToken("c", c.x, c.y, stageIdx);
    placeOneLineToken("a", a.x, a.y, stageIdx);
  }

  function placeLineTokensAtVals(stageIdx, valsC, valsA, blendFrom, blendTo, t) {
    ensureLineTokenLayer();
    const pos = (which, si) => lineTokenDotWorld(which, si, valsC, valsA);
    let c = pos("c", stageIdx);
    let a = pos("a", stageIdx);
    if (blendFrom != null && blendTo != null && t != null && t < 1) {
      const c0 = pos("c", blendFrom);
      const c1 = pos("c", blendTo);
      const a0 = pos("a", blendFrom);
      const a1 = pos("a", blendTo);
      c = { x: c0.x + (c1.x - c0.x) * t, y: c0.y + (c1.y - c0.y) * t };
      a = { x: a0.x + (a1.x - a0.x) * t, y: a0.y + (a1.y - a0.y) * t };
    }
    tokenLayout = { stageIdx, valsC, valsA, c, a };
    refreshLineTokenScreen();
  }

  function syncLineTokensForStep(step, view, blendFrom, blendTo, t) {
    const layer = document.getElementById("line-token-layer");
    if (!layer) return;
    const onStage = lineTokensActive(step);
    layer.classList.toggle("is-hidden", !onStage);
    layer.setAttribute("aria-hidden", onStage ? "false" : "true");
    if (!onStage) {
      tokenLayout = null;
      return;
    }
    if (step.id === "before-journey") {
      const si = blendTo != null && t != null && t < 1 ? blendTo : beforeJourneyTokenStage;
      const valsC = frustrationVals("c", "before");
      const valsA = frustrationVals("a", "before");
      if (blendFrom != null && blendTo != null && t != null && t < 1) {
        placeLineTokensAtVals(blendTo, valsC, valsA, blendFrom, blendTo, t);
      } else {
        placeLineTokensAtVals(si, valsC, valsA);
      }
      return;
    }
    const valsC = frustrationVals("c", view);
    const valsA = frustrationVals("a", view);
    placeLineTokensAtVals(step.stage, valsC, valsA, blendFrom, blendTo, t);
  }

  function alignPersonaPinboardToLanes(step, view, valsC, valsA) {
    const board = document.getElementById("persona-pinboard");
    if (!board || board.classList.contains("is-hidden")) return;
    const si = frustrationStageForStep(step);
    const st = camera.getState();
    const vpr = viewport.getBoundingClientRect();
    const br = board.getBoundingClientRect();
    ["c", "a"].forEach((w) => {
      const pin = board.querySelector(`.pin-persona[data-which="${w}"]`);
      if (!pin) return;
      const wy = laneDotWorldY(w, si, view, w === "c" ? valsC : valsA);
      const screenCy = vpr.top + st.y + wy * st.k;
      pin.style.position = "absolute";
      pin.style.left = "0";
      pin.style.top = `${screenCy - br.top - pin.offsetHeight / 2}px`;
    });
  }

  function alignPersonaPinboard(step) {
    const board = document.getElementById("persona-pinboard");
    if (
      board &&
      !board.classList.contains("is-hidden") &&
      (step.id === "compare" || step.id === "overview" || step.id === "before-intro")
    ) {
      alignPersonaPinboardToLanes(
        step,
        viewMode,
        frustrationVals("c", viewMode),
        frustrationVals("a", viewMode)
      );
      enforcePersonaContentGap();
      return;
    }
    if (board && !board.classList.contains("is-hidden") && (step.stage != null || step.id === "before-journey")) {
      const vpr = viewport.getBoundingClientRect();
      const br = board.getBoundingClientRect();
      ["c", "a"].forEach((w) => {
        const pin = board.querySelector(`.pin-persona[data-which="${w}"]`);
        if (!pin) return;
        const frac = w === "c" ? STAGE_PIN_FRAC_C : STAGE_PIN_FRAC_A;
        pin.style.position = "absolute";
        pin.style.left = "0";
        pin.style.top = `${vpr.top + vpr.height * frac - br.top - pin.offsetHeight / 2}px`;
      });
      enforcePersonaContentGap();
      return;
    }
    alignPersonaPinboardToLanes(
      step,
      viewMode,
      frustrationVals("c", viewMode),
      frustrationVals("a", viewMode)
    );
    enforcePersonaContentGap();
  }

  function personaRailScreenRight() {
    const board = document.getElementById("persona-pinboard");
    if (!board || board.classList.contains("is-hidden")) {
      return viewport.getBoundingClientRect().left;
    }
    return board.getBoundingClientRect().right;
  }

  function leftmostMapGraphicScreenLeft() {
    const vpr = viewport.getBoundingClientRect();
    let minL = Infinity;
    const sel =
      "#fr-layer .fr-seg, #fr-layer .fr-dot, .stage-highlight-band, .stage-col .stage-name, .stage-col .stage-num, .stage-col .intervention-callout, .stage-col .intervention-stack, #intervention-leaders path";
    world.querySelectorAll(sel).forEach((el) => {
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return;
      const op = parseFloat(cs.opacity);
      if (Number.isFinite(op) && op < 0.02) return;
      const r = el.getBoundingClientRect();
      if (r.width < 0.5 && r.height < 0.5) return;
      if (r.right < vpr.left + 1 || r.left > vpr.right - 1) return;
      minL = Math.min(minL, r.left);
    });
    return Number.isFinite(minL) ? minL : vpr.right;
  }

  function enforcePersonaContentGap() {
    if (!app.classList.contains("step-stage-focus")) return;
    ensureStageFocusCameraX();
    applyStageColumnClip("clip-only");
    scheduleStageLabelLayout();
  }

  let stageLabelLayoutToken = 0;
  function scheduleStageLabelLayout() {
    if (!app.classList.contains("step-stage-focus")) return;
    const token = ++stageLabelLayoutToken;
    const run = () => {
      if (token !== stageLabelLayoutToken) return;
      syncStageColumnsInView();
    };
    run();
    requestAnimationFrame(run);
    requestAnimationFrame(() => requestAnimationFrame(run));
    for (const ms of [50, 150, 320]) window.setTimeout(run, ms);
  }

  function personaRailsFitBustMode() {
    const rails = [...world.querySelectorAll(".persona-rail.persona-rail-bust-mode")];
    if (!rails.length) return true;
    const vp = viewport.getBoundingClientRect();
    const col0 = world.querySelector('.stage-col[data-stage="0"] .title-slot');
    const col0r = col0 && getComputedStyle(col0).visibility !== "hidden" ? col0.getBoundingClientRect() : null;
    for (const rail of rails) {
      const r = rail.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      if (r.left < vp.left + MAP_EDGE_FADE_PX) return false;
      if (col0r && col0r.width > 2 && r.right > col0r.left - 10) return false;
    }
    for (let i = 0; i < rails.length; i++) {
      for (let j = i + 1; j < rails.length; j++) {
        const a = rails[i].getBoundingClientRect();
        const b = rails[j].getBoundingClientRect();
        if (rectsOverlap(a, b)) return false;
      }
    }
    return true;
  }

  function syncPersonaRailBustMode() {
    const tryBust =
      app.classList.contains("step-overview") || app.classList.contains("step-compare");
    world.querySelectorAll(".persona-rail").forEach((rail) => {
      rail.classList.remove("persona-rail-bust-mode");
      const bust = rail.querySelector(".persona-bust");
      const sketch = rail.querySelector(".persona-sketch");
      if (bust) bust.classList.add("is-hidden");
      if (sketch) sketch.style.removeProperty("display");
    });
    if (!tryBust) return;
    world.querySelectorAll(".persona-rail").forEach((rail) => {
      rail.classList.add("persona-rail-bust-mode");
      const bust = rail.querySelector(".persona-bust");
      const sketch = rail.querySelector(".persona-sketch");
      if (bust) bust.classList.remove("is-hidden");
      if (sketch) sketch.style.display = "none";
    });
    if (!personaRailsFitBustMode()) {
      world.querySelectorAll(".persona-rail").forEach((rail) => {
        rail.classList.remove("persona-rail-bust-mode");
        const bust = rail.querySelector(".persona-bust");
        const sketch = rail.querySelector(".persona-sketch");
        if (bust) bust.classList.add("is-hidden");
        if (sketch) sketch.style.removeProperty("display");
      });
    }
  }

  function syncComparePersonaRails() {
    world.querySelectorAll(".persona-rail").forEach((rail) => {
      if (!app.classList.contains("step-compare")) {
        rail.style.removeProperty("left");
        rail.style.removeProperty("flex-direction");
        rail.style.removeProperty("max-width");
        rail.style.removeProperty("gap");
        const name = rail.querySelector(".lane-name");
        if (name) {
          name.style.removeProperty("text-align");
          name.style.removeProperty("max-width");
        }
        return;
      }
      const railLeft = STAGE_X[0] - COL_W / 2 - 118;
      rail.style.left = `${Math.max(6, railLeft)}px`;
      rail.style.flexDirection = "row-reverse";
      rail.style.gap = "8px";
      rail.style.maxWidth = `${Math.max(160, STAGE_X[0] - COL_W / 2 - 16)}px`;
      const name = rail.querySelector(".lane-name");
      if (name) {
        name.style.textAlign = "right";
        name.style.maxWidth = "104px";
      }
    });
  }

  function syncOverviewPersonaScale() {
    syncComparePersonaRails();
    const k = Math.max(LAYOUT_ZOOM_READY, layoutZoomK());
    const nameFs = 30 / k;
    world.querySelectorAll(".persona-rail .lane-name").forEach((el) => {
      el.style.fontSize = `${nameFs}px`;
    });
    world.querySelectorAll(".persona-rail .persona-level-word").forEach((el) => {
      el.style.fontSize = `${22 / k}px`;
    });
  }

  function layoutZoomK() {
    const st = camera.getState().k;
    let k = st > 0 ? st : LAYOUT_ZOOM_READY;
    const t = getComputedStyle(world).transform;
    if (t && t !== "none") {
      const m = new DOMMatrix(t);
      const mk = Math.hypot(m.a, m.b);
      if (mk > 0.01) {
        if (st < LAYOUT_ZOOM_READY || Math.abs(mk - st) > 0.04) k = mk;
        else k = mk;
      }
    }
    return Math.max(LAYOUT_ZOOM_READY, k);
  }

  function layoutZoomReady() {
    return layoutZoomK() >= LAYOUT_ZOOM_READY - 0.01;
  }

  function clampScreenFontPx(px) {
    return Math.min(STRIP_FONT_MAX_SCREEN_PX, Math.max(STRIP_FONT_MIN_SCREEN_PX, px));
  }

  function screenToWorldPx(screenPx, k) {
    const kk = Math.max(LAYOUT_ZOOM_READY, k || layoutZoomK());
    return screenPx / kk;
  }

  function clearStageStripTypography() {
    world.querySelectorAll(".stage-name, .stage-num").forEach((el) => {
      el.style.removeProperty("font-size");
      el.style.removeProperty("min-width");
    });
  }

  function syncOverviewMapTypography() {
    const on =
      app.classList.contains("step-overview") ||
      app.classList.contains("step-compare") ||
      app.classList.contains("step-before-wide");
    if (!on) {
      world.querySelectorAll(".intervention-callout, .sticky-note").forEach((el) => {
        el.style.removeProperty("font-size");
      });
      return;
    }
    const k = layoutZoomK();
    const calloutFs = screenToWorldPx(clampScreenFontPx(OVERVIEW_LABEL_SCREEN_PX), k);
    const stickyFs = screenToWorldPx(clampScreenFontPx(OVERVIEW_STICKY_SCREEN_PX), k);
    const stripFs = screenToWorldPx(clampScreenFontPx(OVERVIEW_LABEL_SCREEN_PX), k);
    world.querySelectorAll(".intervention-callout").forEach((co) => {
      co.style.fontSize = `${calloutFs}px`;
    });
    world.querySelectorAll(".stage-num").forEach((el) => {
      el.style.fontSize = `${stripFs}px`;
    });
    world.querySelectorAll(".sticky-note").forEach((note) => {
      const cs = getComputedStyle(note);
      if (cs.visibility === "hidden") return;
      note.style.fontSize = `${stickyFs}px`;
    });
  }

  function worldPosFromScreen(screenLeft, screenTop) {
    const vpr = viewport.getBoundingClientRect();
    const k = layoutZoomK();
    const cam = camera.getState();
    return {
      left: (screenLeft - vpr.left - cam.x) / k,
      top: (screenTop - vpr.top - cam.y) / k,
    };
  }

  function stickyNoteWorldPos(st) {
    const sx = STAGE_X[st.stage];
    let top = st.stage === 6 ? cBand.top + 6 : cBand.top + 8;
    let left = st.stage === 6 ? sx + 42 : sx - 118;
    if (!app.classList.contains("step-stage-focus") || viewMode !== "before" || !layoutZoomReady()) {
      return { left, top };
    }
    const navB = document.querySelector(".jump-nav")?.getBoundingClientRect().bottom;
    const col = world.querySelector(`.stage-col[data-stage="${st.stage}"]:not(.dim)`);
    if (navB != null && col) {
      const colR = col.getBoundingClientRect();
      const screenTop = navB + 10;
      const screenLeft = colR.left + (st.stage === 6 ? 8 : 6);
      return worldPosFromScreen(screenLeft, screenTop);
    }
    const vpr = viewport.getBoundingClientRect();
    if (navB != null) {
      const k = layoutZoomK();
      const cam = camera.getState();
      const minScreenY = navB + 8;
      const minWorldTop = (minScreenY - vpr.top - cam.y) / k;
      if (top < minWorldTop) top = minWorldTop;
    }
    return { left, top };
  }

  function rectsOverlapPad(a, b, pad) {
    return (
      a.left < b.right + pad &&
      a.right > b.left - pad &&
      a.top < b.bottom + pad &&
      a.bottom > b.top - pad
    );
  }

  const STICKY_LINE_DOT_GAP_PX = 8;
  /** URL steps 7–9 (presentation index 6–8): complainant line leaves no clear slot for the stage-6 sticky. */
  const STAGE6_STICKY_HIDE_ON_STAGE_STEPS = new Set([6, 7, 8]);

  function distPointToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    if (len2 < 1e-6) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function stickySamplePoints(r) {
    return [
      { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 },
      { x: r.left + 3, y: r.top + 3 },
      { x: r.right - 3, y: r.top + 3 },
      { x: r.left + 3, y: r.bottom - 3 },
      { x: r.right - 3, y: r.bottom - 3 },
    ];
  }

  function stickyNoteClearOfJourneyGeometry(r, gapPx) {
    for (const dot of world.querySelectorAll("#fr-layer .fr-dot")) {
      const cs = getComputedStyle(dot);
      if (parseFloat(cs.opacity) < 0.08) continue;
      const br = dot.getBoundingClientRect();
      if (br.width < 1 && br.height < 1) continue;
      if (rectsOverlapPad(r, br, gapPx)) return false;
    }
    const vpr = viewport.getBoundingClientRect();
    const k = layoutZoomK();
    const cam = camera.getState();
    const toScreen = (wx, wy) => ({
      x: vpr.left + cam.x + wx * k,
      y: vpr.top + cam.y + wy * k,
    });
    const samples = stickySamplePoints(r);
    for (const seg of world.querySelectorAll("#fr-layer .fr-seg")) {
      const cs = getComputedStyle(seg);
      if (parseFloat(cs.opacity) < 0.08) continue;
      const wx1 = parseFloat(seg.getAttribute("x1"));
      const wy1 = parseFloat(seg.getAttribute("y1"));
      const wx2 = parseFloat(seg.getAttribute("x2"));
      const wy2 = parseFloat(seg.getAttribute("y2"));
      if (![wx1, wy1, wx2, wy2].every(Number.isFinite)) continue;
      const p1 = toScreen(wx1, wy1);
      const p2 = toScreen(wx2, wy2);
      const sw = parseFloat(seg.getAttribute("stroke-width") || "4");
      const thresh = gapPx + Math.max(2, (sw * k) / 2);
      for (const pt of samples) {
        if (distPointToSegment(pt.x, pt.y, p1.x, p1.y, p2.x, p2.y) < thresh) {
          return false;
        }
      }
    }
    return true;
  }

  function stickyNoteClearOfComplainantGeometry(r, gapPx) {
    for (const dot of world.querySelectorAll('#fr-layer .fr-dot[data-which="c"]')) {
      const cs = getComputedStyle(dot);
      if (parseFloat(cs.opacity) < 0.08) continue;
      const br = dot.getBoundingClientRect();
      if (br.width < 1 && br.height < 1) continue;
      if (rectsOverlapPad(r, br, gapPx)) return false;
    }
    const vpr = viewport.getBoundingClientRect();
    const k = layoutZoomK();
    const cam = camera.getState();
    const toScreen = (wx, wy) => ({
      x: vpr.left + cam.x + wx * k,
      y: vpr.top + cam.y + wy * k,
    });
    const samples = stickySamplePoints(r);
    for (const seg of world.querySelectorAll("#fr-layer .fr-seg.fr-main-c")) {
      const cs = getComputedStyle(seg);
      if (parseFloat(cs.opacity) < 0.08) continue;
      const wx1 = parseFloat(seg.getAttribute("x1"));
      const wy1 = parseFloat(seg.getAttribute("y1"));
      const wx2 = parseFloat(seg.getAttribute("x2"));
      const wy2 = parseFloat(seg.getAttribute("y2"));
      if (![wx1, wy1, wx2, wy2].every(Number.isFinite)) continue;
      const p1 = toScreen(wx1, wy1);
      const p2 = toScreen(wx2, wy2);
      const sw = parseFloat(seg.getAttribute("stroke-width") || "4");
      const thresh = gapPx + Math.max(2, (sw * k) / 2);
      for (const pt of samples) {
        if (distPointToSegment(pt.x, pt.y, p1.x, p1.y, p2.x, p2.y) < thresh) {
          return false;
        }
      }
    }
    return true;
  }

  function stickyNoteFitsScreen(el) {
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    const nav = document.querySelector(".jump-nav")?.getBoundingClientRect();
    const panel = document.querySelector(".stage-panel")?.getBoundingClientRect();
    const vp = viewport.getBoundingClientRect();
    const safeTop = (nav?.bottom ?? vp.top) + 8;
    const safeLeft = Math.max(vp.left + MAP_EDGE_FADE_PX + 6, personaRailScreenRight() + 4);
    const safeRight = (panel?.left ?? vp.right) - 10;
    const safeBottom = vp.bottom - 62;
    if (r.top < safeTop || r.left < safeLeft || r.right > safeRight || r.bottom > safeBottom) {
      return false;
    }
    for (const co of world.querySelectorAll(".intervention-callout:not(.callout-hidden)")) {
      const br = co.getBoundingClientRect();
      if (br.width < 4 || br.height < 4) continue;
      if (rectsOverlapPad(r, br, 4)) return false;
    }
    if (!stickyNoteClearOfJourneyGeometry(r, STICKY_LINE_DOT_GAP_PX)) return false;
    return true;
  }

  function isFocusedAfterStage(stepIdx, view, step) {
    const detailOn = step && step.stage != null;
    return view === "after" && detailOn && stepIdx >= 4 && stepIdx <= 8;
  }

  function hideInMapStickiesOnFocusedAfter() {
    return isFocusedAfterStage(stepIndex, viewMode, D.presentation[stepIndex]);
  }

  function syncFocusedAfterStageClass(step) {
    const s = step ?? D.presentation[stepIndex];
    const on = isFocusedAfterStage(stepIndex, viewMode, s);
    app.classList.toggle("focused-after-stage", on);
    document.documentElement.classList.toggle("journey-focused-after-boot", false);
  }

  function syncInMapStickyVisibility(step) {
    const wide =
      step.id === "overview" ||
      step.id === "compare" ||
      step.id === "before-intro" ||
      step.id === "before-journey";
    const focus = step.stage != null ? step.stage : -1;
    const detailOn = focus >= 0 || step.id === "before-journey";
    const hideFocusedAfter = hideInMapStickiesOnFocusedAfter();
    world.querySelectorAll(".sticky-note").forEach((el) => {
      const si = +el.dataset.sticky;
      const stage = D.stickies[si]?.stage;
      let show = false;
      if (hideFocusedAfter) {
        show = false;
      } else if (step.id === "before-intro" && viewMode === "before") {
        show = true;
      } else if (step.id === "before-journey" && viewMode === "before") {
        show = stage != null && beforeJourneyTokenStage >= stage;
      } else if (!detailOn) {
        show = viewMode === "before" && (wide || step.id === "compare");
        if (stage === 2) show = show || (viewMode === "before" && focus >= 0 && focus !== 2);
      } else if (viewMode === "before") {
        if (detailOn && stepIndex >= 4 && stepIndex <= 8) {
          show = stage === focus;
        } else {
          show =
            stage >= Math.max(0, focus - 2) && stage <= Math.min(STAGE_N - 1, focus + 2);
        }
      }
      el.style.visibility = show ? "visible" : "hidden";
    });
  }

  function syncStageStickyNotes() {
    const step = D.presentation[stepIndex];
    const detailOn = step && step.stage != null;
    const onStageTour = detailOn && stepIndex >= 2 && stepIndex <= 9;
    const focus = step?.stage ?? -1;
    if (hideInMapStickiesOnFocusedAfter()) {
      world.querySelectorAll(".sticky-note").forEach((el) => {
        el.style.visibility = "hidden";
      });
      return;
    }
    world.querySelectorAll(".sticky-note").forEach((el) => {
      const si = +el.dataset.sticky;
      const st = D.stickies[si];
      if (!st) return;
      if (!onStageTour || viewMode !== "before") {
        if (hideInMapStickiesOnFocusedAfter()) el.style.visibility = "hidden";
        el.style.removeProperty("font-size");
        return;
      }
      if (stepIndex >= 4 && stepIndex <= 8) {
        if (st.stage !== focus) return;
      } else {
        const inWindow =
          st.stage >= Math.max(0, focus - 2) && st.stage <= Math.min(STAGE_N - 1, focus + 2);
        if (!inWindow) return;
      }
      if (st.stage === 6 && STAGE6_STICKY_HIDE_ON_STAGE_STEPS.has(stepIndex)) {
        el.style.visibility = "hidden";
        return;
      }
      el.style.visibility = "visible";
      if (!layoutZoomReady()) return;
      const k = layoutZoomK();
      el.style.fontSize = `${screenToWorldPx(clampScreenFontPx(STAGE_STICKY_SCREEN_PX), k)}px`;
      let base = stickyNoteWorldPos(st);
      const navB = document.querySelector(".jump-nav")?.getBoundingClientRect().bottom;
      const col = world.querySelector(`.stage-col[data-stage="${st.stage}"]`);
      if (navB != null && col) {
        const colR = col.getBoundingClientRect();
        base = worldPosFromScreen(
          colR.left + (st.stage === 6 ? 8 : 6),
          navB + 10
        );
      }
      const shared = [
        { dx: 0, dy: 0 },
        { dx: -48, dy: 0 },
        { dx: -96, dy: 0 },
        { dx: -72, dy: 8 },
        { dx: -48, dy: 12 },
        { dx: 0, dy: 12 },
        { dx: -36, dy: 0 },
        { dx: 36, dy: 0 },
        { dx: -120, dy: 0 },
        { dx: -96, dy: 16 },
        { dx: -96, dy: 24 },
        { dx: -88, dy: 20 },
        { dx: -104, dy: 28 },
        { dx: 0, dy: 20 },
        { dx: -64, dy: 24 },
        { dx: -72, dy: 28 },
        { dx: 0, dy: -22 },
        { dx: -28, dy: -16 },
        { dx: 44, dy: 12 },
        { dx: -52, dy: 0 },
        { dx: 56, dy: -8 },
      ];
      const stageSixFirst = [
        { dx: -100, dy: 36 },
        { dx: -100, dy: 44 },
        { dx: -110, dy: 40 },
        { dx: -90, dy: 44 },
        { dx: -120, dy: 48 },
        { dx: -100, dy: 48 },
      ];
      const nudges = st.stage === 6 ? [...stageSixFirst, ...shared] : shared;
      let placed = false;
      for (const n of nudges) {
        el.style.left = `${base.left + n.dx}px`;
        el.style.top = `${base.top + n.dy}px`;
        if (!stickyNoteFitsScreen(el)) continue;
        if (
          st.stage === 6 &&
          !stickyNoteClearOfComplainantGeometry(el.getBoundingClientRect(), STICKY_LINE_DOT_GAP_PX)
        ) {
          continue;
        }
        placed = true;
        break;
      }
      if (
        placed &&
        st.stage === 6 &&
        !stickyNoteClearOfComplainantGeometry(el.getBoundingClientRect(), STICKY_LINE_DOT_GAP_PX)
      ) {
        placed = false;
      }
      if (!placed) el.style.visibility = "hidden";
    });
  }

  function calloutRectsConflict(a, b, gapPx) {
    return (
      a.left < b.right + gapPx &&
      a.right > b.left - gapPx &&
      a.top < b.bottom + gapPx &&
      a.bottom > b.top - gapPx
    );
  }

  function syncPathStripToIconRow() {
    const strips = world.querySelectorAll(".path-strip");
    if (!strips.length) return;
    let y = stripY;
    const stripOn =
      app.classList.contains("step-stage-focus") ||
      app.classList.contains("step-overview") ||
      app.classList.contains("step-compare");
    if (stripOn) {
      const icons =
        world.querySelector(".stage-col.stage-current .stage-icons") ||
        world.querySelector(".stage-col:not(.col-clipped) .stage-icons") ||
        world.querySelector(".stage-col .stage-icons");
      if (icons) {
        const top = parseFloat(icons.style.top);
        if (Number.isFinite(top)) y = top + ICON_SLOT_H / 2;
      }
    }
    strips.forEach((line) => {
      line.setAttribute("y1", String(y));
      line.setAttribute("y2", String(y));
    });
  }

  function syncStageSpineToIconRow() {
    if (
      !app.classList.contains("step-stage-focus") &&
      !app.classList.contains("step-overview") &&
      !app.classList.contains("step-compare")
    ) {
      return;
    }
    world.querySelectorAll("#spine-layer .stage-spine").forEach((line) => {
      const i = +line.dataset.stage;
      if (!Number.isFinite(i)) return;
      const icons = world.querySelector(`.stage-col[data-stage="${i}"] .stage-icons`);
      if (!icons) return;
      const iconsTop = parseFloat(icons.style.top);
      if (!Number.isFinite(iconsTop)) return;
      const upperEnd = iconsTop - 8;
      const lowerStart = iconsTop + ICON_SLOT_H + 6;
      const y1 = parseFloat(line.getAttribute("y1"));
      const y2 = parseFloat(line.getAttribute("y2"));
      if (!Number.isFinite(y1) || !Number.isFinite(y2)) return;
      if (y2 < y1) line.setAttribute("y2", String(upperEnd));
      else line.setAttribute("y1", String(lowerStart));
    });
  }

  function syncStageMapLines() {
    syncPathStripToIconRow();
    syncStageSpineToIconRow();
  }

  function resolveCalloutStacking() {
    if (!app.classList.contains("step-stage-focus")) return;
    const focusStage = D.presentation[stepIndex]?.stage;
    const focusCo = world.querySelector(
      ".stage-current .intervention-callout:not(.callout-hidden)"
    );
    world.querySelectorAll(".intervention-callout.callout-suppressed").forEach((co) => {
      co.classList.remove("callout-suppressed");
      if (!co.closest(".stage-col")?.classList.contains("col-clipped")) {
        co.classList.remove("callout-hidden");
      }
    });

    const focusRect =
      focusCo && focusCo.getBoundingClientRect().width > 4
        ? focusCo.getBoundingClientRect()
        : null;

    if (focusRect) {
      world
        .querySelectorAll(".stage-col:not(.stage-current):not(.col-clipped) .intervention-callout")
        .forEach((co) => {
          if (co.classList.contains("callout-hidden")) return;
          const r = co.getBoundingClientRect();
          if (r.width < 4) return;
          if (calloutRectsConflict(focusRect, r, 0)) {
            co.classList.add("callout-hidden", "callout-suppressed");
          }
        });
    }

    for (let pass = 0; pass < 6; pass++) {
      const shown = [
        ...world.querySelectorAll(".intervention-callout:not(.callout-hidden)"),
      ].filter((co) => {
        const col = co.closest(".stage-col");
        return col && !col.classList.contains("col-clipped");
      });
      let hid = false;
      for (let i = 0; i < shown.length; i++) {
        for (let j = i + 1; j < shown.length; j++) {
          const a = shown[i];
          const b = shown[j];
          const colA = a.closest(".stage-col");
          const colB = b.closest(".stage-col");
          if (!colA || colA === colB) continue;
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          if (ra.width < 4 || rb.width < 4) continue;
          if (!calloutRectsConflict(ra, rb, CALLOUT_GAP_SCREEN_PX)) continue;
          const sa = +colA.dataset.stage;
          const sb = +colB.dataset.stage;
          const aIsFocus = colA.classList.contains("stage-current");
          const bIsFocus = colB.classList.contains("stage-current");
          let loser = null;
          if (aIsFocus && !bIsFocus) loser = b;
          else if (bIsFocus && !aIsFocus) loser = a;
          else if (focusStage != null) {
            const da = Math.abs(sa - focusStage);
            const db = Math.abs(sb - focusStage);
            loser = da > db ? a : da < db ? b : sa > sb ? a : b;
          } else {
            loser = sa > sb ? a : b;
          }
          loser.classList.add("callout-hidden", "callout-suppressed");
          hid = true;
          break;
        }
        if (hid) break;
      }
      if (!hid) break;
    }
  }

  function syncStageStripTypography() {
    if (!app.classList.contains("step-stage-focus")) {
      clearStageStripTypography();
      return;
    }
    if (!layoutZoomReady()) return;
    const k = layoutZoomK();
    const nameMinWorldW = STRIP_NAME_MIN_SCREEN_W_PX / k;
    world.querySelectorAll(".stage-col:not(.col-clipped)").forEach((col) => {
      const focus = col.classList.contains("stage-current");
      const num = col.querySelector(".stage-num");
      if (num && !num.classList.contains("edge-cut-hidden")) {
        const screenFs = clampScreenFontPx(focus ? FOCUS_NUM_FONT_SCREEN_PX : NEIGH_NUM_FONT_SCREEN_PX);
        num.style.fontSize = `${screenToWorldPx(screenFs, k)}px`;
      }
    });
  }

  function syncCalloutScreenTypography() {
    if (!app.classList.contains("step-stage-focus")) return;
    if (!layoutZoomReady()) return;
    const k = layoutZoomK();
    world.querySelectorAll(".intervention-callout").forEach((co) => {
      co.classList.remove("callout-focus", "callout-neighbour");
    });
    world.querySelectorAll(".intervention-callout:not(.callout-hidden)").forEach((co) => {
      const col = co.closest(".stage-col");
      if (!col || col.classList.contains("col-clipped")) return;
      const focus = col.classList.contains("stage-current");
      const screenPx = clampScreenFontPx(
        focus ? CALLOUT_FOCUS_SCREEN_PX : CALLOUT_NEIGH_SCREEN_PX
      );
      co.style.fontSize = `${screenToWorldPx(screenPx, k)}px`;
      co.classList.toggle("callout-focus", focus);
      co.classList.toggle("callout-neighbour", !focus);
    });
  }

  function enforceCalloutNameGap() {
    if (!app.classList.contains("step-stage-focus")) return;
    const k = layoutZoomK();
    const pad = 4;
    world.querySelectorAll(".stage-col").forEach((col) => {
      const callout = col.querySelector(".intervention-callout:not(.callout-hidden)");
      const name = col.querySelector(".stage-name");
      if (!callout || !name || name.classList.contains("edge-cut-hidden")) return;
      const cr = callout.getBoundingClientRect();
      const nr = name.getBoundingClientRect();
      if (cr.height < 2 || nr.height < 2) return;
      const overlap = cr.bottom - (nr.top - pad);
      if (overlap > 0.5) {
        const top = parseFloat(callout.style.top) || 0;
        callout.style.top = `${top - overlap / k}px`;
      }
    });
  }

  function enforceNumNameGap() {
    if (!app.classList.contains("step-stage-focus")) return;
    const k = layoutZoomK();
    world.querySelectorAll(".stage-col.stage-current").forEach((col) => {
      const num = col.querySelector(".stage-num");
      const name = col.querySelector(".stage-name");
      if (!num || !name) return;
      if (num.classList.contains("edge-cut-hidden") || name.classList.contains("edge-cut-hidden")) return;
      const nr = num.getBoundingClientRect();
      const nameR = name.getBoundingClientRect();
      if (nr.height < 2 || nameR.height < 2) return;
      const gap = nameR.top - nr.bottom;
      if (gap + 0.5 < MIN_NUM_NAME_GAP_SCREEN_PX) {
        const shift = (MIN_NUM_NAME_GAP_SCREEN_PX - gap) / k;
        const numTop = parseFloat(num.style.top) || 0;
        num.style.top = `${numTop - shift}px`;
        const callout = col.querySelector(".intervention-callout");
        if (callout) {
          const ct = parseFloat(callout.style.top) || 0;
          callout.style.top = `${ct - shift}px`;
        }
      }
    });
  }

  function enforceCalloutNumGap() {
    if (!app.classList.contains("step-stage-focus")) return;
    const k = layoutZoomK();
    world.querySelectorAll(".stage-col").forEach((col) => {
      const callout = col.querySelector(".intervention-callout:not(.callout-hidden)");
      const num = col.querySelector(".stage-num");
      if (!callout || !num || num.classList.contains("edge-cut-hidden")) return;
      const cr = callout.getBoundingClientRect();
      const nr = num.getBoundingClientRect();
      if (cr.height < 2 || nr.height < 2) return;
      const deficit = GAP_CALLOUT_NUM_SCREEN_PX - (nr.top - cr.bottom);
      if (deficit > 0.5) {
        const top = parseFloat(callout.style.top) || 0;
        callout.style.top = `${top - deficit / k}px`;
      }
    });
  }

  function syncEdgeClipLabels() {
    const step = D.presentation[stepIndex];
    if (step && mapColumnLabelsShowAll(step)) {
      world.querySelectorAll(".stage-name, .stage-num, .title-slot").forEach((el) => {
        el.classList.remove("edge-cut-hidden");
      });
      return;
    }
    if (!app.classList.contains("step-stage-focus")) {
      world.querySelectorAll(".edge-cut-hidden").forEach((el) => el.classList.remove("edge-cut-hidden"));
      return;
    }
    const vp = viewport.getBoundingClientRect();
    const safeL = vp.left + MAP_EDGE_FADE_PX + 6;
    const safeR = vp.right - MAP_EDGE_FADE_PX - 6;
    world.querySelectorAll(".stage-num, .stage-name, .intervention-callout").forEach((el) => {
      if (el.classList.contains("callout-hidden")) {
        el.classList.add("edge-cut-hidden");
        return;
      }
      const r = el.getBoundingClientRect();
      if (r.width < 1.5 || r.height < 1.5) {
        el.classList.add("edge-cut-hidden");
        return;
      }
      const inside = r.left >= safeL - 0.5 && r.right <= safeR + 0.5;
      el.classList.toggle("edge-cut-hidden", !inside);
    });
  }

  function syncStageColumnsInView() {
    if (!app.classList.contains("step-stage-focus")) {
      world.querySelectorAll(".stage-col.col-clipped").forEach((c) => c.classList.remove("col-clipped"));
      world.querySelectorAll(".edge-cut-hidden").forEach((el) => el.classList.remove("edge-cut-hidden"));
      return;
    }
    applyStageColumnClip();
    syncCalloutFit();
  }

  function syncCalloutPresentation(step) {
    const focus = step.stage;
    world.querySelectorAll(".intervention-callout").forEach((co) => {
      co.style.removeProperty("--callout-lift");
      const stack = co.classList.contains("intervention-stack");
      if (!stack) {
        co.classList.remove("callout-neighbour-short");
        return;
      }
      const si = +co.dataset.stage;
      const shortOnly = focus == null || si !== focus;
      co.classList.toggle("callout-neighbour-short", shortOnly);
    });
  }

  function syncCalloutFit() {
    const stepNow = D.presentation[stepIndex];
    syncCalloutPresentation(stepNow);
    if (hideAfterInterventionsForStep(stepNow)) {
      world.querySelectorAll(".intervention-callout").forEach((c) => {
        c.classList.add("callout-view-hidden");
      });
      const svg = document.getElementById("intervention-leaders");
      if (svg) svg.innerHTML = "";
      syncOverviewMapTypography();
      return;
    }
    world.querySelectorAll(".intervention-callout").forEach((c) => {
      c.classList.remove("callout-view-hidden");
    });
    world.querySelectorAll(".intervention-callout").forEach((c) => {
      if (!app.classList.contains("step-stage-focus")) {
        c.classList.remove("callout-hidden");
        c.style.removeProperty("--callout-nudge");
        c.classList.remove("callout-nudge-left", "callout-nudge-right");
        c.style.removeProperty("font-size");
      }
    });
    if (!app.classList.contains("step-stage-focus")) {
      if (app.classList.contains("step-overview") || app.classList.contains("step-compare")) {
        if (layoutZoomReady()) syncOverviewStripLayout(D.presentation[stepIndex]);
        else scheduleOverviewLayout();
      } else {
        clearStageStripTypography();
      }
      return;
    }
    if (!layoutZoomReady()) return;
    const vp = viewport.getBoundingClientRect();
    const margin = MAP_EDGE_FADE_PX + 14;
    const minL = vp.left + margin;
    const maxR = vp.right - margin;
    const k = layoutZoomK();
    world.querySelectorAll(".intervention-callout").forEach((callout) => {
      const col = callout.closest(".stage-col");
      callout.classList.remove("callout-hidden", "callout-nudge-left", "callout-nudge-right");
      callout.style.removeProperty("--callout-nudge");
      if (!col || col.classList.contains("col-clipped")) {
        callout.classList.add("callout-hidden");
        return;
      }
      let r = callout.getBoundingClientRect();
      if (r.width < 4) return;
      if (r.right > maxR) {
        const nudge = Math.ceil(r.right - maxR + 6);
        callout.style.setProperty("--callout-nudge", `${nudge}px`);
        callout.classList.add("callout-nudge-left");
        r = callout.getBoundingClientRect();
      } else if (r.left < minL) {
        const nudge = Math.ceil(minL - r.left + 6);
        callout.style.setProperty("--callout-nudge", `${nudge}px`);
        callout.classList.add("callout-nudge-right");
        r = callout.getBoundingClientRect();
      }
      if (r.right > maxR || r.left < minL) callout.classList.add("callout-hidden");
    });
    syncStageStripTypography();
    syncCalloutScreenTypography();
    syncCalloutBoxSize();
    if (app.classList.contains("step-stage-focus")) {
      syncStageNameAndIconBaseline(
        D.presentation[stepIndex],
        columnStripForMode("stage")
      );
      syncInterventionLeaders(columnStripForMode("stage"));
      syncCalloutScreenTypography();
      syncCalloutBoxSize();
      enforceCalloutNumGap();
      enforceCalloutNameGap();
      syncCalloutBoxSize();
      enforceCalloutNumGap();
      enforceCalloutNameGap();
      resolveCalloutStacking();
      syncCalloutBoxSize();
      enforceNumNameGap();
    }
    syncStageStripTypography();
    syncStageMapLines();
    syncEdgeClipLabels();
    if (stepNow && mapColumnLabelsShowAll(stepNow)) syncMapColumnLabels(stepNow);
    if (app.classList.contains("step-stage-focus")) {
      applyStageColumnClip("clip-only");
      world.querySelectorAll(".stage-col.col-clipped .intervention-callout").forEach((c) => {
        c.classList.add("callout-hidden");
      });
      resolveCalloutStacking();
      syncEdgeClipLabels();
      syncStageStickyNotes();
    }
  }

  function syncStageFocusLayoutComplete(step) {
    if (!step || step.stage == null) return;
    syncStageStripLayout(step);
    syncCalloutFit();
    syncStageHighlight(step.stage);
  }

  function captureStageLayoutSnapshot() {
    const cols = {};
    for (let i = 0; i < STAGE_N; i++) {
      const col = world.querySelector(`.stage-col[data-stage="${i}"]`);
      if (!col) continue;
      const ts = col.querySelector(".title-slot");
      const icons = col.querySelector(".stage-icons");
      const num = col.querySelector(".stage-num");
      const callout = col.querySelector(".intervention-callout");
      const name = col.querySelector(".stage-name");
      cols[i] = {
        titleTop: parseFloat(ts?.style.top) || 0,
        titleH: parseFloat(ts?.style.height) || TITLE_SLOT_H,
        iconsTop: parseFloat(icons?.style.top) || 0,
        numTop: parseFloat(num?.style.top) || 0,
        calloutTop: parseFloat(callout?.style.top) || 0,
        numFont: num?.style.fontSize || "",
        nameFont: name?.style.fontSize || "",
      };
    }
    let stripYVal = stripY;
    const pathStrip = world.querySelector(".path-strip");
    if (pathStrip) {
      const y1 = parseFloat(pathStrip.getAttribute("y1"));
      if (Number.isFinite(y1)) stripYVal = y1;
    }
    let highlight = null;
    return { cols, stripY: stripYVal, highlight };
  }

  function mixStageLayoutSnapshots(from, to, t) {
    const out = { cols: {}, stripY: from.stripY + (to.stripY - from.stripY) * t, highlight: null };
    for (let i = 0; i < STAGE_N; i++) {
      const a = from.cols[i];
      const b = to.cols[i];
      if (!a || !b) continue;
      out.cols[i] = {
        titleTop: a.titleTop + (b.titleTop - a.titleTop) * t,
        titleH: a.titleH + (b.titleH - a.titleH) * t,
        iconsTop: a.iconsTop + (b.iconsTop - a.iconsTop) * t,
        numTop: a.numTop + (b.numTop - a.numTop) * t,
        calloutTop: a.calloutTop + (b.calloutTop - a.calloutTop) * t,
        numFont: t >= 0.995 ? b.numFont : a.numFont,
        nameFont: t >= 0.995 ? b.nameFont : a.nameFont,
      };
    }
    if (from.highlight && to.highlight) {
      out.highlight = {
        left: from.highlight.left + (to.highlight.left - from.highlight.left) * t,
        width: from.highlight.width + (to.highlight.width - from.highlight.width) * t,
      };
    } else if (t >= 0.995 && to.highlight) {
      out.highlight = {
        left: to.highlight.left,
        width: to.highlight.width,
      };
    }
    return out;
  }

  function applyStageLayoutSnapshot(snap, duringLerp) {
    for (let i = 0; i < STAGE_N; i++) {
      const c = snap.cols[i];
      if (!c) continue;
      const col = world.querySelector(`.stage-col[data-stage="${i}"]`);
      if (!col) continue;
      const ts = col.querySelector(".title-slot");
      const icons = col.querySelector(".stage-icons");
      const num = col.querySelector(".stage-num");
      const callout = col.querySelector(".intervention-callout");
      const name = col.querySelector(".stage-name");
      if (ts) {
        ts.style.top = `${c.titleTop}px`;
        ts.style.height = `${c.titleH}px`;
      }
      if (icons) icons.style.top = `${c.iconsTop}px`;
      if (num) {
        num.style.top = `${c.numTop}px`;
        if (c.numFont) num.style.fontSize = c.numFont;
      }
      if (name && c.nameFont) name.style.fontSize = c.nameFont;
      if (callout) callout.style.top = `${c.calloutTop}px`;
    }
    world.querySelectorAll(".path-strip").forEach((line) => {
      line.setAttribute("y1", String(snap.stripY));
      line.setAttribute("y2", String(snap.stripY));
    });
    const focusCol = world.querySelector(".stage-col.stage-current");
    const focusIdx = focusCol ? +focusCol.dataset.stage : NaN;
    if (Number.isFinite(focusIdx)) syncStageHighlight(focusIdx);
    if (!duringLerp) {
      syncStageSpineToIconRow();
      syncInterventionLeaders(columnStripForMode("stage"));
    }
  }

  function columnInMapInsets(col, vp, margin, safeL, safeR) {
    if (col.classList.contains("stage-current")) return true;
    const r = col.getBoundingClientRect();
    let full =
      r.width > 12 &&
      r.left >= vp.left + margin &&
      r.right <= vp.right - margin;
    for (const sel of [".stage-num", ".stage-name", ".intervention-callout"]) {
      const el = col.querySelector(sel);
      if (!el || el.classList.contains("callout-hidden")) continue;
      const cr = el.getBoundingClientRect();
      if (cr.width < 2 || cr.height < 2) continue;
      if (cr.left < safeL - 0.5 || cr.right > safeR + 0.5) {
        full = false;
        break;
      }
    }
    return full;
  }

  function applyStageColumnClip(mode) {
    if (!app.classList.contains("step-stage-focus")) return;
    const vp = viewport.getBoundingClientRect();
    const margin = MAP_EDGE_FADE_PX + 12;
    const safeL = vp.left + MAP_EDGE_FADE_PX + 6;
    const safeR = vp.right - MAP_EDGE_FADE_PX - 6;
    world.querySelectorAll(".stage-col").forEach((col) => {
      if (col.classList.contains("stage-current")) {
        col.classList.remove("col-clipped");
        return;
      }
      const full = columnInMapInsets(col, vp, margin, safeL, safeR);
      if (mode === "clip-only") {
        if (!full) col.classList.add("col-clipped");
      } else {
        col.classList.toggle("col-clipped", !full);
      }
    });
  }

  function syncPersonaPinboard(step) {
    const board = document.getElementById("persona-pinboard");
    if (!board) return;
    const on =
      step.stage != null ||
      step.id === "before-journey" ||
      step.id === "compare" ||
      step.id === "overview" ||
      step.id === "before-intro";
    board.classList.toggle("is-hidden", !on);
    board.setAttribute("aria-hidden", on ? "false" : "true");
    if (!on) return;
    const si = frustrationStageForStep(step);
    function card(which) {
      const p = personaRecord(which);
      const v = frustrationVals(which, viewMode)[si];
      const col = frColor(v);
      const state = frLevelLabel(v);
      const track = `<div class="fr-gauge fr-gauge-prominent fr-gauge-track-only" aria-hidden="true">
        <div class="fg-track"><span class="fg-marker" style="top:${(1 - v) * 100}%;background:${col}"></span></div>
      </div>`;
      return `<div class="pin-persona" data-which="${which}">
        <button type="button" class="persona-hit pin-hit" data-which="${which}" aria-label="${esc(p.title)}">
          <img class="persona-face" src="${bust(`./${personaPortrait(p)}`)}" alt="" />
          <div class="lane-meta">
            <span class="lane-name">${esc(p.title)}</span>
            <span class="pin-fr-state" style="color:${col}">${esc(state)}</span>
          </div>
        </button>
      </div>`;
    }
    board.innerHTML = card("c") + card("a");
    board.querySelectorAll(".pin-hit").forEach((btn) => {
      btn.addEventListener("click", () => openPersonaModal(btn.dataset.which, step));
    });
    requestAnimationFrame(() => alignPersonaPinboard(step));
  }

  function syncInterventionLeaders(stripOpt) {
    const svg = document.getElementById("intervention-leaders");
    if (!svg) return;
    const strip =
      stripOpt ||
      columnStripForMode(stripModeForStep(D.presentation[stepIndex]));
    let html = "";
    const k = layoutZoomK();
    INTERVENTIONS.forEach((inv) => {
      const col = world.querySelector(`.stage-col[data-stage="${inv.stage}"]`);
      const callout = col?.querySelector(".intervention-callout");
      const num = col?.querySelector(".stage-num");
      const sx = STAGE_X[inv.stage];
      if (callout && num && mapStripLayoutActive()) {
        const numTop = parseFloat(num.style.top);
        const calloutTop = parseFloat(callout.style.top);
        if (Number.isFinite(numTop) && Number.isFinite(calloutTop)) {
          const calloutBottom = calloutTop + callout.getBoundingClientRect().height / k;
          html += `<line class="inv-leader-line" x1="${sx}" y1="${calloutBottom + 3}" x2="${sx}" y2="${numTop - 5}" stroke="${INK}" stroke-width="1.1"/>`;
          return;
        }
      }
      const L = stageStackLayout(inv.stage, strip);
      if (L.calloutTop == null) return;
      const calloutBottom = L.calloutTop + calloutHeight(inv);
      html += `<line class="inv-leader-line" x1="${sx}" y1="${calloutBottom + 3}" x2="${sx}" y2="${L.numTop - 5}" stroke="${INK}" stroke-width="1.1"/>`;
    });
    svg.innerHTML = html;
  }

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rngC = mulberry32(13801);
  const rngA = mulberry32(13802);

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function valueToY(band, v) {
    const vv = Math.max(0, Math.min(1, v));
    const innerH = band.bottom - band.top - 2 * FR_PAD;
    return band.top + FR_PAD + (1 - vv) * innerH;
  }

  function laneY(which, stageIdx) {
    const key = which === "c" ? "c" : "a";
    const band = key === "c" ? cBand : aBand;
    return valueToY(band, frustrationVals(key, viewMode)[stageIdx]);
  }

  function personaRecord(which) {
    return which === "c" || which === "complainant" ? D.complainant : D.accused;
  }

  function clampBandY(y, band) {
    const lo = band.top + FR_PAD;
    const hi = band.bottom - FR_PAD;
    return Math.max(lo, Math.min(hi, y));
  }

  function spikeY(y, band) {
    const margin = 6;
    return Math.max(band.top - margin, Math.min(band.bottom + margin, y));
  }

  function hexChannel(hex, shift) {
    return (parseInt(hex.slice(1), 16) >> shift) & 255;
  }

  function frColorInterp(v) {
    const t = Math.max(0, Math.min(1, v));
    const g = [hexChannel(FR_GREEN, 16), hexChannel(FR_GREEN, 8), hexChannel(FR_GREEN, 0)];
    const y = [hexChannel(FR_YELLOW, 16), hexChannel(FR_YELLOW, 8), hexChannel(FR_YELLOW, 0)];
    const r = [hexChannel(FR_RED, 16), hexChannel(FR_RED, 8), hexChannel(FR_RED, 0)];
    const a = t <= 0.5 ? g : y;
    const b = t <= 0.5 ? y : r;
    const u = t <= 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
    const mix = (i) => Math.round(a[i] + (b[i] - a[i]) * u);
    return `rgb(${mix(0)},${mix(1)},${mix(2)})`;
  }

  function catmullRomPoint(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return {
      x:
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
      y:
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
    };
  }

  function resampleCatmullRom(anchors, samplesPerSeg) {
    const n = samplesPerSeg || 8;
    if (anchors.length < 2) return anchors.slice();
    const out = [];
    for (let i = 0; i < anchors.length - 1; i++) {
      const p0 = anchors[Math.max(0, i - 1)];
      const p1 = anchors[i];
      const p2 = anchors[i + 1];
      const p3 = anchors[Math.min(anchors.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        if (i > 0 || j > 0) out.push(catmullRomPoint(p0, p1, p2, p3, j / n));
      }
    }
    out.push(anchors[anchors.length - 1]);
    return out;
  }

  function laneHash(which, seg, mid, salt) {
    let h =
      (which === "c" ? 0x9e3779b9 : 0x6a09e667) ^ (seg * 374761393) ^ (mid * 668265263) ^ salt;
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }

  function laneDenseAnchors(vals, band, before, which) {
    const key = which === "a" ? "a" : "c";
    const base = vals.map((v, i) => ({ x: STAGE_X[i], y: valueToY(band, v) }));
    const dense = [base[0]];
    for (let i = 0; i < base.length - 1; i++) {
      const a = base[i];
      const b = base[i + 1];
      const midCount = 3 + Math.floor(laneHash(key, i, 0, before ? 11 : 22) * 3);
      for (let j = 1; j <= midCount; j++) {
        const t = j / (midCount + 1);
        const x = a.x + (b.x - a.x) * t;
        const chordY = a.y + (b.y - a.y) * t;
        const rA = laneHash(key, i, j, before ? 5 : 9);
        const rB = laneHash(key, i, j + 17, before ? 3 : 7);
        const amp = 10 + rA * 15;
        const sign = rB > 0.48 ? 1 : -1;
        const soften = 0.45 + laneHash(key, i, j + 31, 1) * 0.55;
        const y = chordY + sign * amp * soften;
        dense.push({ x, y: clampBandY(y, band) });
      }
      dense.push(b);
    }
    return dense;
  }

  function lanePts(vals, band, before, which) {
    const smooth = resampleCatmullRom(laneDenseAnchors(vals, band, before, which), 6);
    return smooth.map((p) => ({ x: p.x, y: clampBandY(p.y, band) }));
  }

  function frustrationVals(which, view) {
    const lane = which === "c" ? D.complainant.frustration : D.accused.frustration;
    return view === "after" ? lane.after : lane.today;
  }

  const FR_GREEN = "#22c55e";
  const FR_YELLOW = "#facc15";
  const FR_RED = "#ef4444";

  function frLevel(v) {
    const t = Math.max(0, Math.min(1, v));
    if (t < 0.45) return "low";
    if (t < 0.65) return "mid";
    return "high";
  }

  function frColor(v) {
    return frColorInterp(v);
  }

  function personaPortrait(p) {
    return p.portrait || p.image;
  }

  function syncFrLineStrokeWidth() {
    if (!world) return;
    const k = Math.max(LAYOUT_ZOOM_READY, camera.getState().k);
    const mainSw = 7 / k;
    const ghostSw = 3 / k;
    world.querySelectorAll("#fr-layer .fr-seg").forEach((seg) => {
      const ghost =
        seg.classList.contains("fr-ghost-c") || seg.classList.contains("fr-ghost-a");
      seg.setAttribute("stroke-width", String(ghost ? ghostSw : mainSw));
    });
  }

  function frLevelLabel(v) {
    const L = frLevel(v);
    if (L === "low") return "Low";
    if (L === "mid") return "Middle";
    return "High";
  }

  function gaugeMarkup(v, prominent) {
    const col = frColor(v);
    const read = frLevelLabel(v);
    const prom = prominent ? " fr-gauge-prominent" : "";
    return `<div class="fr-gauge${prom}" aria-hidden="true">
      <span class="fg-label fg-top">High</span>
      <div class="fg-gauge-row">
        <div class="fg-track"><span class="fg-marker" style="top:${(1 - v) * 100}%;background:${col}"></span></div>
        <span class="fg-level-readout" style="color:${col};top:${(1 - v) * 100}%">${read}</span>
      </div>
      <span class="fg-label fg-bottom">Low</span>
    </div>`;
  }

  let beforeJourneyTokenStage = 0;
  let beforeJourneyPlaying = false;

  function lineTokensActive(step) {
    return step && (step.stage != null || step.id === "before-journey");
  }

  function presentationIndexForLaser(si) {
    if (si === 0) return 3;
    if (si >= 1 && si <= 4) return 3 + si;
    return 8;
  }

  function frAtX(x, vals) {
    if (x <= STAGE_X[0]) return vals[0];
    for (let i = 0; i < STAGE_N - 1; i++) {
      if (x >= STAGE_X[i] && x <= STAGE_X[i + 1]) {
        const t = (x - STAGE_X[i]) / (STAGE_X[i + 1] - STAGE_X[i]);
        return vals[i] + (vals[i + 1] - vals[i]) * t;
      }
    }
    return vals[STAGE_N - 1];
  }

  function frustrationStageForStep(step) {
    if (step.stage != null) return step.stage;
    if (step.id === "before-journey") return beforeJourneyTokenStage;
    if (step.id === "compare" || step.id === "overview" || step.id === "before-intro") {
      return STAGE_N - 1;
    }
    return 0;
  }

  function hideAfterInterventionsForStep(step) {
    return (
      viewMode === "before" &&
      (step.id === "before-journey" ||
        step.id === "before-intro" ||
        step.id === "overview" ||
        step.id === "compare")
    );
  }

  function syncFocusColumnCallouts(step) {
    const focus = step?.stage;
    const on = focus != null && stepIndex >= 4 && stepIndex <= 8;
    const hideAllOnMap = hideInMapStickiesOnFocusedAfter();
    world.querySelectorAll(".intervention-callout").forEach((co) => {
      if (!on) {
        co.classList.remove("callout-focus-hidden");
        return;
      }
      if (hideAllOnMap) {
        co.classList.add("callout-focus-hidden");
        return;
      }
      const si = +co.dataset.stage;
      co.classList.toggle("callout-focus-hidden", si !== focus);
    });
    const svg = document.getElementById("intervention-leaders");
    if (svg && on) {
      svg.querySelectorAll(".inv-leader-line").forEach((ln) => {
        const x = parseFloat(ln.getAttribute("x1"));
        const si = STAGE_X.findIndex((sx) => Math.abs(sx - x) < 1);
        const show = hideAllOnMap ? false : si === focus;
        ln.style.opacity = show ? "" : "0";
      });
    }
  }

  function syncAfterInterventionVisibility(step) {
    const hide = hideAfterInterventionsForStep(step);
    world.querySelectorAll(".intervention-callout").forEach((co) => {
      co.classList.toggle("callout-view-hidden", hide);
    });
    const svg = document.getElementById("intervention-leaders");
    if (svg) svg.style.opacity = hide ? "0" : "";
  }

  function viewKey(mView) {
    return mView === "after" ? "after" : "before";
  }

  function stageTitle(label) {
    const parts = {
      "Accused appears, gets bail": ["Accused appears,", "gets bail"],
      "Hearings and trial": ["Hearings and", "trial"],
      "Judgment or settlement": ["Judgment or", "settlement"],
      "Demand notice with First Step pack": ["Demand notice", "with First Step pack"],
      "Mediator or Lok Adalat": ["Mediator or", "Lok Adalat"],
      "No longer needed if settled": ["No longer needed", "if settled"],
    };
    if (parts[label]) return parts[label].map(esc).join("<br/>");
    const words = label.split(" ");
    if (words.length > 4) {
      const mid = Math.ceil(words.length / 2);
      return esc(words.slice(0, mid).join(" ")) + "<br/>" + esc(words.slice(mid).join(" "));
    }
    return esc(label);
  }

  function stageLabel(i, view) {
    if (view !== "after") return D.stages[i].name;
    if (D.afterGreyStages.includes(i)) return D.afterStageNames[i] || "No longer needed if settled";
    return D.afterStageNames[i] || D.stages[i].name;
  }

  function stageChromeTitle(stageIdx, view) {
    const st = D.stages[stageIdx];
    const primary = view === "after" ? stageLabel(stageIdx, "after") : st.name;
    const beforeName = st.name;
    const showBefore = view === "after" && primary !== beforeName;
    return { primary, beforeLine: showBefore ? `Before: ${beforeName}` : "" };
  }

  function panelStageCopy(stageIdx, view) {
    const st = D.stages[stageIdx];
    if (view !== "after") {
      return {
        whatHappens: st.whatHappens,
        narrative: st.beforeLine,
        narrativeLabel: "Before",
        people: st.people,
        timeLimit: st.timeLimit,
      };
    }
    const overlay = D.stageAfterPanel && D.stageAfterPanel[stageIdx];
    if (overlay) {
      return {
        whatHappens: overlay.whatHappens || st.whatHappens,
        narrative: overlay.afterLine || st.afterLine,
        narrativeLabel: "After",
        people: overlay.people || st.people,
        timeLimit: overlay.timeLimit !== undefined ? overlay.timeLimit : st.timeLimit,
      };
    }
    return {
      whatHappens: st.whatHappens,
      narrative: st.afterLine,
      narrativeLabel: "After",
      people: st.people,
      timeLimit: st.timeLimit,
    };
  }

  function iconsForStage(i, view) {
    const st = D.stages[i];
    if (view !== "after") return [...st.artefacts];
    if (D.afterGreyStages.includes(i)) return [...st.artefacts];
    if (i === 0) return [...st.artefacts];
    if (i === 1) {
      return [
        { name: "Demand notice", icon: "notice" },
        { name: "Demand notice with First Step pack", icon: "first_step_pack" },
      ];
    }
    if (i === 2) {
      return [
        { name: "15 day payment window", icon: "calendar" },
        { name: "Settlement Companion", icon: "settlement_companion" },
        { name: "QR response and referral pathway", icon: "qr" },
        { name: "Cost of delay sheet", icon: "cost_sheet" },
      ];
    }
    if (i === 3) return [{ name: "Mediator or Lok Adalat", icon: "mediator" }];
    if (i === 4) return [{ name: "Early settlement", icon: "handshake" }];
    return [...st.artefacts];
  }

  function renderIconButtons(i, arts) {
    const sz = arts.length >= 4 ? 34 : 40;
    return arts
      .map((a) => {
        const key = artefactKey(i, a) || a.icon;
        const k = D.artefactByKey[key] ? key : artefactKey(i, a);
        return `<button type="button" class="icon-btn" data-artefact="${esc(k || "")}" title="${esc(a.name)}">${iconImg(a.icon, sz)}</button>`;
      })
      .join("");
  }

  function artefactKey(stageIdx, art) {
    for (const a of D.artefacts) {
      if (a.stage === stageIdx && (a.name === art.name || a.icon === art.icon)) return a.key;
    }
    for (const a of D.artefacts) {
      if (a.icon === art.icon) return a.key;
    }
    return null;
  }

  function quoteLabel(q) {
    const s = (q.speaker || "").toLowerCase();
    if (s.includes("lawyer for the accused") || s.includes("accused's lawyer")) return "Accused's lawyer";
    if (s.includes("person owed money") || s.startsWith("a complainant")) return "Complainant";
    if (s.includes("complainant")) return "Complainant";
    if (s.includes("lawyer")) return "Lawyer";
    return (q.speaker || "").split(",")[0];
  }

  function iconImg(key, size) {
    return `<img class="art-icon" src="${bust(`./assets/icons/${key}.svg`)}" width="${size}" height="${size}" alt="" />`;
  }

  function buildMapHtml() {
    let s = "";
    s += `<svg class="edges-svg" width="${MAP_W}" height="${MAP_H}" aria-hidden="true">
      <defs>
        <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="${INK}" stroke-width="1" opacity="0.1"/>
        </pattern>
        <filter id="ink-rough">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="3" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/>
        </filter>
      </defs>`;
    s += `<g id="stage-strip">`;
    for (let i = 0; i < STAGE_N - 1; i++) {
      s += `<line class="path-strip" x1="${STAGE_X[i]}" y1="${stripY}" x2="${STAGE_X[i + 1]}" y2="${stripY}" stroke="${INK}" stroke-width="2" stroke-linecap="butt"/>`;
    }
    s += `</g><g id="spine-layer"></g><g id="fr-layer"></g></svg>`;

    function personaRail(which) {
      const p = which === "c" ? D.complainant : D.accused;
      const cy = which === "c" ? (cBand.top + cBand.bottom) / 2 : (aBand.top + aBand.bottom) / 2;
      const allies = `<div class="persona-allies">${p.allies
        .map((a) => `<span class="chip ally ${which === "a" ? "lav" : ""}">${esc(a.label)}</span>`)
        .join("")}</div>`;
      return `<div class="persona-rail" data-which="${which}" style="top:${cy}px">
        <button type="button" class="lane-persona persona-hit" data-which="${which}" aria-label="${esc(p.title)}">
          <img class="persona-face" src="${bust(`./${personaPortrait(p)}`)}" alt="" />
          <div class="lane-meta">
            <span class="lane-name">${esc(p.title)}</span>
            <span class="persona-level-word"></span>
          </div>
        </button>
      </div>`;
    }
    s += personaRail("c") + personaRail("a");

    s += `<svg class="intervention-leaders" width="${MAP_W}" height="${MAP_H}" aria-hidden="true" id="intervention-leaders"></svg>`;
    s += `<div id="stage-focus-marker" class="stage-focus-marker is-hidden" aria-hidden="true">
      <span class="stage-focus-pill"></span><span class="stage-focus-line"></span>
    </div>`;
    s += `<div id="quote-pin-layer" class="quote-pin-layer"></div>`;

    D.stickies.forEach((st, si) => {
      const sx = STAGE_X[st.stage];
      const top = st.stage === 6 ? cBand.top + 6 : cBand.top + 8;
      const left = st.stage === 6 ? sx + 42 : sx - 118;
      s += `<div class="sticky-note sticky-before-only" data-sticky="${si}" style="left:${left}px;top:${top}px">${st.lines.map(esc).join("<br/>")}</div>`;
    });

    for (let i = 0; i < STAGE_N; i++) {
      const st = D.stages[i];
      const left = STAGE_X[i] - COL_W / 2;
      const iconArts = iconsForStage(i, "before");
      const icons = renderIconButtons(i, iconArts);
      const L = stageStackLayout(i);
      const inv = L.inv;
      let calloutHtml = "";
      if (inv) {
        const short = inv.stack ? `<span class="callout-short">3 tools</span>` : "";
        const detail = inv.stack
          ? inv.lines.map((ln) => `<span class="callout-label callout-detail">${esc(ln)}</span>`).join("")
          : `<span class="callout-label callout-detail">${esc(inv.lines[0])}</span>`;
        const aria = inv.stack ? inv.lines.join(", ") : inv.lines[0];
        calloutHtml = `<button type="button" class="intervention-callout${inv.stack ? " intervention-stack" : ""}" data-stage="${i}" style="top:${L.calloutTop}px" aria-label="${esc(aria)}">${short}${detail}</button>`;
      }

      s += `<div class="stage-col" data-stage="${i}" style="left:${left}px;top:${MAP_TOP}px;height:${MAP_H - MAP_TOP}px">
        ${calloutHtml}
        <span class="stage-num" style="top:${L.numTop}px">${i + 1}</span>
        <div class="title-slot" style="top:${L.titleTop}px;height:${TITLE_SLOT_H}px">
          <h3 class="stage-name">${esc(mapColumnShortLabel(i, "before"))}</h3>
        </div>
        <div class="stage-icons icons-row" style="top:${L.iconsTop}px;height:${ICON_SLOT_H}px">${icons}</div>
      </div>`;
    }
    return s;
  }

  function polySvg(pts, cls, stroke, sw, cap, join, rough) {
    const points = pts.map((p) => `${p.x},${p.y}`).join(" ");
    const filt = rough ? ` filter="url(#ink-rough)"` : "";
    return `<polyline class="${cls}" points="${points}" data-point-count="${pts.length}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="${cap}" stroke-linejoin="${join}" stroke-miterlimit="12"${filt}/>`;
  }

  function fillPath(pts, band) {
    const floor = band.bottom;
    const d = pts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(" ");
    return `${d} L ${pts[pts.length - 1].x} ${floor} L ${pts[0].x} ${floor} Z`;
  }

  const GHOST_LINE_OP = 0.1;
  const GHOST_LINE_SW = 3;

  function coloredSegments(pts, vals, cls, _beforeLine, compareAfter, opts) {
    const o = opts || {};
    const sw = o.sw != null ? o.sw : 7;
    const lineOp = o.opacity != null ? o.opacity : compareAfter ? 0.92 : 1;
    let html = "";
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const segLen = Math.hypot(b.x - a.x, b.y - a.y);
      const steps = Math.max(1, Math.ceil(segLen / 12));
      for (let s = 0; s < steps; s++) {
        const t0 = s / steps;
        const t1 = (s + 1) / steps;
        const x0 = a.x + (b.x - a.x) * t0;
        const y0 = a.y + (b.y - a.y) * t0;
        const x1 = a.x + (b.x - a.x) * t1;
        const y1 = a.y + (b.y - a.y) * t1;
        const vm = frAtX((x0 + x1) * 0.5, vals);
        const col = frColorInterp(vm);
        const dash = "";
        html += `<line class="fr-seg ${cls}" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${lineOp}"${dash}/>`;
      }
    }
    return html;
  }

  function ghostLineHtml(which, ghostView) {
    const band = which === "c" ? cBand : aBand;
    const vals = frustrationVals(which, ghostView);
    const beforeLine = ghostView === "before";
    const pts = lanePts(vals, band, beforeLine, which);
    return coloredSegments(pts, vals, `fr-ghost-${which}`, beforeLine, false, {
      sw: GHOST_LINE_SW,
      opacity: 1,
    });
  }

  function renderMapGraphics(view, compare, focusStage) {
    const layer = document.getElementById("fr-layer");
    const spineLayer = document.getElementById("spine-layer");
    if (!layer) return;
    const modes = compare
      ? [
          { which: "c", view: "before", cls: "fr-compare-before-c" },
          { which: "a", view: "before", cls: "fr-compare-before-a" },
          { which: "c", view: "after", cls: "fr-compare-after-c" },
          { which: "a", view: "after", cls: "fr-compare-after-a" },
        ]
      : [
          { which: "c", view: view === "after" ? "after" : "before", cls: "fr-main-c" },
          { which: "a", view: view === "after" ? "after" : "before", cls: "fr-main-a" },
        ];
    let html = "";
    if (!compare) {
      const ghostView = view === "after" ? "before" : "after";
      html += ghostLineHtml("c", ghostView);
      html += ghostLineHtml("a", ghostView);
    }
    modes.forEach((m) => {
      const band = m.which === "c" ? cBand : aBand;
      const vals = frustrationVals(m.which, m.view);
      const beforeLine = m.view === "before";
      const pts = lanePts(vals, band, beforeLine, m.which);
      html += coloredSegments(pts, vals, m.cls, beforeLine, compare && m.view === "after");
      vals.forEach((v, i) => {
        const y = valueToY(band, v);
        const col = frColor(v);
        const focusCol = focusStage >= 0 && i === focusStage;
        const dotR = focusCol ? 14 : frLevel(v) === "high" ? 8 : frLevel(v) === "mid" ? 7 : 6;
        const strokeW = focusCol ? 3 : 1.5;
        const strokeCol = focusCol ? "#ffffff" : INK;
        const op = compare && m.view === "after" ? 0.9 : 1;
        html += `<circle class="fr-dot ${m.cls}-dot${focusCol ? " fr-dot-focus" : ""}" data-stage="${i}" data-which="${m.which}" cx="${STAGE_X[i]}" cy="${y}" r="${dotR}" fill="${col}" stroke="${strokeCol}" stroke-width="${strokeW}" opacity="${op}"/>`;
      });
    });
    layer.innerHTML = html;
    syncFrLineStrokeWidth();
    if (focusStage >= 0) {
      layer.querySelectorAll(".fr-dot").forEach((d) => {
        d.classList.toggle("fr-dot-dim", +d.dataset.stage !== focusStage);
      });
    }
    if (spineLayer) {
      const strip = columnStripForMode(stripModeForStep(D.presentation[stepIndex]));
      const spineViews = compare ? ["before", "after"] : [view === "after" ? "after" : "before"];
      let spines = "";
      for (let i = 0; i < STAGE_N; i++) {
        const L = stageStackLayout(i, strip);
        const upperEnd = L.spineUpperEnd;
        const lowerStart = L.spineLowerStart;
        spineViews.forEach((vk) => {
          const cy = valueToY(cBand, frustrationVals("c", vk)[i]);
          const ay = valueToY(aBand, frustrationVals("a", vk)[i]);
          const isAfter = vk === "after";
          const spineFocus = focusStage < 0 || i === focusStage;
          const op = compare ? (isAfter ? 0.38 : 0.52) : spineFocus ? 0.48 : 0.22;
          const dash = "";
          spines += `<line class="stage-spine" data-stage="${i}" x1="${STAGE_X[i]}" y1="${cy}" x2="${STAGE_X[i]}" y2="${upperEnd}" stroke="${INK}" stroke-width="1.15" opacity="${op}"${dash}/>`;
          spines += `<line class="stage-spine" data-stage="${i}" x1="${STAGE_X[i]}" y1="${lowerStart}" x2="${STAGE_X[i]}" y2="${ay}" stroke="${INK}" stroke-width="1.15" opacity="${op}"${dash}/>`;
        });
      }
      spineLayer.innerHTML = spines;
      syncStageMapLines();
    }
    syncInterventionLeaders();
    if (app.classList.contains("step-overview") || app.classList.contains("step-compare")) {
      if (layoutZoomReady()) syncOverviewStripLayout(D.presentation[stepIndex]);
      else scheduleOverviewLayout();
    }
  }

  function applyGaugeMarker(marker, v) {
    if (!marker) return;
    const topPct = (1 - v) * 100;
    marker.style.top = `${topPct}%`;
    marker.style.background = frColor(v);
    const gauge = marker.closest(".fr-gauge");
    const read = gauge?.querySelector(".fg-level-readout");
    if (read) {
      read.textContent = frLevelLabel(v);
      read.style.color = frColor(v);
      read.style.top = `${topPct}%`;
    }
  }

  function syncPersonaGauges(step) {
    const si = frustrationStageForStep(step);
    const k = Math.max(LAYOUT_ZOOM_READY, layoutZoomK());
    world.querySelectorAll(".persona-rail").forEach((rail) => {
      const v = frustrationVals(rail.dataset.which, viewMode)[si];
      const word = rail.querySelector(".persona-level-word");
      if (word) {
        word.textContent = frLevelLabel(v);
        word.style.color = frColor(v);
        word.style.fontSize = `${22 / k}px`;
      }
    });
    const board = document.getElementById("persona-pinboard");
    if (board && !board.classList.contains("is-hidden")) {
      board.querySelectorAll(".pin-persona").forEach((pin) => {
        const which = pin.dataset.which;
        const v = frustrationVals(which, viewMode)[si];
        const state = pin.querySelector(".pin-fr-state");
        if (state) {
          state.textContent = frLevelLabel(v);
          state.style.color = frColor(v);
          state.style.fontSize = `${22 / k}px`;
        }
      });
    }
  }

  let morphAnim = 0;
  let panelFadeAnim = 0;
  let stagePanelMode = "stage";

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function blendLanePts(smoothPts, jaggedPts, jagAmt) {
    return smoothPts.map((p, i) => ({
      x: p.x,
      y: p.y + ((jaggedPts[i]?.y ?? p.y) - p.y) * jagAmt,
    }));
  }

  function renderMorphFrame(vc, va, jagC, jagA, ggc, gga, ghostJgC, ghostJgA, clsC, clsA) {
    const pcS = lanePts(vc, cBand, false, "c");
    const pcJ = lanePts(vc, cBand, true, "c");
    const paS = lanePts(va, aBand, false, "a");
    const paJ = lanePts(va, aBand, true, "a");
    const pc = blendLanePts(pcS, pcJ, jagC);
    const pa = blendLanePts(paS, paJ, jagA);
    const gpcS = lanePts(ggc, cBand, false, "c");
    const gpcJ = lanePts(ggc, cBand, true, "c");
    const gpaS = lanePts(gga, aBand, false, "a");
    const gpaJ = lanePts(gga, aBand, true, "a");
    const gpc = blendLanePts(gpcS, gpcJ, ghostJgC);
    const gpa = blendLanePts(gpaS, gpaJ, ghostJgA);
    const layer = document.getElementById("fr-layer");
    if (!layer) return;
    let html = coloredSegments(gpc, ggc, "fr-ghost-c", ghostJgC > 0.5, false, {
      sw: GHOST_LINE_SW,
      opacity: 1,
    });
    html += coloredSegments(gpa, gga, "fr-ghost-a", ghostJgA > 0.5, false, {
      sw: GHOST_LINE_SW,
      opacity: 1,
    });
    html += coloredSegments(pc, vc, clsC, jagC > 0.5, false);
    html += coloredSegments(pa, va, clsA, jagA > 0.5, false);
    vc.forEach((v, i) => {
      html += `<circle class="fr-dot fr-main-c-dot" data-stage="${i}" data-which="c" cx="${STAGE_X[i]}" cy="${valueToY(cBand, v)}" r="7" fill="${frColor(v)}" stroke="${INK}" stroke-width="1.5"/>`;
    });
    va.forEach((v, i) => {
      html += `<circle class="fr-dot fr-main-a-dot" data-stage="${i}" data-which="a" cx="${STAGE_X[i]}" cy="${valueToY(aBand, v)}" r="7" fill="${frColor(v)}" stroke="${INK}" stroke-width="1.5"/>`;
    });
    layer.innerHTML = html;
    syncFrLineStrokeWidth();
    syncInterventionLeaders();
    const step = D.presentation[stepIndex];
    const focus = step.stage != null ? step.stage : -1;
    if (focus >= 0) {
      layer.querySelectorAll(".fr-dot").forEach((d) => {
        d.classList.toggle("fr-dot-dim", +d.dataset.stage !== focus);
      });
    }
  }

  function stageContentDiffers(i, fromV, toV) {
    return (
      stageLabel(i, fromV) !== stageLabel(i, toV) ||
      JSON.stringify(iconsForStage(i, fromV).map((a) => a.icon)) !==
        JSON.stringify(iconsForStage(i, toV).map((a) => a.icon))
    );
  }

  function animateViewChange(fromView, toView, step) {
    cancelAnimationFrame(morphAnim);
    app.classList.add("view-morphing");
    const fromC = frustrationVals("c", fromView);
    const fromA = frustrationVals("a", fromView);
    const toC = frustrationVals("c", toView);
    const toA = frustrationVals("a", toView);
    const ghostStartC = frustrationVals("c", fromView === "before" ? "after" : "before");
    const ghostStartA = frustrationVals("a", fromView === "before" ? "after" : "before");
    const ghostEndC = frustrationVals("c", toView === "before" ? "after" : "before");
    const ghostEndA = frustrationVals("a", toView === "before" ? "after" : "before");
    const dur = 820;
    const t0 = performance.now();
    const focusStage = frustrationStageForStep(step);

    if (stagePanelMode === "stage" && step.stage != null) {
      syncPanelHead(step.stage);
      syncStagePanelFoot(step);
      refreshStagePanelContent(step, true);
    }

    world.querySelectorAll(".stage-col").forEach((col) => {
      const i = +col.dataset.stage;
      if (stageContentDiffers(i, fromView, toView)) {
        col.classList.add("stage-view-animate");
        col.style.setProperty("--stagger", `${i * 60}ms`);
      }
    });

    const cam0 = camera.getState();
    const stageCam = step.stage != null ? cameraTargetForStep(step) : null;
    const jagToEnd = toView === "before" ? 1 : 0;
    const jagFromEnd = toView === "before" ? 0 : 1;
    const ghostJagToEnd = toView === "before" ? 0 : 1;
    const ghostJagFromEnd = toView === "before" ? 1 : 0;

    function stepFrame(now) {
      const u = Math.min(1, (now - t0) / dur);
      const e = easeInOut(u);
      const mix = (f, t) => f.map((v, i) => v + (t[i] - v) * e);
      const vc = mix(fromC, toC);
      const va = mix(fromA, toA);
      const jagTo = toView === "before" ? e : 1 - e;
      const jagFrom = toView === "before" ? 1 - e : e;
      const ggc = mix(ghostStartC, ghostEndC);
      const gga = mix(ghostStartA, ghostEndA);
      const ghostJagTo = toView === "before" ? 1 - e : e;
      const ghostJagFrom = toView === "before" ? e : 1 - e;
      renderMorphFrame(
        vc,
        va,
        jagTo,
        jagFrom,
        ggc,
        gga,
        ghostJagTo,
        ghostJagFrom,
        "fr-main-c",
        "fr-main-a"
      );

      const si = frustrationStageForStep(step);
      syncMorphGauges(si, vc, va, e);
      if (step.stage != null && stageCam) {
        camera.setState({ k: stageCam.k, x: stageCam.x, y: stageCam.y });
        alignPersonaPinboard(step);
        placeLineTokensAtVals(si, vc, va);
      }
      if (u < 1) {
        morphAnim = requestAnimationFrame(stepFrame);
      } else {
        app.classList.remove("view-morphing");
        if (stageCam) camera.setState(stageCam);
        else camera.setState({ k: cam0.k, x: cam0.x, y: cam0.y });
        renderMorphFrame(
          toC,
          toA,
          jagToEnd,
          jagFromEnd,
          ghostEndC,
          ghostEndA,
          ghostJagToEnd,
          ghostJagFromEnd,
          "fr-main-c",
          "fr-main-a"
        );
        applyContent();
        syncFocusedAfterStageClass(step);
        syncInMapStickyVisibility(step);
        syncFocusColumnCallouts(step);
        renderMapGraphics(toView, false, focusStage);
        syncInterventionLeaders();
        syncPersonaGauges(step);
        syncBottomBarTitle(step);
        if (stagePanelMode === "stage" && step.stage != null) {
          syncPanelHead(step.stage);
        }
        if (step.stage != null) {
          syncStageColumnsInView();
          alignPersonaPinboard(step);
          enforcePersonaContentGap();
          syncLineTokensForStep(step, toView);
        }
        updatePanelScrollFade();
      }
    }
    morphAnim = requestAnimationFrame(stepFrame);
  }

  function syncMorphGauges(si, vc, va, e) {
    const mixV = (which) => {
      const key = which === "c" ? vc[si] : va[si];
      return key;
    };
    world.querySelectorAll(".persona-rail .fg-marker").forEach((m) => {
      const rail = m.closest(".persona-rail");
      if (!rail) return;
      const which = rail.dataset.which;
      const v = mixV(which);
      m.style.top = `${(1 - v) * 100}%`;
      m.style.background = frColor(v);
    });
    const board = document.getElementById("persona-pinboard");
    if (board && !board.classList.contains("is-hidden")) {
      ["c", "a"].forEach((w) => {
        const pin = board.querySelector(`.fg-marker`);
        const markers = board.querySelectorAll(`.pin-persona[data-which="${w}"] .fg-marker`);
        const v = w === "c" ? vc[si] : va[si];
        markers.forEach((m) => {
          m.style.top = `${(1 - v) * 100}%`;
          m.style.background = frColor(v);
        });
      });
      alignPersonaPinboard(D.presentation[stepIndex]);
    }
  }

  function slideBandInsetTop() {
    return mapTitleBandHeight() + 12;
  }

  function getCameraInsets() {
    const step = D.presentation[stepIndex];
    const stageFocus = step && (step.stage != null || step.id === "before-journey");
    const band = slideBandInsetTop();
    if (stageFocus) {
      return {
        left: PERSONA_CONTENT_GAP_PX,
        top: band + 8,
        right: MAP_EDGE_FADE_PX,
        bottom: 58,
      };
    }
    if (step && step.id === "compare") {
      const pinW =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--persona-pin-w")) ||
        LANE_RAIL_W;
      return {
        left: pinW + 8,
        top: band + 6,
        right: 12,
        bottom: 48,
      };
    }
    if (step && step.id === "overview") {
      const pinW =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--persona-pin-w")) ||
        LANE_RAIL_W;
      return {
        left: pinW + 8,
        top: band + 8,
        right: sidebarOpen ? 380 + 16 : 16,
        bottom: 88,
      };
    }
    return {
      left: 16,
      top: band + 6,
      right: sidebarOpen ? 380 + 16 : 16,
      bottom: 58,
    };
  }

  function tourShot(step) {
    switch (step.id) {
      case "overview":
      case "compare":
        return { box: overviewMapBox, pad: 22, ms: 840, solo: false, maxK: 1.14 };
      case "personas":
        return { box: overviewMapBox, pad: 40, ms: 780, solo: false, maxK: 1.06 };
      case "before-intro":
        return { box: overviewMapBox, pad: 32, ms: 760, solo: false };
      case "before-journey":
        return { box: overviewMapBox, pad: 28, ms: 640, solo: false };
      default:
        if (step.stage != null) {
          const box = stageViewBox(step.stage, getCameraInsets());
          return {
            box,
            pad: 16,
            ms: 700,
            solo: false,
            maxK: 2.05,
            focusX: STAGE_X[step.stage],
            focusBias: STAGE_FOCUS_BIAS,
          };
        }
        return { box: overviewMapBox, pad: 36, ms: 800, solo: false };
    }
  }

  function stagePanelActive(step) {
    return step.stage != null;
  }

  function htmlStageChanged(i) {
    const st = D.stages[i];
    const fsPieces = D.artefacts.filter((a) => a.firstStep && a.stage === i);
    let html = `<p>${esc(st.whatWeChanged)}</p>`;
    html += `<section><h3>Before</h3><p>${esc(st.beforeLine)}</p></section>`;
    html += `<section><h3>After</h3><p>${esc(st.afterLine)}</p></section>`;
    if (fsPieces.length) {
      html += `<section><h3>First Step pieces</h3><ul>${fsPieces.map((a) => `<li>${iconImg(a.icon, 28)} ${esc(a.name)}</li>`).join("")}</ul></section>`;
    }
    const cost = D.artefactByKey.cost_sheet;
    if (i === 2 && cost && cost.quotes) {
      html += `<section><h3>Cost of delay quotes</h3>`;
      cost.quotes.forEach((q) => {
        html += `<blockquote><span class="quote-who">${esc(quoteLabel(q))}</span><p>${esc(q.text)}</p></blockquote>`;
      });
      html += `</section>`;
    }
    return html;
  }

  function stagePanelShowChangedFoot(step) {
    return step.stage != null && viewMode === "after" && !!interventionForStage(step.stage);
  }

  function panelArtefactsHtml(stageIdx, view) {
    const arts = iconsForStage(stageIdx, view);
    if (!arts.length) return "";
    const items = arts
      .map((a) => {
        const key = artefactKey(stageIdx, a) || a.icon;
        const k = D.artefactByKey[key] ? key : artefactKey(stageIdx, a);
        return `<button type="button" class="panel-artefact-btn" data-artefact="${esc(k || "")}">${iconImg(a.icon, 40)}<span class="panel-artefact-name">${esc(a.name)}</span></button>`;
      })
      .join("");
    return `<div class="panel-artefact-list">${items}</div>`;
  }

  function buildStagePanelBodyHtml(step) {
    const st = D.stages[step.stage];
    const copy = panelStageCopy(step.stage, viewMode);
    const people = copy.people.map((p) => `<span class="chip people">${esc(p)}</span>`).join("");
    return `<section class="panel-people"><div class="people-chips">${people}</div></section>
      ${panelArtefactsHtml(step.stage, viewMode)}
      ${panelOneQuoteHtml(st, step.stage)}`;
  }

  const PANEL_QUOTE_SHORT = 96;

  function panelOneQuoteHtml(st, stageIdx) {
    const q = st.complainantQuote?.text
      ? st.complainantQuote
      : st.accusedQuote?.text
        ? st.accusedQuote
        : null;
    if (!q?.text) return "";
    const text = q.text;
    const who = esc(quoteLabel(q));
    if (text.length <= PANEL_QUOTE_SHORT) {
      return `<blockquote class="panel-quote panel-quote-solo"><span class="quote-who">${who}</span><p>${esc(text)}</p></blockquote>`;
    }
    const excerpt = `${text.slice(0, PANEL_QUOTE_SHORT).trim()}...`;
    const uid = `pq-${stageIdx}`;
    return `<blockquote class="panel-quote panel-quote-solo panel-quote-expandable">
      <span class="quote-who">${who}</span>
      <p class="panel-quote-excerpt">${esc(excerpt)}</p>
      <button type="button" class="panel-quote-toggle" data-quote-for="${uid}" aria-expanded="false">Read full quote</button>
      <p class="panel-quote-full is-hidden" id="${uid}">${esc(text)}</p>
    </blockquote>`;
  }

  function htmlArtefactPanel(key, stageIdx) {
    const a = D.artefactByKey[key];
    if (!a) return "";
    const afterText = a.after != null ? a.after : D.meta.noChangeText;
    const stageLine =
      stageIdx != null ? `<p class="panel-art-stage">${esc(stageLabel(stageIdx, viewMode))}</p>` : "";
    let html = `<button type="button" class="panel-back" id="stage-panel-back">← Back to stage</button>`;
    html += stageLine;
    html += `<div class="side-icon">${iconImg(a.icon, 56)}</div>`;
    html += `<h3 class="panel-art-title">${esc(a.name)}</h3>`;
    html += `<section><h3>What it is</h3><p>${esc(a.whatItIs)}</p></section>`;
    html += `<section><h3>What it isn't</h3><p>${esc(a.whatItIsnt)}</p></section>`;
    html += `<section><h3>Before</h3><p>${esc(a.before)}</p></section>`;
    html += `<section><h3>After</h3><p>${esc(afterText)}</p></section>`;
    if (a.whatWeChanged) {
      html += `<section><h3>What we changed</h3><p>${esc(a.whatWeChanged)}</p></section>`;
    }
    if (a.quotes) {
      html += `<section><h3>Quotes</h3>`;
      a.quotes.forEach((q) => {
        html += `<blockquote><span class="quote-who">${esc(quoteLabel(q))}</span><p>${esc(q.text)}</p></blockquote>`;
      });
      html += `</section>`;
    }
    return html;
  }

  function openArtefactInStagePanel(key) {
    const step = D.presentation[stepIndex];
    const a = D.artefactByKey[key];
    if (!a) return;
    if (step.stage == null) {
      sidebarArtefact(key);
      return;
    }
    stagePanelMode = "artefact";
    closeStagePanelOverlay();
    syncPanelHead(step.stage, a.name);
    syncStagePanelFoot(null);
    const artefactHtml = htmlArtefactPanel(key, step.stage);
    swapPanelBody(artefactHtml);
    const wireBack = () => {
      document.getElementById("stage-panel-back")?.addEventListener(
        "click",
        () => {
          stagePanelMode = "stage";
          syncPanelHead(step.stage);
          syncStagePanelFoot(step);
          swapPanelBody(buildStagePanelBodyHtml(step));
          const scroll = document.getElementById("stage-panel-scroll");
          if (scroll) scroll.scrollTop = 0;
          updatePanelScrollFade();
        },
        { once: true }
      );
    };
    if (prefersReducedMotion()) wireBack();
    else window.setTimeout(wireBack, PANEL_FADE_OUT_MS + PANEL_FADE_IN_MS + 20);
  }

  const PANEL_FADE_OUT_MS = 120;
  const PANEL_FADE_IN_MS = 180;
  const PANEL_SETTLE_PX = 5;
  let panelSwapToken = 0;

  function swapPanelBody(html) {
    const stack = document.getElementById("panel-body-stack");
    if (!stack) return;
    const active =
      stack.querySelector(".panel-pane.is-active") ||
      document.getElementById("stage-panel-body");
    if (!active) return;

    panelSwapToken += 1;
    const token = panelSwapToken;
    cancelAnimationFrame(panelFadeAnim);

    if (prefersReducedMotion()) {
      active.id = "stage-panel-body";
      active.className = "stage-panel-body panel-pane is-active";
      active.style.opacity = "";
      active.style.transform = "";
      active.innerHTML = html;
      updatePanelScrollFade();
      return;
    }

    stack.style.minHeight = `${active.offsetHeight}px`;
    active.classList.remove("is-active");
    active.classList.add("panel-pane-fading-out");
    active.style.opacity = "0";

    window.setTimeout(() => {
      if (token !== panelSwapToken) return;
      active.remove();
      const incoming = document.createElement("div");
      incoming.id = "stage-panel-body";
      incoming.className = "stage-panel-body panel-pane is-active panel-pane-fading-in";
      incoming.innerHTML = html;
      incoming.style.opacity = "0";
      incoming.style.transform = `translateY(${PANEL_SETTLE_PX}px)`;
      stack.appendChild(incoming);
      stack.style.minHeight = "";

      requestAnimationFrame(() => {
        if (token !== panelSwapToken) return;
        incoming.style.opacity = "1";
        incoming.style.transform = "translateY(0)";
      });

      window.setTimeout(() => {
        if (token !== panelSwapToken) return;
        incoming.classList.remove("panel-pane-fading-in");
        incoming.style.opacity = "";
        incoming.style.transform = "";
        updatePanelScrollFade();
      }, PANEL_FADE_IN_MS);
    }, PANEL_FADE_OUT_MS);
  }

  function refreshStagePanelContent(step, animate) {
    if (!stagePanelActive(step) || stagePanelMode !== "stage") return;
    syncPanelHead(step.stage);
    syncStagePanelFoot(step);
    const html = buildStagePanelBodyHtml(step);
    if (animate && !prefersReducedMotion()) {
      swapPanelBody(html);
    } else {
      const body = document.getElementById("stage-panel-body");
      if (body) body.innerHTML = html;
    }
    updatePanelScrollFade();
  }

  function syncPanelHead(stageIdx, titleOverride) {
    const meta = stageChromeTitle(stageIdx, viewMode);
    const kicker = document.getElementById("stage-panel-kicker");
    if (kicker) {
      kicker.textContent = viewMode === "after" ? "After" : "Stage";
      kicker.classList.toggle("is-hidden", false);
    }
    const beforeEl = document.getElementById("stage-panel-before");
    if (beforeEl) {
      beforeEl.textContent = "";
      beforeEl.classList.add("is-hidden");
    }
    document.getElementById("stage-panel-title").textContent = titleOverride || meta.primary;
  }

  function syncStagePanelFoot(step) {
    const foot = document.querySelector(".stage-panel-foot");
    if (!foot) return;
    const show = step && stagePanelShowChangedFoot(step);
    foot.classList.toggle("is-hidden", !show);
  }

  function syncBottomBarTitle(_step) {}

  function syncPeopleSlide() {
    const fill = (which, p) => {
      const img = document.getElementById(which === "c" ? "people-portrait-c" : "people-portrait-a");
      const name = document.getElementById(which === "c" ? "people-name-c" : "people-name-a");
      const src = bust(`./${personaPortrait(p)}`);
      if (img) {
        img.src = src;
        img.loading = "eager";
      }
      if (name) name.textContent = p.title;
    };
    fill("c", D.complainant);
    fill("a", D.accused);
  }

  function syncMapAreaBelowNav() {
    const nav = document.querySelector(".jump-nav");
    if (!nav) return;
    const bottom = Math.ceil(nav.getBoundingClientRect().bottom + 8);
    document.documentElement.style.setProperty("--map-area-top", `${bottom}px`);
  }

  function syncSlideChrome(step) {
    const heading = document.getElementById("slide-heading");
    const lead = document.getElementById("slide-lead");
    const chrome = document.getElementById("slide-chrome");
    const people = document.getElementById("people-slide");
    const onPeople = step.id === "personas";
    const showBand = !onPeople;
    app.classList.toggle("map-title-band-on", showBand);
    if (people) {
      people.classList.toggle("is-hidden", !onPeople);
      people.setAttribute("aria-hidden", onPeople ? "false" : "true");
    }
    if (chrome) {
      chrome.classList.toggle("is-hidden", !showBand);
      chrome.setAttribute("aria-hidden", showBand ? "false" : "true");
    }
    if (showBand && heading) {
      heading.textContent = step.heading || step.title || "";
    }
    if (lead) {
      lead.textContent = "";
      lead.classList.add("is-hidden");
    }
    if (onPeople) syncPeopleSlide();
    syncMapAreaBelowNav();
    requestAnimationFrame(() => {
      syncMapAreaBelowNav();
      const h = mapTitleBandHeight();
      document.documentElement.style.setProperty("--map-title-band-h", `${h}px`);
    });
  }

  function cameraXForStagePan(stageIdx, k) {
    const vpr = viewport.getBoundingClientRect();
    const bias = 0.4;
    const cx = vpr.width * bias;
    return cx - STAGE_X[stageIdx] * k;
  }

  function updateBeforeJourneyStickies(stageIdx) {
    world.querySelectorAll(".sticky-note").forEach((el) => {
      const si = +el.dataset.sticky;
      const stage = D.stickies[si]?.stage;
      const show = viewMode === "before" && stage != null && stageIdx >= stage;
      el.style.visibility = show ? "visible" : "hidden";
    });
  }

  function settleBeforeJourneyFrame(step) {
    beforeJourneyTokenStage = 7;
    const fit = camera.resolveBoxTarget(overviewMapBox, 22, false, { maxK: 1.02 });
    camera.setState({ k: fit.k, y: fit.y, x: fit.x });
    syncLineTokensForStep(step, "before");
    alignPersonaPinboard(step);
    syncMapColumnLabels(step);
    refreshLineTokenScreen();
    scheduleOverviewLayout();
    requestAnimationFrame(() => {
      refreshLineTokenScreen();
      syncMapColumnLabels(step);
    });
  }

  function playBeforeJourneyAnimation(step, onDone) {
    if (prefersReducedMotion()) {
      beforeJourneyTokenStage = 7;
      updateBeforeJourneyStickies(7);
      syncLineTokensForStep(step, viewMode);
      syncPersonaGauges(step);
      if (onDone) onDone();
      return;
    }
    beforeJourneyPlaying = true;
    navLock = true;
    syncNavButtons();
    const totalMs = 6200;
    const t0 = performance.now();
    const panTarget = camera.resolveBoxTarget(overviewMapBox, 24, false, { maxK: 1.12 });
    const k = panTarget.k;
    const y = panTarget.y;
    const valsC = frustrationVals("c", "before");
    const valsA = frustrationVals("a", "before");
    const fromX = cameraXForStagePan(0, k);
    const toX = cameraXForStagePan(7, k);
    beforeJourneyTokenStage = 0;
    camera.setState({ k, y, x: fromX });
    syncPersonaPinboard(step);
    alignPersonaPinboard(step);
    syncLineTokensForStep(step, "before");
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / totalMs);
      const stageF = t * 7;
      const si = Math.min(7, Math.floor(stageF + 1e-6));
      const localT = Math.min(1, stageF - si);
      beforeJourneyTokenStage = si;
      const x = fromX + (toX - fromX) * t;
      camera.setState({ k, y, x });
      alignPersonaPinboard(step);
      if (si < 7) placeLineTokensAtVals(si, valsC, valsA, si, si + 1, localT);
      else placeLineTokensAtVals(7, valsC, valsA);
      syncPersonaGauges(step);
      updateBeforeJourneyStickies(si);
      refreshLineTokenScreen();
      if (t < 1) requestAnimationFrame(tick);
      else {
        beforeJourneyTokenStage = 7;
        const fit = camera.resolveBoxTarget(overviewMapBox, 22, false, { maxK: 1.02 });
        camera.setState({ k: fit.k, y: fit.y, x: fit.x });
        placeLineTokensAtVals(7, valsC, valsA);
        alignPersonaPinboard(step);
        refreshLineTokenScreen();
        syncMapColumnLabels(step);
        requestAnimationFrame(() => {
          refreshLineTokenScreen();
          syncMapColumnLabels(step);
          scheduleOverviewLayout();
        });
        beforeJourneyPlaying = false;
        navLock = false;
        syncNavButtons();
        if (onDone) onDone();
      }
    };
    requestAnimationFrame(tick);
  }

  function syncStagePanel(step) {
    const panel = document.getElementById("stage-panel");
    const on = stagePanelActive(step);
    panel.setAttribute("aria-hidden", on ? "false" : "true");
    app.classList.toggle("stage-panel-open", on);
    if (!on) {
      closeStagePanelOverlay();
      stagePanelMode = "stage";
      syncStagePanelFoot(null);
      return;
    }
    if (stagePanelMode === "artefact") return;
    stagePanelMode = "stage";
    closeStagePanelOverlay();
    syncPanelHead(step.stage);
    syncStagePanelFoot(step);
    document.getElementById("stage-panel-body").innerHTML = buildStagePanelBodyHtml(step);
    const scroll = document.getElementById("stage-panel-scroll");
    if (scroll) scroll.scrollTop = 0;
    updatePanelScrollFade();
  }

  function closeStagePanelOverlay() {
    const el = document.getElementById("stage-panel-overlay");
    el.classList.add("is-hidden");
    el.setAttribute("aria-hidden", "true");
    app.classList.remove("stage-panel-overlay-open");
    updatePanelScrollFade();
  }

  function updatePanelScrollFade() {
    const sc = document.getElementById("stage-panel-scroll");
    const ov = document.getElementById("stage-panel-overlay-body");
    [sc, ov].forEach((el) => {
      if (!el) return;
      const overflow = el.scrollHeight > el.clientHeight + 4;
      el.classList.toggle("has-scroll", overflow);
    });
  }

  function openStageChangedOverlay(i) {
    document.getElementById("stage-panel-overlay-body").innerHTML = htmlStageChanged(i);
    const el = document.getElementById("stage-panel-overlay");
    el.classList.remove("is-hidden");
    el.setAttribute("aria-hidden", "false");
    app.classList.add("stage-panel-overlay-open");
    updatePanelScrollFade();
  }

  function syncStageHighlight(focus) {
    const marker = world.querySelector("#stage-focus-marker");
    if (!marker) return;
  const step = D.presentation[stepIndex];
    if (focus < 0 || !app.classList.contains("step-stage-focus") || step?.stage == null) {
      marker.classList.add("is-hidden");
      marker.setAttribute("aria-hidden", "true");
      return;
    }
    if (viewMode === "after") {
      marker.classList.add("is-hidden");
      marker.setAttribute("aria-hidden", "true");
      return;
    }
    marker.classList.remove("is-hidden");
    marker.setAttribute("aria-hidden", "false");
    const strip = columnStripForMode(stripModeForStep(step));
    const L = stageStackLayout(focus, strip);
    const x = STAGE_X[focus];
    const top = (L.calloutTop != null ? L.calloutTop : strip.calloutZoneTop) - 10;
    const bottom = strip.iconsBottom + 28;
    marker.style.left = `${x}px`;
    marker.style.top = `${top}px`;
    marker.style.height = `${Math.max(120, bottom - top)}px`;
    const pill = marker.querySelector(".stage-focus-pill");
    if (pill) pill.textContent = mapColumnShortLabel(focus, viewMode);
  }

  function syncQuotePins() {
    const layer = world.querySelector("#quote-pin-layer");
    if (layer) layer.innerHTML = "";
  }

  function personaAlliesTags(which) {
    const p = personaRecord(which);
    return (p.allies || [])
      .map((a) => `<span class="chip ally ${which === "a" ? "lav" : ""}">${esc(a.label || a)}</span>`)
      .join("");
  }

  function personaFeelAtStage(which, step) {
    if (step.stage == null) return "";
    const st = D.stages[step.stage];
    return viewMode === "after" ? st.afterLine : st.beforeLine;
  }

  function personaCardHtml(which, step) {
    const p = personaRecord(which);
    const feel =
      step.stage != null && viewMode === "after"
        ? panelStageCopy(step.stage, viewMode).narrative
        : personaFeelAtStage(which, step);
    const feelBlock = feel
      ? `<section><h3>At this stage</h3><p>${esc(feel)}</p></section>`
      : "";
    return `<article class="persona-popup-card" data-which="${which}">
      <button type="button" class="persona-popup-close" aria-label="Close">×</button>
      <img class="persona-popup-img" src="${bust(`./${p.image}`)}" alt="" />
      <h3>${esc(p.title)}</h3>
      <p class="persona-popup-intro">${esc(p.summary || "")}</p>
      <div class="persona-popup-allies">${personaAlliesTags(which)}</div>
      ${feelBlock}
    </article>`;
  }

  let personaModalOpen = false;

  function openPersonaModal(whichList, step) {
    const modal = document.getElementById("persona-modal");
    const cards = document.getElementById("persona-modal-cards");
    const list = Array.isArray(whichList) ? whichList : [whichList];
    cards.innerHTML = list.map((w) => personaCardHtml(w, step)).join("");
    cards.classList.toggle("dual", list.length > 1);
    modal.classList.remove("is-hidden");
    modal.setAttribute("aria-hidden", "false");
    personaModalOpen = true;
    cards.querySelectorAll(".persona-popup-close").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        closePersonaModal();
      });
    });
  }

  function closePersonaModal() {
    const modal = document.getElementById("persona-modal");
    modal.classList.add("is-hidden");
    modal.setAttribute("aria-hidden", "true");
    personaModalOpen = false;
  }

  function viewportMargin() {
    const v = camera.view();
    return Math.round(Math.min(v.vw, v.vh) * 0.1);
  }

  function parseStepFromUrl() {
    const raw = new URLSearchParams(location.search).get("step");
    if (raw == null || raw === "") return 0;
    const n = parseInt(raw, 10);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(D.presentation.length - 1, n - 1));
  }

  function parseViewFromUrl() {
    const v = new URLSearchParams(location.search).get("view");
    return v === "after" ? "after" : "before";
  }

  function writeUrl(stepIndex, view) {
    const url = new URL(location.href);
    url.searchParams.set("step", String(stepIndex + 1));
    if (view === "after") url.searchParams.set("view", "after");
    else url.searchParams.delete("view");
    history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  const viewport = document.getElementById("viewport");
  const world = document.getElementById("world");
  const app = document.getElementById("app");
  const sidebar = document.getElementById("sidebar");
  world.style.width = `${MAP_W}px`;
  world.style.height = `${MAP_H}px`;

  const camera = window.JourneyCamera(viewport, world, { w: MAP_W, h: MAP_H }, {
    left: 16,
    top: 72,
    right: 16,
    bottom: 58,
  });
  camera.setInsetGetter(() => getCameraInsets());

  function refreshMapColumnLabelsScreen() {
    const step = D.presentation[stepIndex];
    if (step) syncMapColumnLabels(step);
  }

  (function hookCameraForTokens() {
    const fly = camera.flyTo.bind(camera);
    camera.flyTo = function (target, ms, tick) {
      fly(target, ms, (e) => {
        refreshLineTokenScreen();
        refreshMapColumnLabelsScreen();
        syncFrLineStrokeWidth();
        if (tick) tick(e);
      });
    };
    const flyBox = camera.flyToBox.bind(camera);
    camera.flyToBox = function (box, pad, ms, solo, tick, options) {
      flyBox(box, pad, ms, solo, (e) => {
        refreshLineTokenScreen();
        refreshMapColumnLabelsScreen();
        syncFrLineStrokeWidth();
        if (tick) tick(e);
      }, options);
    };
    const setSt = camera.setState.bind(camera);
    camera.setState = function (s) {
      setSt(s);
      refreshLineTokenScreen();
      refreshMapColumnLabelsScreen();
      syncFrLineStrokeWidth();
    };
  })();

  let stepIndex = 0;
  let viewMode = parseViewFromUrl();
  let navLock = false;
  let sidebarOpen = false;

  function setViewToggleUi(v) {
    document.getElementById("view-before").classList.toggle("on", v === "before");
    document.getElementById("view-after").classList.toggle("on", v === "after");
    app.classList.toggle("view-after", v === "after");
    syncFocusedAfterStageClass();
  }

  function setView(v, animate) {
    if (v === viewMode) return;
    const fromView = viewMode;
    viewMode = v;
    setViewToggleUi(v);
    writeUrl(stepIndex, v);
    const step = D.presentation[stepIndex];
    const reduced = prefersReducedMotion();
    if (step.id === "compare") {
      applyContent();
      renderMapGraphics(v, true, frustrationStageForStep(step));
      refreshStagePanelContent(step, false);
      syncPersonaGauges(step);
      syncLaserNavLabels();
      syncBottomBarTitle(step);
      if (step.stage != null && stagePanelMode === "stage") syncPanelHead(step.stage);
      return;
    }
    if (!animate || reduced) {
      applyContent();
      syncFocusedAfterStageClass(step);
      syncInMapStickyVisibility(step);
      syncFocusColumnCallouts(step);
      renderMapGraphics(v, false, frustrationStageForStep(step));
      if (step.id === "overview" && v === "after") {
        liftOverviewElementsAboveFrLine();
        scheduleOverviewLayout();
      }
      syncInterventionLeaders();
      if (stagePanelMode === "stage") syncStagePanel(step);
      else refreshStagePanelContent(step, false);
      syncQuotePins();
      syncPersonaGauges(step);
      syncPersonaPinboard(step);
      alignPersonaPinboard(step);
      syncLineTokensForStep(step, v);
      syncLaserNavLabels();
      syncBottomBarTitle(step);
      if (step.stage != null && stagePanelMode === "stage") syncPanelHead(step.stage);
      if (step.stage != null) {
        syncStageColumnsInView();
        enforcePersonaContentGap();
      }
      return;
    }
    animateViewChange(fromView, v, step);
    syncQuotePins();
  }

  function applyContent() {
    const step = D.presentation[stepIndex];
    syncAfterInterventionVisibility(step);
    D.stages.forEach((st, i) => {
      const col = world.querySelector(`.stage-col[data-stage="${i}"]`);
      if (!col) return;
      const grey = viewMode === "after" && D.afterGreyStages.includes(i);
      col.classList.toggle("grey-stage", grey);
      const nameEl = col.querySelector(".stage-name");
      if (nameEl) nameEl.textContent = mapColumnShortLabel(i, viewMode);
      const iconsEl = col.querySelector(".stage-icons");
      if (iconsEl) {
        const arts = iconsForStage(i, viewMode);
        iconsEl.innerHTML = renderIconButtons(i, arts);
        iconsEl.classList.add("icons-row");
        iconsEl.classList.remove("icons-grid");
        iconsEl.classList.toggle("icons-row-four", arts.length >= 4);
      }
    });
  }

  function applyStepLayers(step, opts) {
    const o = opts || {};
    const wide =
      step.id === "overview" ||
      step.id === "compare" ||
      step.id === "before-intro" ||
      step.id === "before-journey";
    const focus = step.stage != null ? step.stage : -1;
    const detailOn = focus >= 0 || step.id === "before-journey";
    const wasStagePanel = app.classList.contains("stage-panel-open");

    app.classList.toggle("step-overview", step.id === "overview");
    app.classList.toggle("step-compare", step.id === "compare");
    app.classList.toggle("step-personas", step.id === "personas");
    app.classList.toggle("step-before-wide", step.id === "before-intro" || step.id === "before-journey");
    app.classList.toggle("step-before-journey", step.id === "before-journey");
    app.classList.toggle("gauges-hidden", step.id === "personas");
    app.classList.toggle("step-stage-focus", detailOn);
    syncSlideChrome(step);

    const colorKey = document.getElementById("fr-color-key");
    if (colorKey) {
      colorKey.classList.add("is-hidden");
      colorKey.setAttribute("aria-hidden", "true");
    }

    world.querySelectorAll(".stage-col").forEach((col) => {
      const stageIdx = +col.dataset.stage;
      const wideFocus = step.id === "before-journey" || step.id === "before-intro";
      const inWindow =
        wideFocus ||
        !detailOn ||
        (stageIdx >= Math.max(0, focus - 2) && stageIdx <= Math.min(STAGE_N - 1, focus + 2));
      col.classList.toggle("dim", detailOn && !wideFocus && !inWindow);
      col.classList.toggle("stage-current", focus >= 0 && stageIdx === focus);
    });

    world.querySelectorAll(".persona-allies").forEach((el) => {
      el.style.display = step.id === "personas" ? "flex" : "none";
    });

    syncFocusedAfterStageClass(step);
    syncInMapStickyVisibility(step);

    syncFocusColumnCallouts(step);

    const compareLeg = document.getElementById("compare-legend");
    if (compareLeg) {
      const showLeg = step.id === "compare";
      compareLeg.classList.toggle("is-hidden", !showLeg);
      compareLeg.setAttribute("aria-hidden", showLeg ? "false" : "true");
    }

    if (!o.deferStageLayout) {
      syncStageStripLayout(step);
    }
    const focusStage = step.stage != null ? step.stage : -1;
    if (step.id === "compare") renderMapGraphics(viewMode, true, focusStage);
    else renderMapGraphics(viewMode, false, focusStage);
    if (step.id === "overview" && viewMode === "after") {
      liftOverviewElementsAboveFrLine();
      scheduleOverviewLayout();
    }
    syncPersonaGauges(step);
    syncPersonaPinboard(step);
    if (stagePanelActive(step)) {
      if (o.animatePanel && wasStagePanel && stagePanelMode === "stage") {
        refreshStagePanelContent(step, true);
      } else {
        syncStagePanel(step);
      }
    } else {
      syncStagePanel(step);
    }
    if (!o.deferStageLayout) {
      syncStageHighlight(focus);
      if (detailOn) syncCalloutFit();
    }
    syncQuotePins();
    syncAfterInterventionVisibility(step);

    closePersonaModal();

    syncLaserNavLabels();
    syncJumpNavActive(stepIndex, step);
    syncLineTokensForStep(step, viewMode);
    if (step.id === "overview" || step.id === "before-intro" || step.id === "before-journey") {
      scheduleOverviewLayout();
    }
  }

  function openSidebar(html) {
    document.getElementById("sidebar-body").innerHTML = html;
    sidebar.setAttribute("aria-hidden", "false");
    app.classList.add("sidebar-open");
    sidebarOpen = true;
  }

  function closeSidebar() {
    sidebar.setAttribute("aria-hidden", "true");
    app.classList.remove("sidebar-open");
    sidebarOpen = false;
  }

  function sidebarStage(i) {
    const st = D.stages[i];
    const fsPieces = D.artefacts.filter((a) => a.firstStep && a.stage === i);
    let html = `<p class="side-kicker">Stage ${i + 1}</p><h3>${esc(st.name)}</h3>`;
    html += `<section><h4>What we changed</h4><p>${esc(st.whatWeChanged)}</p></section>`;
    html += `<section><h4>Before</h4><p>${esc(st.beforeLine)}</p></section>`;
    html += `<section><h4>After</h4><p>${esc(st.afterLine)}</p></section>`;
    if (fsPieces.length) {
      html += `<section><h4>First Step pieces</h4><ul>${fsPieces.map((a) => `<li>${iconImg(a.icon, 28)} ${esc(a.name)}</li>`).join("")}</ul></section>`;
    }
    const cost = D.artefactByKey.cost_sheet;
    if (i === 2 && cost && cost.quotes) {
      html += `<section><h4>Cost of delay quotes</h4>`;
      cost.quotes.forEach((q) => {
        html += `<blockquote><span class="quote-who">${esc(quoteLabel(q))}</span><p>${esc(q.text)}</p></blockquote>`;
      });
      html += `</section>`;
    }
    document.getElementById("sidebar-title").textContent = "What we changed";
    openSidebar(html);
  }

  function sidebarArtefact(key) {
    const a = D.artefactByKey[key];
    if (!a) return;
    const afterText = a.after != null ? a.after : D.meta.noChangeText;
    let html = `<div class="side-icon">${iconImg(a.icon, 64)}</div><h3>${esc(a.name)}</h3>`;
    html += `<section><h4>What it is</h4><p>${esc(a.whatItIs)}</p></section>`;
    html += `<section><h4>What it isn't</h4><p>${esc(a.whatItIsnt)}</p></section>`;
    html += `<section><h4>Before</h4><p>${esc(a.before)}</p></section>`;
    html += `<section><h4>After</h4><p>${esc(afterText)}</p></section>`;
    if (a.whatWeChanged) {
      html += `<section><h4>What we changed</h4><p>${esc(a.whatWeChanged)}</p></section>`;
    }
    if (a.quotes) {
      html += `<section><h4>Quotes</h4>`;
      a.quotes.forEach((q) => {
        html += `<blockquote><span class="quote-who">${esc(quoteLabel(q))}</span><p>${esc(q.text)}</p></blockquote>`;
      });
      html += `</section>`;
    }
    document.getElementById("sidebar-title").textContent = a.name;
    openSidebar(html);
  }

  function laserStripLabel(i, fullName) {
    const short = [
      "Cheque",
      "Notice",
      "15 days",
      "Complaint",
      "Summons",
      "Bail",
      "Hearings",
      "Judgment",
    ];
    return short[i] || fullName;
  }

  function laserNavLabel(i) {
    return mapColumnShortLabel(i, viewMode);
  }

  function syncLaserNavLabels() {
    document.querySelectorAll(".laser-step").forEach((btn) => {
      const i = +btn.dataset.stage;
      const nameEl = btn.querySelector(".laser-name");
      if (nameEl) nameEl.textContent = laserNavLabel(i);
    });
  }

  function syncJumpNavActive(stepIdx, step) {
    document.querySelectorAll(".jump-chip").forEach((btn) => {
      btn.classList.toggle("on", +btn.dataset.index === stepIdx);
    });
    document.querySelectorAll(".laser-step").forEach((btn) => {
      const si = +btn.dataset.stage;
      const here =
        (step.stage != null && step.stage === si) ||
        (si === 0 && (step.id === "before-intro" || step.id === "before-journey")) ||
        (si >= 5 && step.id === "after-settled");
      btn.classList.toggle("laser-here", here);
    });
  }

  function buildJumpNav() {
    const nav = document.getElementById("jump-nav");
    const chip = (label, idx) =>
      `<button type="button" class="jump-chip" data-index="${idx}">${esc(label)}</button>`;
    let html = `<div class="jump-tour">${chip("Overview", 0)}${chip("People", 1)}</div>`;
    html += `<div class="laser-board" aria-label="You are here on the journey">`;
    html += `<div class="laser-track">`;
    D.stages.forEach((st, i) => {
      if (i > 0) html += `<span class="laser-seg" aria-hidden="true"></span>`;
      html += `<button type="button" class="laser-step" data-stage="${i}" title="${esc(st.name)}">`;
      html += `<span class="laser-num">${i + 1}</span>`;
      html += `<span class="laser-name">${esc(laserStripLabel(i, st.name))}</span>`;
      html += `</button>`;
    });
    html += `</div></div><div class="jump-end">${chip("Compare", 9)}</div>`;
    nav.innerHTML = html;
    nav.querySelectorAll(".jump-chip").forEach((btn) => {
      btn.addEventListener("click", () => goStep(+btn.dataset.index, true));
    });
    nav.querySelectorAll(".laser-step").forEach((btn) => {
      btn.addEventListener("click", () => goStep(presentationIndexForLaser(+btn.dataset.stage), true));
    });
    syncLaserNavLabels();
  }

  function wireMap() {
    world.addEventListener("click", (e) => {
      const ph = e.target.closest(".persona-hit");
      if (ph) {
        e.stopPropagation();
        const step = D.presentation[stepIndex];
        openPersonaModal(ph.dataset.which, step);
        return;
      }
      const inv = e.target.closest(".intervention-callout");
      if (inv) {
        e.stopPropagation();
        openStageChangedOverlay(+inv.dataset.stage);
        return;
      }
      const ib = e.target.closest(".icon-btn");
      if (ib) {
        e.stopPropagation();
        const key = ib.dataset.artefact;
        if (key) openArtefactInStagePanel(key);
        return;
      }
    });
    document.getElementById("stage-panel").addEventListener("click", (e) => {
      const artBtn = e.target.closest(".panel-artefact-btn");
      if (artBtn?.dataset.artefact) {
        openArtefactInStagePanel(artBtn.dataset.artefact);
        return;
      }
      if (e.target.id === "stage-panel-changed") {
        const step = D.presentation[stepIndex];
        if (step.stage != null) openStageChangedOverlay(step.stage);
        return;
      }
      const qt = e.target.closest(".panel-quote-toggle");
      if (qt) {
        const full = document.getElementById(qt.dataset.quoteFor);
        if (!full) return;
        const open = full.classList.toggle("is-hidden");
        qt.setAttribute("aria-expanded", open ? "false" : "true");
        qt.textContent = open ? "Read full quote" : "Hide full quote";
        updatePanelScrollFade();
      }
    });
    document.getElementById("stage-panel-overlay-close").addEventListener("click", closeStagePanelOverlay);
    document.getElementById("persona-modal-backdrop").addEventListener("click", closePersonaModal);
  }

  function syncNavButtons() {
    document.getElementById("btn-back").disabled = navLock || stepIndex === 0;
    document.getElementById("btn-next").disabled = navLock || stepIndex === D.presentation.length - 1;
    const restartBtn = document.getElementById("btn-restart");
    if (restartBtn) {
      restartBtn.disabled = navLock || (stepIndex === 0 && viewMode === "before");
    }
  }

  function isTypingInField() {
    const el = document.activeElement;
    if (!el || el === document.body) return false;
    const tag = el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    return !!el.isContentEditable;
  }

  function restartTour() {
    if (navLock) return;
    if (stepIndex === 0 && viewMode === "before") return;
    if (viewMode !== "before") {
      if (stepIndex === 0 && !prefersReducedMotion()) {
        setView("before", true);
        return;
      }
      viewMode = "before";
      setViewToggleUi("before");
      applyContent();
    }
    goStep(0, true);
  }

  function goStep(i, userNav) {
    if (navLock && userNav) return;
    stagePanelMode = "stage";
    closeSidebar();
    beforeJourneyPlaying = false;
    const prevStep = D.presentation[stepIndex];
    stepIndex = Math.max(0, Math.min(D.presentation.length - 1, i));
    const step = D.presentation[stepIndex];
    if (step.preferView && viewMode !== step.preferView) {
      viewMode = step.preferView;
      setViewToggleUi(viewMode);
      applyContent();
    }
    writeUrl(stepIndex, viewMode);
    if (step.id === "before-journey" && !userNav) beforeJourneyTokenStage = 7;
    if (step.id !== "before-journey") beforeJourneyTokenStage = step.stage != null ? step.stage : 0;
    camera.stop();
    navLock = true;
    const stepAnimNav = userNav && !prefersReducedMotion();
    app.classList.toggle("nav-animating", stepAnimNav);
    syncNavButtons();
    syncSlideChrome(step);
    document.getElementById("progress").textContent = `${stepIndex + 1} of ${D.presentation.length}`;
    const shot = tourShot(step);
    const stepAnim = userNav && !prefersReducedMotion();
    const stageToStage =
      stepAnim && prevStep.stage != null && step.stage != null && prevStep.stage !== step.stage;
    let layoutFrom = null;
    let layoutTo = null;
    if (stageToStage) layoutFrom = captureStageLayoutSnapshot();
    applyStepLayers(step, { animatePanel: stepAnim, deferStageLayout: stageToStage });
    const pad = shot.pad == null ? viewportMargin() : shot.pad;
    const finishStep = (e) => {
      if (e < 1) return;
      const runDone = () => {
        navLock = false;
        app.classList.remove("nav-animating");
        syncNavButtons();
        if (step.stage != null) {
          if (layoutTo) applyStageLayoutSnapshot(layoutTo);
          syncStageFocusLayoutComplete(step);
          alignPersonaPinboard(step);
          syncLineTokensForStep(step, viewMode);
          ensureStageFocusCameraX();
          enforcePersonaContentGap();
          scheduleStageLabelLayout();
        } else {
          syncInterventionLeaders();
          syncOverviewPersonaScale();
          scheduleOverviewLayout();
          if (step.id === "overview" && viewMode === "after") {
            liftOverviewElementsAboveFrLine();
          }
          if (step.id === "before-journey") {
            settleBeforeJourneyFrame(step);
          }
        }
        updatePanelScrollFade();
        requestAnimationFrame(() => runLayoutQA(step));
      };
      if (step.animateBeforeJourney && stepAnim && step.id === "before-journey") {
        playBeforeJourneyAnimation(step, runDone);
        return;
      }
      runDone();
    };
    if (stageToStage) {
      syncStageFocusLayoutComplete(step);
      layoutTo = captureStageLayoutSnapshot();
      applyStageLayoutSnapshot(layoutFrom);
      const locked = getStageLockedKy();
      const fromX = cameraXForStageFocus(prevStep.stage, locked.k);
      const toX = cameraXForStageFocus(step.stage, locked.k);
      camera.setState({ k: locked.k, y: locked.y, x: fromX });
      const flyMs = shot.ms || 700;
      const fromSi = prevStep.stage;
      const toSi = step.stage;
      const valsC = frustrationVals("c", viewMode);
      const valsA = frustrationVals("a", viewMode);
      syncLineTokensForStep(prevStep, viewMode);
      camera.flyTo({ k: locked.k, x: toX, y: locked.y }, flyMs, (e) => {
        applyStageLayoutSnapshot(mixStageLayoutSnapshots(layoutFrom, layoutTo, e), true);
        syncStageHighlight(step.stage);
        placeLineTokensAtVals(toSi, valsC, valsA, fromSi, toSi, e);
        alignPersonaPinboard(step);
        if (e >= 1) finishStep(e);
      });
      alignPersonaPinboard(step);
      return;
    }
    if (step.stage != null) {
      const target = cameraTargetForStep(step);
      const flyMs = stepAnim ? shot.ms || 820 : 0;
      if (!stepAnim) {
        camera.setState(target);
        syncStageFocusLayoutComplete(step);
        alignPersonaPinboard(step);
        finishStep(1);
        return;
      }
      const from = camera.getState();
      camera.flyTo(target, flyMs, (e) => {
        if (step.stage != null) {
          alignPersonaPinboard(step);
          syncLineTokensForStep(step, viewMode);
        }
        if (e >= 1) finishStep(e);
      });
      alignPersonaPinboard(step);
      return;
    }
    const flyMs = stepAnim ? shot.ms || 820 : 0;
    camera.flyToBox(shot.box, pad, flyMs, shot.solo, finishStep, {
      maxK: shot.maxK,
      focusX: shot.focusX != null ? shot.focusX : undefined,
      focusBias: shot.focusBias,
    });
    if (step.id === "overview" || step.id === "compare") syncOverviewPersonaScale();
    if (step.id === "before-journey" && !stepAnim) {
      requestAnimationFrame(() => settleBeforeJourneyFrame(step));
    }
  }

  function rectsOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function runMapLabelOverlapCheck() {
    const vp = viewport.getBoundingClientRect();
    const mapR = document.querySelector(".map-shift")?.getBoundingClientRect();
    const safeL = (mapR?.left ?? vp.left) + MAP_EDGE_FADE_PX + 4;
    const safeR = (mapR?.right ?? vp.right) - MAP_EDGE_FADE_PX - 4;
    const safeT = vp.top + 6;
    const safeB = vp.bottom - 6;
    const names = [...world.querySelectorAll(".stage-name")].filter((el) => {
      if (getComputedStyle(el).visibility === "hidden") return false;
      const slot = el.closest(".title-slot");
      if (slot && getComputedStyle(slot).visibility === "hidden") return false;
      const col = el.closest(".stage-col");
      if (col?.classList.contains("dim") || col?.classList.contains("col-clipped")) return false;
      const r = el.getBoundingClientRect();
      return r.width > 2 && r.height > 2;
    });
    const issues = [];
    for (const el of names) {
      const r = el.getBoundingClientRect();
      if (r.left < safeL - 0.5 || r.right > safeR + 0.5 || r.top < safeT - 0.5 || r.bottom > safeB + 0.5) {
        issues.push(`map-label-clip:${(el.textContent || "").trim()}`);
      }
    }
    for (let i = 0; i < names.length; i++) {
      for (let j = i + 1; j < names.length; j++) {
        const a = names[i].getBoundingClientRect();
        const b = names[j].getBoundingClientRect();
        if (rectsOverlap(a, b)) {
          issues.push(`map-label-overlap:${names[i].textContent}x${names[j].textContent}`);
        }
      }
    }
    return issues;
  }

  function runLayoutQA(step) {
    const qaOn =
      new URLSearchParams(location.search).get("qa") === "1" || window.__JOURNEY_QA__;
    const vp = viewport.getBoundingClientRect();
    const ins = { t: 82, b: 58, l: 16, r: 16 };
    const safe = {
      left: vp.left + ins.l,
      top: vp.top + ins.t,
      right: vp.right - ins.r,
      bottom: vp.bottom - ins.b,
    };
    const issues = [];
    const blocks = world.querySelectorAll(
      ".stage-name, .stage-icons, .stage-detail, .quote-card, .what-happens, .sticky-note, .title-slot"
    );
    blocks.forEach((el) => {
      if (getComputedStyle(el).visibility === "hidden") return;
      if (el.offsetParent === null && !el.closest(".stage-col:not(.dim)")) return;
      if (step.stage != null && !el.closest(`.stage-col[data-stage="${step.stage}"]`) && step.id !== "overview" && step.id !== "compare") {
        if (el.closest(".stage-col.dim")) return;
      }
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      if (r.right < safe.left || r.left > safe.right || r.bottom < safe.top || r.top > safe.bottom) {
        issues.push(`off-screen: ${el.className}`);
      }
    });
    const vis = [...blocks].filter((el) => {
      if (getComputedStyle(el).visibility === "hidden") return false;
      const r = el.getBoundingClientRect();
      return r.width > 2 && r.height > 2 && rectsOverlap(r, safe);
    });
    for (let i = 0; i < vis.length; i++) {
      for (let j = i + 1; j < vis.length; j++) {
        const a = vis[i].getBoundingClientRect();
        const b = vis[j].getBoundingClientRect();
        if (a.width < 3 || b.width < 3) continue;
        if (vis[i].contains(vis[j]) || vis[j].contains(vis[i])) continue;
        if (rectsOverlap(a, b)) {
          issues.push(`overlap: ${vis[i].className} x ${vis[j].className}`);
        }
      }
    }
    const mapLabelIssues = runMapLabelOverlapCheck();
    mapLabelIssues.forEach((m) => issues.push(m));
    if (issues.length) {
      const msg = `Journey layout QA (${step.id}): ${issues.slice(0, 8).join("; ")}`;
      if (qaOn) console.error(msg);
      else console.warn(msg);
    } else if (qaOn) {
      console.info(`Journey layout QA ok: ${step.id}`);
    }
    if (mapLabelIssues.length && qaOn) {
      console.error(`Map column labels (${step.id}): ${mapLabelIssues.join("; ")}`);
    } else if (!mapLabelIssues.length && qaOn) {
      console.info(`Map column labels ok: ${step.id}`);
    }
  }

  document.getElementById("view-before").addEventListener("click", () => setView("before", true));
  document.getElementById("view-after").addEventListener("click", () => setView("after", true));
  document.getElementById("sidebar-close").addEventListener("click", closeSidebar);
  document.getElementById("btn-back").addEventListener("click", () => goStep(stepIndex - 1, true));
  document.getElementById("btn-next").addEventListener("click", () => goStep(stepIndex + 1, true));
  document.getElementById("btn-restart").addEventListener("click", () => restartTour());
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (personaModalOpen) {
        closePersonaModal();
        return;
      }
      const overlay = document.getElementById("stage-panel-overlay");
      if (overlay && !overlay.classList.contains("is-hidden")) {
        closeStagePanelOverlay();
        return;
      }
      if (stagePanelMode === "artefact") {
        stagePanelMode = "stage";
        syncStagePanel(D.presentation[stepIndex]);
        return;
      }
      if (sidebarOpen) {
        closeSidebar();
        return;
      }
    }
    if (isTypingInField()) return;
    if (navLock) return;
    if (e.key === "Home" || e.key === "r" || e.key === "R") {
      e.preventDefault();
      restartTour();
      return;
    }
    if (e.key === "t" || e.key === "T") {
      e.preventDefault();
      setView(viewMode === "before" ? "after" : "before", true);
      return;
    }
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      if (stepIndex < D.presentation.length - 1) goStep(stepIndex + 1, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (stepIndex > 0) goStep(stepIndex - 1, true);
    }
  });

  let drag = null;
  viewport.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      camera.stop();
      navLock = false;
      const r = viewport.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      const a = camera.getState();
      const zoom = Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode === 1 ? 33 : 1))) * 0.002);
      const k = Math.max(0.04, Math.min(1.5, a.k * zoom));
      camera.setState({ k, x: mx - (mx - a.x) * (k / a.k), y: my - (my - a.y) * (k / a.k) });
    },
    { passive: false }
  );

  viewport.addEventListener("pointerdown", (e) => {
    if (
      e.button !== 0 ||
      e.target.closest(".persona-hit, .icon-btn, .intervention-callout, .btn-changed")
    )
      return;
    camera.stop();
    const a = camera.getState();
    drag = { x: e.clientX, y: e.clientY, tx: a.x, ty: a.y };
    world.classList.add("dragging");
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const a = camera.getState();
    camera.setState({ ...a, x: drag.tx + (e.clientX - drag.x), y: drag.ty + (e.clientY - drag.y) });
  });
  function endDrag(e) {
    if (!drag) return;
    drag = null;
    world.classList.remove("dragging");
    const step = D.presentation[stepIndex];
    if (step.stage != null) {
      ensureStageFocusCameraX();
      enforcePersonaContentGap();
    }
    try {
      viewport.releasePointerCapture(e.pointerId);
    } catch (_) {}
  }
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);
  window.addEventListener("resize", () => {
    invalidateStageLockedKy();
    camera.resize();
    const step = D.presentation[stepIndex];
    if (step.stage != null) {
      camera.setState(cameraTargetForStep(step));
      ensureStageFocusCameraX();
      syncStageFocusLayoutComplete(step);
      alignPersonaPinboard(step);
      syncLineTokensForStep(step, viewMode);
      enforcePersonaContentGap();
    } else {
      syncOverviewPersonaScale();
      scheduleOverviewLayout();
      syncLineTokensForStep(step, viewMode);
    }
    updatePanelScrollFade();
  });
  document.getElementById("stage-panel-scroll")?.addEventListener("scroll", updatePanelScrollFade, { passive: true });
  document.getElementById("stage-panel-overlay-body")?.addEventListener("scroll", updatePanelScrollFade, {
    passive: true,
  });
  window.addEventListener("popstate", () => {
    viewMode = parseViewFromUrl();
    document.getElementById("view-before").classList.toggle("on", viewMode === "before");
    document.getElementById("view-after").classList.toggle("on", viewMode === "after");
    app.classList.toggle("view-after", viewMode === "after");
    applyContent();
    goStep(parseStepFromUrl(), false);
  });

  world.innerHTML = buildMapHtml();
  syncInterventionLeaders();
  wireMap();
  buildJumpNav();
  syncMapAreaBelowNav();
  window.addEventListener("resize", () => {
    syncMapAreaBelowNav();
    const step = D.presentation[stepIndex];
    syncSlideChrome(step);
    syncFocusedAfterStageClass(step);
    syncInMapStickyVisibility(step);
    refreshLineTokenScreen();
  });
  window.__journeyCameraState = () => camera.getState();
  document.getElementById("view-before").classList.toggle("on", viewMode === "before");
  document.getElementById("view-after").classList.toggle("on", viewMode === "after");
  app.classList.toggle("view-after", viewMode === "after");
  applyContent();
  goStep(parseStepFromUrl(), false);
})();