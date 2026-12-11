(function () {
  const D = window.JOURNEY_DATA;
  const INK = "#470008";
  const RED = "#75080e";
  const AFTER = "#6d7562";
  const MUTE = "#5b5e29";

  const STAGE_N = 8;
  const COL_W = 310;
  const STAGE_X = Array.from({ length: STAGE_N }, (_, i) => 300 + i * 320);
  const BRANCH_X = [920, 1240, 1560, 1880, 2120];

  const MAP_W = 2860;
  const MAP_H = 1500;
  const TODAY_TOP = 40;
  const TODAY_H = 700;
  const FS_TOP = TODAY_TOP + TODAY_H + 36;
  const FS_H = 700;

  const PANEL_INSET = 40;
  const LANE_RAIL_W = 248;
  const FR_AMP = 1.85;
  const FR_BULGE = 26;
  const FR_X0 = () => STAGE_X[0];
  const FR_X1 = () => STAGE_X[STAGE_N - 1];

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function panelLayout(top, h) {
    const headH = 42;
    const pathBlock = 188;
    const gap = 14;
    const bodyTop = top + PANEL_INSET + headH;
    const inner = h - PANEL_INSET * 2 - headH;
    const frLane = (inner - pathBlock - gap * 2) / 2;
    const pathTop = bodyTop + frLane + gap;
    return {
      headTop: top + PANEL_INSET + 2,
      cBand: { top: bodyTop, bottom: pathTop - gap },
      pathTop,
      pathBlock,
      pathY: pathTop + pathBlock / 2,
      pathBottom: pathTop + pathBlock,
      aBand: { top: pathTop + pathBlock + gap, bottom: pathTop + pathBlock + gap + frLane },
      personaCY: bodyTop + frLane / 2,
      personaAY: pathTop + pathBlock + frLane / 2,
      intervY: pathTop - 98,
      labelY: pathTop + pathBlock / 2 + 52,
    };
  }

  const TODAY = panelLayout(TODAY_TOP, TODAY_H);
  const FS = panelLayout(FS_TOP, FS_H);

  function stretch(v) {
    const t = Math.max(0, Math.min(1, v));
    return Math.max(0, Math.min(1, 0.5 + (t - 0.5) * FR_AMP));
  }

  function frY(band, v) {
    return band.bottom - stretch(v) * (band.bottom - band.top);
  }

  function todayPts(which) {
    const band = which === "c" ? TODAY.cBand : TODAY.aBand;
    const vals = which === "c" ? D.complainant.frustrationToday : D.accused.frustrationToday;
    return vals.map((v, i) => ({ x: STAGE_X[i], y: frY(band, v) }));
  }

  function fsPts(which) {
    const band = which === "c" ? FS.cBand : FS.aBand;
    const vals =
      which === "c" ? D.complainant.frustrationFirstStep : D.accused.frustrationFirstStep;
    const pts = [];
    for (let j = 0; j < BRANCH_X.length; j++) {
      const vi = 3 + j;
      if (vi < vals.length) pts.push({ x: BRANCH_X[j], y: frY(band, vals[vi]) });
    }
    return pts;
  }

  function pointy(pts) {
    if (pts.length < 2) return pts;
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (b.x <= a.x) {
        out.push(b);
        continue;
      }
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const sign = i % 2 === 0 ? 1 : -1;
      out.push({ x: mx, y: my + sign * FR_BULGE });
      out.push(b);
    }
    return out;
  }

  function frLayer(rawPts, track, which, stroke, sw) {
    const pts = pointy(rawPts);
    const band = which === "c"
      ? track === "today"
        ? TODAY.cBand
        : FS.cBand
      : track === "today"
        ? TODAY.aBand
        : FS.aBand;
    const cls = `fr-${track}-${which}`;
    const floor = band.bottom;
    const d = pts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(" ");
    const dFill = `${d} L ${pts[pts.length - 1].x} ${floor} L ${pts[0].x} ${floor} Z`;
    let segs = "";
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      segs += `<line class="fr-seg ${cls}" data-track="${track}" data-idx="${i}" data-len="${len}" x1="${pts[i].x}" y1="${pts[i].y}" x2="${pts[i + 1].x}" y2="${pts[i + 1].y}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="butt" stroke-linejoin="miter" filter="url(#ink-rough)"/>`;
    }
    return { dFill, segs };
  }

  function stageTitleHtml(label) {
    const parts = {
      "Accused appears, gets bail": ["Accused appears,", "gets bail"],
      "Hearings and trial": ["Hearings and", "trial"],
      "Judgment or settlement": ["Judgment or", "settlement"],
    };
    if (parts[label]) return parts[label].map(esc).join("<br/>");
    const words = label.split(" ");
    if (words.length > 3) {
      const mid = Math.ceil(words.length / 2);
      return esc(words.slice(0, mid).join(" ")) + "<br/>" + esc(words.slice(mid).join(" "));
    }
    return esc(label);
  }

  function buildMapHtml() {
    const cT = frLayer(todayPts("c"), "today", "c", RED, 11);
    const aT = frLayer(todayPts("a"), "today", "a", RED, 11);
    const cF = frLayer(fsPts("c"), "firstStep", "c", AFTER, 9);
    const aF = frLayer(fsPts("a"), "firstStep", "a", AFTER, 9);
    let s = "";

    s += `<div class="row-panel today-panel" style="top:${TODAY_TOP}px;height:${TODAY_H}px"></div>`;
    s += `<div class="row-panel fs-panel" style="top:${FS_TOP}px;height:${FS_H}px"></div>`;

    const clip = (id, top, bottom, x0, x1) =>
      `<clipPath id="${id}"><rect x="${x0}" y="${top}" width="${x1 - x0}" height="${bottom - top}"/></clipPath>`;

    s += `<svg class="edges-svg" width="${MAP_W}" height="${MAP_H}">
      <defs>
        <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="${INK}" stroke-width="1" opacity="0.1"/>
        </pattern>
        <filter id="ink-rough">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="3" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/>
        </filter>
        <marker id="arr" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto">
          <path d="M0,0 L7,4 L0,7 Z" fill="${INK}"/>
        </marker>
        ${clip("clip-tc", TODAY.cBand.top, TODAY.cBand.bottom, FR_X0(), FR_X1())}
        ${clip("clip-ta", TODAY.aBand.top, TODAY.aBand.bottom, FR_X0(), FR_X1())}
        ${clip("clip-fc", FS.cBand.top, FS.cBand.bottom, BRANCH_X[0], BRANCH_X[4])}
        ${clip("clip-fa", FS.aBand.top, FS.aBand.bottom, BRANCH_X[0], BRANCH_X[4])}
      </defs>`;

    s += `<g class="fr-group" clip-path="url(#clip-tc)"><path class="fr-fill fill-tc" d="${cT.dFill}" fill="url(#hatch)" opacity="0.4"/>${cT.segs}</g>`;
    s += `<g class="fr-group" clip-path="url(#clip-ta)"><path class="fr-fill fill-ta" d="${aT.dFill}" fill="url(#hatch)" opacity="0.4"/>${aT.segs}</g>`;
    s += `<g class="fr-group" clip-path="url(#clip-fc)"><path class="fr-fill fill-fc" d="${cF.dFill}" fill="url(#hatch)" opacity="0.4"/>${cF.segs}</g>`;
    s += `<g class="fr-group" clip-path="url(#clip-fa)"><path class="fr-fill fill-fa" d="${aF.dFill}" fill="url(#hatch)" opacity="0.4"/>${aF.segs}</g>`;

  const arrowY = TODAY.pathY + 4;
    for (let i = 0; i < STAGE_N - 1; i++) {
      s += `<line class="path-today" x1="${STAGE_X[i] + 28}" y1="${arrowY}" x2="${STAGE_X[i + 1] - 28}" y2="${arrowY}" stroke="${INK}" stroke-width="4" marker-end="url(#arr)"/>`;
    }
    s += `<path d="M ${STAGE_X[6] - 28} ${arrowY + 52} Q ${STAGE_X[6]} ${arrowY + 96} ${STAGE_X[7] - 28} ${arrowY + 4}" fill="none" stroke="${MUTE}" stroke-width="2.5" stroke-dasharray="8 6"/>`;

    s += `<path class="path-branch" d="M ${STAGE_X[2]} ${TODAY.pathY} L ${STAGE_X[2]} ${FS.pathTop + 6} L ${BRANCH_X[0]} ${FS.pathY}" fill="none" stroke="${AFTER}" stroke-width="3" stroke-dasharray="10 7"/>`;
    for (let i = 0; i < BRANCH_X.length - 1; i++) {
      s += `<line class="path-branch" x1="${BRANCH_X[i] + 22}" y1="${FS.pathY}" x2="${BRANCH_X[i + 1] - 22}" y2="${FS.pathY}" stroke="${AFTER}" stroke-width="3" stroke-dasharray="10 7" marker-end="url(#arr)"/>`;
    }

    const cardH = 76;
    [BRANCH_X[0], BRANCH_X[1], BRANCH_X[2], BRANCH_X[3]].forEach((bx) => {
      s += `<line class="int-connector is-hidden-line" x1="${bx}" y1="${FS.intervY + cardH}" x2="${bx}" y2="${FS.pathY - 22}" stroke="${AFTER}" stroke-width="2.5" stroke-dasharray="4 3"/>`;
    });
    s += `</svg>`;

    s += `<h2 class="row-heading before-heading" style="top:${TODAY.headTop}px">Before (Today)</h2>`;
    s += `<h2 class="row-heading after-heading" style="top:${FS.headTop}px">After (With First Step)</h2>`;

    s += `<div class="fr-scale" style="top:${TODAY.cBand.top}px;height:${TODAY.aBand.bottom - TODAY.cBand.top}px">
      <span class="fr-scale-top">Very frustrated</span>
      <div class="bar"></div>
      <span class="fr-scale-bottom">Calm</span>
      <span class="fr-note">Illustrative, not measured</span>
    </div>`;

    function lanePersona(which, row) {
      const p = which === "c" ? D.complainant : D.accused;
      const lay = row === "today" ? TODAY : FS;
      const top = which === "c" ? lay.personaCY - 48 : lay.personaAY - 48;
      const allies =
        row === "today"
          ? `<div class="persona-allies">${p.allies
              .map((a) => `<span class="lptag ${which === "a" ? "lav" : ""}">${esc(a.label)}</span>`)
              .join("")}</div>`
          : "";
      return `<div class="lane-persona" data-row="${row}" data-which="${which}" style="top:${top}px;max-width:${LANE_RAIL_W}px">
        <img src="./${p.image}" alt="" width="90" height="90" />
        <span class="lane-name">${esc(p.title)}</span>${allies}
      </div>`;
    }
    s += lanePersona("c", "today") + lanePersona("a", "today");
    s += lanePersona("c", "fs") + lanePersona("a", "fs");

    s += `<div id="neutral-row" class="neutral-row is-hidden"><p class="neutral-heading">In the middle</p>${D.neutral
      .map((n) => `<span class="lptag mint">${esc(n.label)}</span>`)
      .join("")}</div>`;

    s += `<div class="sticky-note" id="sticky-0" style="left:${STAGE_X[2] - 108}px;top:${TODAY.cBand.top + 6}px">${D.stickies[0].lines.map(esc).join("<br/>")}</div>`;
    s += `<div class="sticky-note" id="sticky-1" style="left:${STAGE_X[6] + 36}px;top:${TODAY.aBand.top + 12}px">${D.stickies[1].lines.map(esc).join("<br/>")}</div>`;

    s += `<div class="intervention-card is-hidden" id="int-pack" style="left:${BRANCH_X[0] - 130}px;top:${FS.intervY}px"><strong>${esc(D.branch.nodes[0].label)}</strong></div>`;
    D.interventions.forEach((x, i) => {
      s += `<div class="intervention-card is-hidden" data-int="${x.id}" style="left:${BRANCH_X[i + 1] - 130}px;top:${FS.intervY}px"><strong>${esc(x.label)}</strong></div>`;
    });

    D.branch.nodes.forEach((node, i) => {
      s += `<div class="branch-node" style="left:${BRANCH_X[i] - 16}px;top:${FS.pathY - 16}px"></div>`;
      s += `<p class="branch-label" style="left:${BRANCH_X[i]}px;top:${FS.labelY}px">${stageTitleHtml(node.label)}</p>`;
    });
    s += `<p class="branch-note is-hidden" id="branch-settle-note" style="left:${BRANCH_X[4] - 150}px;top:${FS.pathY + 100}px">${esc(D.branch.settlementNote)}</p>`;

    const nameTop = TODAY.pathTop + 10;
    const arteTop = TODAY.pathBottom - 36;
    const cardCTop = TODAY.personaCY - 52;
    const cardATop = TODAY.personaAY - 52;

    for (let i = 0; i < STAGE_N; i++) {
      const left = STAGE_X[i] - COL_W / 2;
      const cq = D.complainant.quotes[i];
      const aq = D.accused.quotes[i];
      s += `<div class="stage-col" data-stage="${i}" style="left:${left}px;top:${TODAY_TOP}px;height:${TODAY_H}px">
        <h3 class="stage-name" style="top:${nameTop}px">${stageTitleHtml(D.timeline[i])}</h3>
        <button type="button" class="pn" data-stage="${i}" style="top:${TODAY.pathY}px"></button>
        <p class="stage-artefact" style="top:${arteTop}px">${esc(D.artefacts[i].main)}</p>
        <div class="card complainant${cq.kind === "first-step" ? " first-step" : ""} quote-card" style="top:${cardCTop}px">${esc(cq.text)}</div>
        <div class="card accused${aq.kind === "first-step" ? " first-step" : ""} quote-card" style="top:${cardATop}px">${esc(aq.text)}</div>
      </div>`;
    }
    return s;
  }

  function colBox(i) {
    const x = 16;
    const w = STAGE_X[i] + COL_W / 2 + 56 - x;
    return { x, y: TODAY_TOP + PANEL_INSET - 8, w, h: TODAY_H - PANEL_INSET * 2 + 16 };
  }

  function tourShot(step) {
    const capBottom = 72;
    const full = {
      x: PANEL_INSET + LANE_RAIL_W - 8,
      y: TODAY_TOP + PANEL_INSET - 12,
      w: STAGE_X[7] + 280 - (PANEL_INSET + LANE_RAIL_W),
      h: FS_TOP + FS_H - TODAY_TOP - PANEL_INSET - capBottom,
    };
    const fsOnly = {
      x: 12,
      y: FS_TOP + PANEL_INSET,
      w: BRANCH_X[4] + 240,
      h: FS_H - PANEL_INSET * 2,
    };
    switch (step.id) {
      case "overview":
      case "compare":
        return { box: full, pad: 32, ms: 880, solo: false };
      case "personas":
        return { box: { x: 0, y: TODAY_TOP, w: 620, h: MAP_H - TODAY_TOP }, pad: 32, ms: 820, solo: true };
      case "pause-15d":
        return { box: colBox(2), pad: 30, ms: 760, solo: true };
      case "today-6":
        return {
          box: { x: STAGE_X[5] - COL_W, y: TODAY_TOP - 4, w: STAGE_X[7] - STAGE_X[5] + COL_W * 2, h: TODAY_H + 8 },
          pad: 30,
          ms: 820,
          solo: true,
        };
      case "fs-intro":
      case "fs-window":
        return { box: fsOnly, pad: 36, ms: 860, solo: false };
      case "fs-settle":
        return {
          box: { x: BRANCH_X[2] - 360, y: FS_TOP - 8, w: 880, h: FS_H + 16 },
          pad: 30,
          ms: 820,
          solo: true,
        };
      default:
        if (step.id.startsWith("today-") && step.stage != null) {
          return { box: colBox(step.stage), pad: 30, ms: 720, solo: true };
        }
        return { box: full, pad: 26, ms: 840, solo: false };
    }
  }

  function frRevealForStep(step) {
    if (step.id === "overview" || step.id === "compare" || step.id === "pause-15d") return 99;
    if (step.track === "firstStep") return 99;
    if (step.id.startsWith("today-")) return 99;
    if (step.id === "personas") return 99;
    return 99;
  }

  function parseStepFromUrl() {
    const raw = new URLSearchParams(location.search).get("step");
    if (raw == null || raw === "") return 0;
    const n = parseInt(raw, 10);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(D.presentation.length - 1, n - 1));
  }

  function writeStepToUrl(i) {
    const url = new URL(location.href);
    url.searchParams.set("step", String(i + 1));
    history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  const viewport = document.getElementById("viewport");
  const world = document.getElementById("world");
  world.style.width = `${MAP_W}px`;
  world.style.height = `${MAP_H}px`;

  const camera = window.JourneyCamera(viewport, world, { w: MAP_W, h: MAP_H }, {
    left: 20,
    top: 72,
    right: 20,
    bottom: 128,
  });

  let stepIndex = 0;
  let frReveal = 0;
  let navLock = false;

  function trackMode(step) {
    if (step.id === "compare" || step.id === "overview") return "both";
    if (step.track === "firstStep") return "firstStep";
    return "today";
  }

  function applyFrReveal(value, mode) {
    frReveal = value;
    world.querySelectorAll(".fr-seg").forEach((el) => {
      const tr = el.dataset.track;
      const on = mode === "both" || mode === tr;
      const idx = +el.dataset.idx;
      const len = +el.dataset.len;
      const full = value >= 90;
      const vis = on && full ? 1 : on ? Math.min(1, Math.max(0, value - idx)) : 0;
      if (!on || vis <= 0.02) {
        el.style.opacity = "0";
        el.setAttribute("stroke-dasharray", `0 ${len}`);
        return;
      }
      if (full || vis >= 0.98) {
        el.setAttribute("stroke-dasharray", "none");
        el.style.opacity = "1";
        return;
      }
      el.setAttribute("stroke-dasharray", `${len * vis} ${len}`);
      el.style.opacity = "1";
    });
    world.querySelectorAll(".fr-fill").forEach((el) => {
      const isToday = el.classList.contains("fill-tc") || el.classList.contains("fill-ta");
      const isFs = el.classList.contains("fill-fc") || el.classList.contains("fill-fa");
      if (mode === "both") el.style.opacity = isToday || isFs ? "0.38" : "0.38";
      else if (mode === "today") el.style.opacity = isToday ? "0.4" : "0.05";
      else el.style.opacity = isFs ? "0.4" : "0.05";
    });
  }

  function applyStepLayers(step) {
    const mode = trackMode(step);
    const wide = ["overview", "compare", "fs-intro", "fs-window"].includes(step.id);
    let focus = -1;
    if (step.id === "pause-15d") focus = 2;
    else if (step.id.startsWith("today-") && step.stage != null) focus = step.stage;

    document.getElementById("neutral-row").classList.toggle("is-hidden", step.id !== "personas");
    document.querySelectorAll(".persona-allies").forEach((el) => {
      el.style.display = step.id === "personas" ? "flex" : "none";
    });

    world.querySelectorAll(".stage-col").forEach((col) => {
      const st = +col.dataset.stage;
      let on = wide;
      if (!on && step.id === "today-6") on = st >= 5 && st <= 7;
      else if (!on && focus >= 0) on = st === focus;
      col.classList.toggle("dim", !on);
    });

    world.querySelectorAll(".quote-card").forEach((card) => {
      const col = card.closest(".stage-col");
      const st = +col.dataset.stage;
      card.classList.toggle("quote-show", focus >= 0 && st === focus);
    });

    const hideTodayUi = step.track === "firstStep" && step.id !== "compare";
    world.querySelectorAll(".today-panel, .path-today, .before-heading").forEach((el) => {
      el.style.opacity = hideTodayUi ? "0" : "1";
    });
    world.querySelectorAll('.lane-persona[data-row="today"], .stage-col, #sticky-0, #sticky-1').forEach((el) => {
      el.style.visibility = hideTodayUi ? "hidden" : "visible";
    });
    world.querySelectorAll(".fs-panel, .path-branch, .after-heading, .branch-label, .branch-node").forEach((el) => {
      const showFs = mode === "firstStep" || step.id === "compare" || step.id === "overview";
      el.style.opacity = showFs ? "1" : "0.22";
    });

    document.getElementById("sticky-0").style.visibility =
      step.id === "pause-15d" || step.id === "overview" || step.id === "compare" ? "visible" : "hidden";
    document.getElementById("sticky-1").style.visibility =
      ["today-6", "today-7", "overview", "compare"].includes(step.id) ? "visible" : "hidden";

    const showInt = step.id === "fs-window";
    world.querySelectorAll(".intervention-card").forEach((el) => el.classList.toggle("is-hidden", !showInt));
    world.querySelectorAll(".int-connector").forEach((el) => {
      el.classList.toggle("is-hidden-line", !showInt);
    });
    document.getElementById("branch-settle-note").classList.toggle("is-hidden", step.id !== "fs-settle");

    document.querySelectorAll(".jump-chip").forEach((btn) => {
      const idx = +btn.dataset.index;
      const on =
        idx === stepIndex ||
        (btn.dataset.section === "today" && step.id.startsWith("today-")) ||
        (btn.dataset.section === "today" && step.id === "pause-15d") ||
        (btn.dataset.section === "fs" && step.track === "firstStep");
      btn.classList.toggle("on", on);
    });

    applyFrReveal(frReveal, mode);
  }

  function renderMap() {
    world.innerHTML = buildMapHtml();
    world.querySelectorAll(".pn").forEach((n) => {
      n.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = D.presentation.findIndex((p) => p.id === `today-${n.dataset.stage}`);
        if (idx >= 0) goStep(idx, true);
      });
    });
    world.querySelectorAll(".fr-seg").forEach((el) => el.setAttribute("stroke-dasharray", `0 ${el.dataset.len}`));
    buildJumpNav();
  }

  function buildJumpNav() {
    const nav = document.getElementById("jump-nav");
    const items = [
      { label: "Overview", idx: 0 },
      { label: "People", idx: 1 },
      { label: "Today", idx: 2, section: "today" },
      { label: "First Step", idx: 11, section: "fs" },
      { label: "Compare", idx: 14 },
    ];
    nav.innerHTML = items
      .map(
        (it) =>
          `<button type="button" class="jump-chip" data-index="${it.idx}"${it.section ? ` data-section="${it.section}"` : ""}>${esc(it.label)}</button>`
      )
      .join("");
    nav.querySelectorAll(".jump-chip").forEach((btn) => {
      btn.addEventListener("click", () => goStep(+btn.dataset.index, true));
    });
  }

  function syncNavButtons() {
    document.getElementById("btn-back").disabled = navLock || stepIndex === 0;
    document.getElementById("btn-next").disabled = navLock || stepIndex === D.presentation.length - 1;
  }

  function highlightStepUi(step) {
    document.getElementById("step-title").textContent = step.title;
    document.getElementById("progress").textContent = `${stepIndex + 1} of ${D.presentation.length}`;
    syncNavButtons();
    applyStepLayers(step);
  }

  function goStep(i, userNav) {
    if (navLock && userNav) return;
    stepIndex = Math.max(0, Math.min(D.presentation.length - 1, i));
    writeStepToUrl(stepIndex);
    const step = D.presentation[stepIndex];
    camera.stop();
    const shot = tourShot(step);
    const frFrom = frReveal;
    const frTo = frRevealForStep(step);
    const mode = trackMode(step);
    navLock = true;
    syncNavButtons();
    highlightStepUi(step);
    const instant = !userNav && frFrom === 0;
    if (instant) {
      camera.flyToBox(shot.box, shot.pad, 0, shot.solo);
      applyFrReveal(frTo, mode);
      navLock = false;
      syncNavButtons();
      return;
    }
    camera.flyToBox(shot.box, shot.pad, shot.ms, shot.solo, (e) => {
      applyFrReveal(frFrom + (frTo - frFrom) * e, mode);
      if (e >= 1) {
        navLock = false;
        syncNavButtons();
      }
    });
    applyFrReveal(frFrom, mode);
  }

  document.getElementById("btn-back").addEventListener("click", () => goStep(stepIndex - 1, true));
  document.getElementById("btn-next").addEventListener("click", () => goStep(stepIndex + 1, true));
  document.getElementById("btn-start").addEventListener("click", () => goStep(0, true));

  window.addEventListener("keydown", (e) => {
    if (navLock) return;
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
      const zoom = Math.exp(
        -Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode === 1 ? 33 : 1))) * 0.002
      );
      const k = Math.max(0.04, Math.min(1.5, a.k * zoom));
      camera.setState({ k, x: mx - (mx - a.x) * (k / a.k), y: my - (my - a.y) * (k / a.k) });
    },
    { passive: false }
  );

  viewport.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".pn")) return;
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
    try {
      viewport.releasePointerCapture(e.pointerId);
    } catch (_) {}
  }
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);
  window.addEventListener("resize", () => camera.resize());

  window.addEventListener("popstate", () => goStep(parseStepFromUrl(), false));

  renderMap();
  goStep(parseStepFromUrl(), false);
})();