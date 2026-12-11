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

  const MAP_W = 2880;
  const MAP_H = 1540;
  const TODAY_TOP = 48;
  const TODAY_H = 760;
  const FS_TOP = 840;
  const FS_H = 660;

  const T_PATH = TODAY_TOP + 400;
  const FS_BRANCH = FS_TOP + 300;
  const FS_INTERV_Y = FS_TOP + 118;
  const FS_LABEL_Y = FS_BRANCH + 44;

  const FR_AMP = 1.75;

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function stretch(v) {
    const t = Math.max(0, Math.min(1, v));
    return Math.max(0, Math.min(1, 0.5 + (t - 0.5) * FR_AMP));
  }

  function frY(top, bottom, v) {
    const vv = stretch(v);
    return bottom - vv * (bottom - top);
  }

  function bandToday(which) {
    return which === "c"
      ? { top: TODAY_TOP + 56, bottom: TODAY_TOP + 248 }
      : { top: TODAY_TOP + 508, bottom: TODAY_TOP + 700 };
  }

  function bandFs(which) {
    return which === "c"
      ? { top: FS_TOP + 52, bottom: FS_TOP + 220 }
      : { top: FS_TOP + 462, bottom: FS_TOP + 630 };
  }

  function todayPts(which) {
    const b = bandToday(which);
    const vals = which === "c" ? D.complainant.frustrationToday : D.accused.frustrationToday;
    return vals.map((v, i) => ({ x: STAGE_X[i], y: frY(b.top, b.bottom, v) }));
  }

  function fsPts(which) {
    const b = bandFs(which);
    const vals =
      which === "c" ? D.complainant.frustrationFirstStep : D.accused.frustrationFirstStep;
    const pts = [];
    for (let i = 0; i < 3; i++) pts.push({ x: STAGE_X[i], y: frY(b.top, b.bottom, vals[i]) });
    for (let j = 0; j < 4; j++) {
      const vi = 3 + j;
      if (vi < vals.length) pts.push({ x: BRANCH_X[j], y: frY(b.top, b.bottom, vals[vi]) });
    }
    return pts;
  }

  function frLayer(pts, track, which, stroke, sw) {
    const floor = which === "c" ? (track === "today" ? bandToday("c").bottom : bandFs("c").bottom) : track === "today" ? bandToday("a").bottom : bandFs("a").bottom;
    const cls = `fr-${track}-${which}`;
    const d = pts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(" ");
    const dFill = `${d} L ${pts[pts.length - 1].x} ${floor} L ${pts[0].x} ${floor} Z`;
    let segs = "";
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      segs += `<line class="fr-seg ${cls}" data-track="${track}" data-idx="${i}" data-len="${len}" x1="${pts[i].x}" y1="${pts[i].y}" x2="${pts[i + 1].x}" y2="${pts[i + 1].y}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="butt" filter="url(#ink-rough)"/>`;
    }
    const dots = pts
      .map(
        (p, i) =>
          `<circle class="fr-dot ${cls}" data-track="${track}" data-idx="${i}" cx="${p.x}" cy="${p.y}" r="10" fill="${stroke}" stroke="${INK}" stroke-width="2.5"/>`
      )
      .join("");
    return { dFill, segs, dots };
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
    const cT = frLayer(todayPts("c"), "today", "c", RED, 10);
    const aT = frLayer(todayPts("a"), "today", "a", RED, 10);
    const cF = frLayer(fsPts("c"), "firstStep", "c", AFTER, 8);
    const aF = frLayer(fsPts("a"), "firstStep", "a", AFTER, 8);
    let s = "";

    s += `<div class="row-panel today-panel" style="top:${TODAY_TOP}px;height:${TODAY_H}px"></div>`;
    s += `<div class="row-panel fs-panel" style="top:${FS_TOP}px;height:${FS_H}px"></div>`;
    s += `<h2 class="row-heading before-heading" style="top:${TODAY_TOP + 12}px">Before (Today)</h2>`;
    s += `<h2 class="row-heading after-heading" style="top:${FS_TOP + 12}px">After (With First Step)</h2>`;

    s += `<svg class="edges-svg" width="${MAP_W}" height="${MAP_H}">
      <defs>
        <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="${INK}" stroke-width="1" opacity="0.12"/>
        </pattern>
        <filter id="ink-rough">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8"/>
        </filter>
        <marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="${INK}"/>
        </marker>
      </defs>`;

    for (let i = 0; i < STAGE_N - 1; i++) {
      s += `<line class="path-today" x1="${STAGE_X[i] + 26}" y1="${T_PATH}" x2="${STAGE_X[i + 1] - 26}" y2="${T_PATH}" stroke="${INK}" stroke-width="4" marker-end="url(#arr)"/>`;
    }
    s += `<path d="M ${STAGE_X[6] - 26} ${T_PATH + 70} Q ${STAGE_X[6]} ${T_PATH + 130} ${STAGE_X[7] - 26} ${T_PATH + 8}" fill="none" stroke="${MUTE}" stroke-width="2.5" stroke-dasharray="8 6"/>`;

    s += `<path class="path-branch" d="M ${STAGE_X[2]} ${T_PATH} L ${STAGE_X[2]} ${FS_BRANCH - 60} L ${BRANCH_X[0]} ${FS_BRANCH}" fill="none" stroke="${AFTER}" stroke-width="3" stroke-dasharray="10 7"/>`;
    for (let i = 0; i < BRANCH_X.length - 1; i++) {
      s += `<line class="path-branch" x1="${BRANCH_X[i] + 22}" y1="${FS_BRANCH}" x2="${BRANCH_X[i + 1] - 22}" y2="${FS_BRANCH}" stroke="${AFTER}" stroke-width="3" stroke-dasharray="10 7" marker-end="url(#arr)"/>`;
    }

    [[cT, "tc"], [aT, "ta"], [cF, "fc"], [aF, "fa"]].forEach(([L, id]) => {
      s += `<path class="fr-fill fill-${id}" d="${L.dFill}" fill="url(#hatch)" opacity="0.45"/>`;
    });
    s += cT.segs + aT.segs + cF.segs + aF.segs + cT.dots + aT.dots + cF.dots + aF.dots;
    s += `</svg>`;

    s += `<div class="fr-scale"><span>Very frustrated</span><div class="bar"></div><span>Calm</span><span class="fr-note">Illustrative, not measured</span></div>`;

    function lanePersona(which, row) {
      const p = which === "c" ? D.complainant : D.accused;
      const top = row === "today" ? (which === "c" ? TODAY_TOP + 88 : TODAY_TOP + 536) : which === "c" ? FS_TOP + 84 : FS_TOP + 494;
      const allies =
        row === "today"
          ? `<div class="persona-allies is-hidden-allies">${p.allies
              .map((a) => `<span class="lptag ${which === "a" ? "lav" : ""}">${esc(a.label)}</span>`)
              .join("")}</div>`
          : "";
      return `<div class="lane-persona" data-row="${row}" data-which="${which}" style="top:${top}px">
        <img src="./${p.image}" alt="" />
        <span class="lane-name">${esc(p.title)}</span>${allies}
      </div>`;
    }
    s += lanePersona("c", "today") + lanePersona("a", "today");
    s += lanePersona("c", "fs") + lanePersona("a", "fs");

    s += `<div id="neutral-row" class="neutral-row is-hidden">${D.neutral
      .map((n) => `<span class="lptag mint">${esc(n.label)}</span>`)
      .join("")}</div>`;

    s += `<div class="sticky-note" id="sticky-0" style="left:${STAGE_X[2] - 100}px;top:${TODAY_TOP + 68}px">${D.stickies[0].lines.map(esc).join("<br/>")}</div>`;
    s += `<div class="sticky-note" id="sticky-1" style="left:${STAGE_X[6] + 40}px;top:${T_PATH + 88}px">${D.stickies[1].lines.map(esc).join("<br/>")}</div>`;

    s += `<div class="intervention-card is-hidden" id="int-pack" style="left:${BRANCH_X[0] - 130}px;top:${FS_INTERV_Y}px"><strong>${esc(D.branch.nodes[0].label)}</strong></div>`;
    D.interventions.forEach((x, i) => {
      s += `<div class="intervention-card is-hidden" data-int="${x.id}" style="left:${BRANCH_X[i + 1] - 130}px;top:${FS_INTERV_Y}px"><strong>${esc(x.label)}</strong></div>`;
    });

    D.branch.nodes.forEach((node, i) => {
      s += `<div class="branch-node" style="left:${BRANCH_X[i] - 16}px;top:${FS_BRANCH - 16}px"></div>`;
      s += `<p class="branch-label" style="left:${BRANCH_X[i]}px;top:${FS_LABEL_Y}px">${stageTitleHtml(node.label)}</p>`;
    });
    s += `<p class="branch-note is-hidden" id="branch-settle-note" style="left:${BRANCH_X[4] - 150}px;top:${FS_LABEL_Y + 56}px">${esc(D.branch.settlementNote)}</p>`;

    for (let i = 0; i < STAGE_N; i++) {
      const left = STAGE_X[i] - COL_W / 2;
      const cq = D.complainant.quotes[i];
      const aq = D.accused.quotes[i];
      s += `<div class="stage-col" data-stage="${i}" style="left:${left}px;top:${TODAY_TOP}px;height:${TODAY_H}px">
        <h3 class="stage-name">${stageTitleHtml(D.timeline[i])}</h3>
        <button type="button" class="pn" data-stage="${i}"></button>
        <p class="stage-artefact">${esc(D.artefacts[i].main)}</p>
        <div class="card complainant${cq.kind === "first-step" ? " first-step" : ""} quote-card" data-quote="c">${esc(cq.text)}</div>
        <div class="card accused${aq.kind === "first-step" ? " first-step" : ""} quote-card" data-quote="a">${esc(aq.text)}</div>
      </div>`;
    }
    return s;
  }

  function colBox(i) {
    return { x: STAGE_X[i] - COL_W / 2 - 32, y: TODAY_TOP - 8, w: COL_W + 64, h: TODAY_H + 16 };
  }

  function tourShot(step) {
    const full = { x: 180, y: TODAY_TOP - 20, w: STAGE_X[7] + 200, h: MAP_H - TODAY_TOP };
    const todayWide = { x: 160, y: TODAY_TOP - 12, w: STAGE_X[7] + 140, h: TODAY_H + 24 };
    const fsWide = { x: 160, y: FS_TOP - 16, w: BRANCH_X[4] + 200, h: FS_H + 32 };
    switch (step.id) {
      case "overview":
        return { box: full, pad: 28, ms: 880, solo: false };
      case "compare":
        return { box: full, pad: 24, ms: 960, solo: false };
      case "personas":
        return { box: { x: 0, y: TODAY_TOP, w: 560, h: MAP_H - TODAY_TOP }, pad: 36, ms: 860, solo: true };
      case "pause-15d":
        return { box: colBox(2), pad: 32, ms: 820, solo: true };
      case "today-6":
        return {
          box: { x: STAGE_X[5] - COL_W, y: TODAY_TOP - 8, w: STAGE_X[7] - STAGE_X[5] + COL_W * 2, h: TODAY_H + 16 },
          pad: 32,
          ms: 860,
          solo: true,
        };
      case "fs-intro":
        return { box: fsWide, pad: 30, ms: 900, solo: false };
      case "fs-window":
        return { box: fsWide, pad: 28, ms: 880, solo: false };
      case "fs-settle":
        return {
          box: { x: BRANCH_X[2] - 360, y: FS_TOP - 12, w: 880, h: FS_H + 24 },
          pad: 32,
          ms: 860,
          solo: true,
        };
      default:
        if (step.id.startsWith("today-") && step.stage != null) {
          return { box: colBox(step.stage), pad: 32, ms: 780, solo: true };
        }
        return { box: full, pad: 28, ms: 860, solo: false };
    }
  }

  function frRevealForStep(step) {
    if (step.id === "overview") return 1;
    if (step.id === "compare") return 8;
    if (step.track === "firstStep") return step.id === "fs-settle" ? 6 : 5;
    if (step.stage != null) return step.stage + 1;
    if (step.id === "personas") return 1.5;
    return 8;
  }

  const viewport = document.getElementById("viewport");
  const world = document.getElementById("world");
  world.style.width = `${MAP_W}px`;
  world.style.height = `${MAP_H}px`;

  const camera = window.JourneyCamera(viewport, world, { w: MAP_W, h: MAP_H }, {
    left: 16,
    top: 56,
    right: 16,
    bottom: 16,
  });

  let stepIndex = 0;
  let frReveal = 0;
  let navLock = false;

  function trackMode(step) {
    if (step.id === "compare") return "both";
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
      const vis = on ? Math.min(1, Math.max(0, value - idx)) : 0;
      el.setAttribute("stroke-dasharray", `${len * vis} ${len}`);
      el.style.opacity = mode === "both" && tr === "firstStep" ? "0.92" : on ? "1" : "0.08";
    });
    world.querySelectorAll(".fr-dot").forEach((el) => {
      const tr = el.classList.contains("fr-today-c") || el.classList.contains("fr-today-a") ? "today" : "firstStep";
      const idx = +el.dataset.idx;
      const on = mode === "both" || mode === tr;
      el.style.opacity = on && value >= idx + 0.1 ? "1" : "0.1";
    });
    world.querySelectorAll(".fr-fill").forEach((el) => {
      el.style.opacity = mode === "both" ? "0.4" : el.classList.contains("fill-tc") || el.classList.contains("fill-ta") ? (mode === "today" ? "0.45" : "0.06") : mode === "firstStep" ? "0.4" : "0.06";
    });
  }

  function applyStepLayers(step) {
    const mode = trackMode(step);
    const wide = ["overview", "compare", "fs-intro", "fs-window"].includes(step.id);
    let focus = -1;
    if (step.id === "pause-15d") focus = 2;
    else if (step.id.startsWith("today-") && step.stage != null) focus = step.stage;

    document.getElementById("neutral-row").classList.toggle("is-hidden", step.id !== "overview");
    document.querySelectorAll(".persona-allies").forEach((el) => {
      el.classList.toggle("show-allies", step.id === "personas");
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
      const show = focus >= 0 && st === focus;
      card.classList.toggle("quote-show", show);
    });

    world.querySelectorAll(".today-panel, .path-today, .before-heading").forEach((el) => {
      el.style.opacity = mode === "firstStep" && step.id !== "compare" ? "0.35" : "1";
    });
    world.querySelectorAll(".fs-panel, .path-branch, .after-heading, .branch-label, .branch-node").forEach((el) => {
      const showFs = mode === "firstStep" || step.id === "compare" || step.id === "overview";
      el.style.opacity = showFs ? "1" : "0.2";
    });

    document.getElementById("sticky-0").style.visibility =
      step.id === "pause-15d" || step.id === "overview" || step.id === "compare" ? "visible" : "hidden";
    document.getElementById("sticky-1").style.visibility =
      ["today-6", "today-7", "overview", "compare"].includes(step.id) ? "visible" : "hidden";

    const showInt = step.id === "fs-window";
    world.querySelectorAll(".intervention-card").forEach((el) => el.classList.toggle("is-hidden", !showInt));
    world.querySelectorAll(".branch-label").forEach((el) => {
      el.style.visibility = showInt ? "hidden" : "visible";
    });
    document.getElementById("branch-settle-note").classList.toggle("is-hidden", step.id !== "fs-settle");

    document.querySelectorAll(".jump-chip").forEach((btn) => {
      btn.classList.toggle("on", +btn.dataset.index === stepIndex);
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
      ...D.timeline.map((_, i) => ({ label: String(i + 1), idx: 2 + i })),
      { label: "15d", idx: 10 },
      { label: "FS", idx: 11 },
      { label: "Compare", idx: 14 },
    ];
    nav.innerHTML = items
      .map((it) => `<button type="button" class="jump-chip" data-index="${it.idx}">${esc(it.label)}</button>`)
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
    const step = D.presentation[stepIndex];
    camera.stop();
    const shot = tourShot(step);
    const frFrom = frReveal;
    const frTo = frRevealForStep(step);
    const mode = trackMode(step);
    navLock = true;
    syncNavButtons();
    highlightStepUi(step);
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
  viewport.addEventListener("wheel", (e) => {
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
  }, { passive: false });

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

  renderMap();
  goStep(0, false);
})();