(function () {
  const D = window.JOURNEY_DATA;
  const INK = "#470008";
  const RED = "#75080e";
  const MUTE = "#5b5e29";

  const MAP_W = 3000;
  const MAP_H = 1520;
  const STAGE_N = 8;
  const STAGE_X = [260, 590, 920, 1250, 1580, 1910, 2240, 2570];
  const BRANCH_X = [1080, 1300, 1520, 1740, 1960];
  const BRANCH_Y = 820;
  const COL_W = 300;
  const PATH_Y = 600;

  const C_BAND = { top: 80, bottom: 300 };
  const A_BAND = { top: 1080, bottom: 1300 };

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function frY(band, v) {
    const t = Math.max(0, Math.min(1, v));
    return band.bottom - t * (band.bottom - band.top);
  }

  function todayPoints(which) {
    const band = which === "c" ? C_BAND : A_BAND;
    const vals =
      which === "c" ? D.complainant.frustrationToday : D.accused.frustrationToday;
    return vals.map((v, i) => ({ x: STAGE_X[i], y: frY(band, v), v }));
  }

  function firstStepPoints(which) {
    const band = which === "c" ? C_BAND : A_BAND;
    const vals =
      which === "c"
        ? D.complainant.frustrationFirstStep
        : D.accused.frustrationFirstStep;
    const pts = [];
    for (let i = 0; i < 3; i++) {
      pts.push({ x: STAGE_X[i], y: frY(band, vals[i]), v: vals[i] });
    }
    for (let j = 0; j < 4; j++) {
      const vi = 3 + j;
      if (vi >= vals.length) break;
      pts.push({ x: BRANCH_X[j], y: frY(band, vals[vi]), v: vals[vi] });
    }
    return pts;
  }

  function buildFrSvg(which, track) {
    const pts = track === "today" ? todayPoints(which) : firstStepPoints(which);
    const band = which === "c" ? C_BAND : A_BAND;
    const floor = band.bottom;
    const cls = `fr-${track}-${which}`;
    const dLine = pts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(" ");
    const dFill = `${dLine} L ${pts[pts.length - 1].x} ${floor} L ${pts[0].x} ${floor} Z`;
    let segs = "";
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      const w = track === "today" ? 8 : 7;
      segs += `<line class="fr-seg ${cls}" data-track="${track}" data-which="${which}" data-idx="${i}" data-len="${len}" x1="${pts[i].x}" y1="${pts[i].y}" x2="${pts[i + 1].x}" y2="${pts[i + 1].y}" stroke="${RED}" stroke-width="${w}" stroke-linecap="butt" filter="url(#ink-rough)"/>`;
    }
    const dots = pts
      .map(
        (p, i) =>
          `<circle class="fr-dot ${cls}" data-track="${track}" data-which="${which}" data-idx="${i}" cx="${p.x}" cy="${p.y}" r="11" fill="${RED}" stroke="${INK}" stroke-width="3"/>`
      )
      .join("");
    return { dFill, segs, dots, pts, cls };
  }

  function buildMapHtml() {
    const cT = buildFrSvg("c", "today");
    const aT = buildFrSvg("a", "today");
    const cF = buildFrSvg("c", "firstStep");
    const aF = buildFrSvg("a", "firstStep");
    let s = "";

    s += `<svg class="edges-svg" width="${MAP_W}" height="${MAP_H}" viewBox="0 0 ${MAP_W} ${MAP_H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="${INK}" stroke-width="1" opacity="0.14"/>
        </pattern>
        <filter id="ink-rough" x="-4%" y="-4%" width="108%" height="108%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="${INK}"/>
        </marker>
      </defs>`;

    for (let i = 0; i < STAGE_N - 1; i++) {
      s += `<line class="path-today" x1="${STAGE_X[i] + 28}" y1="${PATH_Y}" x2="${STAGE_X[i + 1] - 28}" y2="${PATH_Y}" stroke="${INK}" stroke-width="4" marker-end="url(#arr)"/>`;
    }
    s += `<path class="path-loop" d="M ${STAGE_X[5] + 28} ${PATH_Y} L ${STAGE_X[6] - 28} ${PATH_Y} L ${STAGE_X[7] - 28} ${PATH_Y}" fill="none" stroke="${MUTE}" stroke-width="3" stroke-dasharray="10 8" marker-end="url(#arr)"/>`;
    s += `<path class="path-loop-arc" d="M ${STAGE_X[7] - 10} ${PATH_Y + 20} Q ${STAGE_X[6]} ${PATH_Y + 120} ${STAGE_X[6] - 28} ${PATH_Y + 4}" fill="none" stroke="${MUTE}" stroke-width="2.5" stroke-dasharray="8 6"/>`;

    s += `<path class="path-branch" d="M ${STAGE_X[2]} ${PATH_Y} L ${STAGE_X[2]} ${BRANCH_Y} L ${BRANCH_X[0]} ${BRANCH_Y}" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="12 8"/>`;
    for (let i = 0; i < BRANCH_X.length - 1; i++) {
      s += `<line class="path-branch" x1="${BRANCH_X[i] + 26}" y1="${BRANCH_Y}" x2="${BRANCH_X[i + 1] - 26}" y2="${BRANCH_Y}" stroke="${INK}" stroke-width="3" stroke-dasharray="12 8" marker-end="url(#arr)"/>`;
    }

    const fills = [
      [cT, "today-c"],
      [aT, "today-a"],
      [cF, "fs-c"],
      [aF, "fs-a"],
    ];
    fills.forEach(([layer, id]) => {
      s += `<path class="fr-fill" id="fill-${id}" d="${layer.dFill}" fill="url(#hatch)" opacity="0.5"/>`;
    });
    s += cT.segs + aT.segs + cF.segs + aF.segs + cT.dots + aT.dots + cF.dots + aF.dots;
    s += `</svg>`;

    s += `<div class="fr-scale map-layer" aria-hidden="true">
      <span>Very frustrated</span>
      <div class="bar"></div>
      <span>Calm</span>
      <span class="fr-note">Illustrative, not measured</span>
    </div>`;

    s += `<div class="track-label today-label" style="left:120px;top:${PATH_Y - 8}px">Today</div>`;
    s += `<div class="track-label fs-label" style="left:1080px;top:${BRANCH_Y - 36}px">With First Step</div>`;

    s += `<div id="persona-rail" class="persona-rail map-layer is-hidden">
      <div class="persona-block complainant">
        <img src="./${D.complainant.image}" alt="" />
        <h2>${esc(D.complainant.title)}</h2>
        <div class="persona-allies">${D.complainant.allies
          .map((a) => `<span class="lptag">${esc(a.label)}</span>`)
          .join("")}</div>
      </div>
      <div class="persona-block accused">
        <img src="./${D.accused.image}" alt="" />
        <h2>${esc(D.accused.title)}</h2>
        <div class="persona-allies">${D.accused.allies
          .map((a) => `<span class="lptag lav">${esc(a.label)}</span>`)
          .join("")}</div>
      </div>
    </div>`;

    s += `<div id="neutral-row" class="neutral-row map-layer is-hidden">${D.neutral
      .map((n) => `<span class="lptag mint">${esc(n.label)}</span>`)
      .join("")}</div>`;

    s += `<div class="sticky-note" id="sticky-0" style="left:${STAGE_X[2] - 120}px;top:108px;transform:rotate(-2deg)">${D.stickies[0].lines.map(esc).join("<br/>")}</div>`;
    s += `<div class="sticky-note" id="sticky-1" style="left:${STAGE_X[6] - 80}px;top:${PATH_Y + 52}px;transform:rotate(1deg)">${D.stickies[1].lines.map(esc).join("<br/>")}</div>`;

    D.branch.nodes.forEach((node, i) => {
      s += `<div class="branch-node" data-bn="${i}" style="left:${BRANCH_X[i] - 18}px;top:${BRANCH_Y - 18}px"><span></span></div>`;
      s += `<p class="branch-label" data-bn="${i}" style="left:${BRANCH_X[i]}px;top:${BRANCH_Y + 36}px">${esc(node.label)}</p>`;
    });
    s += `<p class="branch-note map-layer is-hidden" id="branch-settle-note" style="left:${BRANCH_X[4] - 140}px;top:${BRANCH_Y + 88}px">${esc(D.branch.settlementNote)}</p>`;

    s += D.interventions
      .map((x, i) => {
        const top = 330 + i * 120;
        return `<div class="intervention-card is-hidden" data-int="${x.id}" style="left:${BRANCH_X[1] - 160}px;top:${top}px"><strong>${esc(x.label)}</strong></div>`;
      })
      .join("");

    for (let i = 0; i < STAGE_N; i++) {
      const left = STAGE_X[i] - COL_W / 2;
      const cq = D.complainant.quotes[i];
      const aq = D.accused.quotes[i];
      const cExtra = cq.kind === "first-step" ? " first-step" : "";
      const aExtra = aq.kind === "first-step" ? " first-step" : "";
      s += `<div class="stage-col" data-stage="${i}" style="left:${left}px">
        <h3 class="stage-name">${esc(D.timeline[i])}</h3>
        <button type="button" class="pn" data-stage="${i}" aria-label="${esc(D.timeline[i])}"></button>
        <p class="stage-artefact">${esc(D.artefacts[i].main)}</p>
        <div class="card complainant${cExtra}">${esc(cq.text)}</div>
        <div class="card accused${aExtra}">${esc(aq.text)}</div>
      </div>`;
    }

    return s;
  }

  function colBox(i) {
    return {
      x: STAGE_X[i] - COL_W / 2 - 28,
      y: 36,
      w: COL_W + 56,
      h: MAP_H - 72,
    };
  }

  function tourShot(step) {
    const full = { x: 0, y: 20, w: MAP_W, h: MAP_H - 40 };
    switch (step.id) {
      case "overview":
        return { box: full, pad: 28, ms: 880, solo: false };
      case "compare":
        return { box: full, pad: 24, ms: 960, solo: false };
      case "personas":
        return { box: { x: 0, y: 48, w: 520, h: MAP_H - 96 }, pad: 40, ms: 860, solo: true };
      case "pause-15d":
        return { box: colBox(2), pad: 34, ms: 820, solo: true };
      case "today-6":
        return {
          box: {
            x: STAGE_X[5] - COL_W / 2 - 40,
            y: 36,
            w: STAGE_X[7] - STAGE_X[5] + COL_W + 80,
            h: MAP_H - 72,
          },
          pad: 36,
          ms: 860,
          solo: true,
        };
      case "fs-intro":
        return {
          box: { x: STAGE_X[0] - 80, y: 36, w: BRANCH_X[2] + 200, h: MAP_H - 72 },
          pad: 32,
          ms: 900,
          solo: false,
        };
      case "fs-window":
        return {
          box: { x: STAGE_X[1] - 60, y: 36, w: BRANCH_X[3] + 220, h: MAP_H - 72 },
          pad: 32,
          ms: 880,
          solo: false,
        };
      case "fs-settle":
        return {
          box: { x: BRANCH_X[2] - 280, y: 36, w: 920, h: MAP_H - 72 },
          pad: 36,
          ms: 860,
          solo: true,
        };
      default:
        if (step.id && step.id.startsWith("today-") && step.stage != null) {
          return { box: colBox(step.stage), pad: 34, ms: 780, solo: true };
        }
        return { box: full, pad: 32, ms: 860, solo: false };
    }
  }

  function frRevealForStep(step) {
    if (step.id === "overview") return 1.2;
    if (step.id === "compare") return 8;
    if (step.track === "firstStep") {
      if (step.id === "fs-settle") return 6;
      return 5;
    }
    if (step.stage != null) return step.stage + 1.05;
    if (step.id === "personas") return 2;
    return 8;
  }

  function activeTrack(step) {
    if (step.track === "firstStep") return "firstStep";
    if (step.track === "compare") return "both";
    return "today";
  }

  const viewport = document.getElementById("viewport");
  const world = document.getElementById("world");
  world.style.width = `${MAP_W}px`;
  world.style.height = `${MAP_H}px`;

  const camera = window.JourneyCamera(
    viewport,
    world,
    { w: MAP_W, h: MAP_H },
    { left: 16, top: 72, right: 16, bottom: 16 }
  );

  let stepIndex = 0;
  let frReveal = 0;
  let navLock = false;

  function applyFrReveal(value, trackMode) {
    frReveal = value;
    world.querySelectorAll(".fr-seg").forEach((el) => {
      const tr = el.dataset.track;
      const show =
        trackMode === "both" || (trackMode === "today" && tr === "today") || (trackMode === "firstStep" && tr === "firstStep");
      const idx = +el.dataset.idx;
      const len = +el.dataset.len;
      const vis = show ? Math.min(1, Math.max(0, value - idx)) : 0;
      el.setAttribute("stroke-dasharray", `${len * vis} ${len}`);
      el.style.opacity = trackMode === "both" && tr === "firstStep" ? "0.85" : "1";
    });
    world.querySelectorAll(".fr-dot").forEach((el) => {
      const tr = el.dataset.track;
      const idx = +el.dataset.idx;
      const show = trackMode === "both" || trackMode === tr;
      el.style.opacity = show && value >= idx + 0.12 ? "1" : "0.12";
    });
  }

  function applyStepLayers(step) {
    const track = activeTrack(step);
    let focus = -1;
    if (step.id === "pause-15d") focus = 2;
    else if (step.id.startsWith("today-") && step.stage != null) focus = step.stage;
    const wide =
      step.id === "overview" || step.id === "compare" || step.id === "fs-intro" || step.id === "fs-window";

    world.querySelector(".today-label").style.opacity = track === "firstStep" && step.id !== "compare" ? "0.35" : "1";
    world.querySelector(".fs-label").style.opacity =
      track === "today" && !["overview", "compare", "fs-intro", "fs-window", "fs-settle"].includes(step.id)
        ? "0.25"
        : "1";

    document.getElementById("persona-rail").classList.toggle("is-hidden", step.id !== "personas");
    document.getElementById("neutral-row").classList.toggle("is-hidden", step.id !== "overview");

    world.querySelectorAll(".stage-col").forEach((col) => {
      const st = +col.dataset.stage;
      let on = wide;
      if (!on && focus >= 0) on = st === focus;
      if (!on && step.id === "today-6") on = st >= 5 && st <= 7;
      if (!on && step.id.startsWith("today-")) on = st === step.stage;
      col.classList.toggle("dim", !on);
    });

    document.getElementById("sticky-0").style.visibility =
      step.id === "pause-15d" || step.id === "overview" || step.id === "compare" ? "visible" : "hidden";
    document.getElementById("sticky-1").style.visibility =
      step.id === "today-6" || step.id === "today-7" || step.id === "overview" || step.id === "compare"
        ? "visible"
        : "hidden";

    world.querySelectorAll(".intervention-card").forEach((el) => {
      el.classList.toggle("is-hidden", step.id !== "fs-window");
    });
    document.getElementById("branch-settle-note").classList.toggle("is-hidden", step.id !== "fs-settle");

    world.querySelectorAll(".path-today").forEach((el) => {
      el.style.opacity = track === "firstStep" && step.id !== "compare" ? "0.2" : "1";
    });
    world.querySelectorAll(".path-branch").forEach((el) => {
      el.style.opacity = track === "today" && !["overview", "compare"].includes(step.id) ? "0.15" : "1";
    });

    document.querySelectorAll(".jump-chip").forEach((btn) => {
      btn.classList.toggle("on", +btn.dataset.index === stepIndex);
    });

    applyFrReveal(frReveal, track === "both" ? "both" : track);
  }

  function syncNavButtons() {
    document.getElementById("btn-back").disabled = navLock || stepIndex === 0;
    document.getElementById("btn-next").disabled = navLock || stepIndex === D.presentation.length - 1;
  }

  function renderMap() {
    world.innerHTML = buildMapHtml();
    world.querySelectorAll(".pn").forEach((n) => {
      n.addEventListener("click", (e) => {
        e.stopPropagation();
        const st = +n.dataset.stage;
        const idx = D.presentation.findIndex((p) => p.id === `today-${st}`);
        if (idx >= 0) goStep(idx, true);
      });
    });
    world.querySelectorAll(".fr-seg").forEach((el) => {
      el.setAttribute("stroke-dasharray", `0 ${el.dataset.len}`);
    });
    buildJumpNav();
    applyFrReveal(0, "today");
  }

  function buildJumpNav() {
    const nav = document.getElementById("jump-nav");
    const items = [
      { label: "Overview", idx: 0 },
      { label: "People", idx: 1 },
      ...D.timeline.map((t, i) => ({ label: t.split(" ")[0], idx: 2 + i })),
      { label: "15d pause", idx: D.presentation.findIndex((p) => p.id === "pause-15d") },
      { label: "First Step", idx: D.presentation.findIndex((p) => p.id === "fs-intro") },
      { label: "Compare", idx: D.presentation.length - 1 },
    ];
    nav.innerHTML = items
      .map(
        (it) =>
          `<button type="button" class="jump-chip" data-index="${it.idx}">${esc(it.label)}</button>`
      )
      .join("");
    nav.querySelectorAll(".jump-chip").forEach((btn) => {
      btn.addEventListener("click", () => goStep(+btn.dataset.index, true));
    });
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
    const track = activeTrack(step);
    navLock = true;
    syncNavButtons();
    highlightStepUi(step);
    camera.flyToBox(shot.box, shot.pad, shot.ms, shot.solo, (e) => {
      applyFrReveal(frFrom + (frTo - frFrom) * e, track === "both" ? "both" : track);
      if (e >= 1) {
        navLock = false;
        syncNavButtons();
      }
    });
    applyFrReveal(frFrom, track === "both" ? "both" : track);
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
      camera.setState({
        k,
        x: mx - (mx - a.x) * (k / a.k),
        y: my - (my - a.y) * (k / a.k),
      });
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
    camera.setState({
      ...a,
      x: drag.tx + (e.clientX - drag.x),
      y: drag.ty + (e.clientY - drag.y),
    });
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