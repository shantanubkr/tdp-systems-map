(function () {
  const D = window.JOURNEY_DATA;
  const STROKE = "#470008";
  const INK = "#75080e";
  const MUTE = "#5b5e29";

  const MAP_W = 3280;
  const MAP_H = 900;
  const MAP_PAD_Y = 36;
  const XS = [300, 820, 1340, 1860, 2380];
  const X_LATE = [2720, 2940, 3160];
  const Y_PATH = 458;
  const Y_TL = 52;
  const ZC = { t: 198, b: 318 };
  const ZA = { t: 598, b: 718 };
  const TOK_X = 118;
  const FR_AMP = 1.62;

  const V0 = {
    c: D.frustrationLine.complainantStart,
    a: D.frustrationLine.accusedStart,
  };
  const VEND = D.frustrationLine.endLevel;
  const END_X = XS[4] + 200;

  function stretchV(v) {
    const t = Math.max(0, Math.min(1, v));
    return Math.max(0, Math.min(1, 0.5 + (t - 0.5) * FR_AMP));
  }

  function ramp(v) {
    const t = stretchV(v);
    if (t < 0.2) return mix("#c8cab0", "#d4d6b0", t / 0.2);
    if (t < 0.45) return mix("#d4d6b0", "#efe3a8", (t - 0.2) / 0.25);
    if (t < 0.65) return mix("#efe3a8", "#e8b8a8", (t - 0.45) / 0.2);
    if (t < 0.82) return mix("#e8b8a8", "#c45a52", (t - 0.65) / 0.17);
    return mix("#c45a52", "#5a0208", (t - 0.82) / 0.18);
  }

  function mix(a, b, u) {
    const pa = hex(a),
      pb = hex(b);
    return `rgb(${[0, 1, 2]
      .map((i) => Math.round(pa[i] + (pb[i] - pa[i]) * u))
      .join(",")})`;
  }

  function hex(h) {
    const s = h.replace("#", "");
    return [
      parseInt(s.slice(0, 2), 16),
      parseInt(s.slice(2, 4), 16),
      parseInt(s.slice(4, 6), 16),
    ];
  }

  function yLane(zone, v) {
    const vv = stretchV(v);
    const pad = 4;
    const top = zone.t + pad;
    const bot = zone.b - pad;
    return bot - vv * (bot - top);
  }

  function laneKnots(key) {
    const vals = key === "c" ? D.complainant.frustration : D.accused.frustration;
    return [
      { x: TOK_X, v: V0[key] },
      ...vals.map((v, i) => ({ x: XS[i], v })),
      { x: END_X, v: VEND },
    ];
  }

  function lanePts(key) {
    const zone = key === "c" ? ZC : ZA;
    const knots = laneKnots(key);
    const pts = [];
    for (let i = 0; i < knots.length - 1; i++) {
      const a = knots[i];
      const b = knots[i + 1];
      pts.push([a.x, yLane(zone, a.v)]);
      const dx = b.x - a.x;
      const mx = a.x + dx * 0.5;
      const dv = b.v - a.v;
      if (dv > 0.1) {
        const peak = Math.min(1, Math.max(a.v, b.v) + Math.min(0.22, dv * 0.45));
        pts.push([mx - dx * 0.14, yLane(zone, a.v + dv * 0.35)]);
        pts.push([mx, yLane(zone, peak)]);
        pts.push([mx + dx * 0.14, yLane(zone, b.v - dv * 0.2)]);
      } else if (dv < -0.1) {
        const trough = Math.max(0, Math.min(a.v, b.v) - Math.min(0.18, -dv * 0.35));
        pts.push([mx - dx * 0.12, yLane(zone, (a.v + b.v) / 2 + 0.06)]);
        pts.push([mx, yLane(zone, trough)]);
        pts.push([mx + dx * 0.12, yLane(zone, (a.v + b.v) / 2)]);
      } else if (Math.abs(dv) > 0.025) {
        pts.push([mx, yLane(zone, b.v)]);
      }
    }
    const last = knots[knots.length - 1];
    pts.push([last.x, yLane(zone, last.v)]);
    return pts;
  }

  function segIntensity(key, segIndex) {
    const knots = laneKnots(key);
    const vals = key === "c" ? D.complainant.frustration : D.accused.frustration;
    const idx = Math.min(vals.length, Math.max(0, Math.floor(segIndex / 2)));
    if (segIndex === 0) return (V0[key] + vals[0]) / 2;
    if (idx >= vals.length) return (vals[vals.length - 1] + VEND) / 2;
    return (vals[Math.max(0, idx - 1)] + vals[idx]) / 2;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function frustrationPath(key) {
    const pts = lanePts(key);
    let segs = "";
    for (let i = 0; i < pts.length - 1; i++) {
      const intensity = segIntensity(key, i);
      const col = ramp(intensity);
      const sw = 11 + intensity * 9;
      const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segs += `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[i + 1][0]}" y2="${
        pts[i + 1][1]
      }" stroke="${col}" stroke-width="${sw}" stroke-linecap="butt" stroke-linejoin="miter" class="fr-seg fr-${key}" data-idx="${i}" data-len="${len}" stroke-dasharray="0 ${len}"/>`;
    }
    const slot = `<path d="M ${pts
      .map((p) => p.join(" "))
      .join(" L ")}" fill="none" stroke="${STROKE}" stroke-width="8" opacity="0.14" stroke-linejoin="miter"/>`;
    return slot + segs;
  }

  function sticky(x, y, w, lines, rot) {
    const h = 16 + lines.length * 14;
    const cx = x + w / 2;
    const cy = y + h / 2;
    let t = "";
    lines.forEach((ln, i) => {
      t += `<text x="${cx}" y="${y + 18 + i * 14}" text-anchor="middle" font-size="11" font-weight="600">${esc(
        ln
      )}</text>`;
    });
    return `<g transform="rotate(${rot} ${cx} ${cy})" class="sticky">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#efe3a8" stroke="${STROKE}" stroke-width="1.2" rx="2"/>
      ${t}
    </g>`;
  }

  function quoteCard(x, y, w, h, q) {
    const dash = q.kind === "first-step" ? ' stroke-dasharray="5 3"' : "";
    return `<g class="quote">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fef0d5" stroke="${STROKE}" stroke-width="1.2" rx="6"${dash}/>
      <text x="${x + 10}" y="${y + 26}" font-size="12" font-style="italic" fill="${MUTE}">${esc(
      q.text
    )}</text>
    </g>`;
  }

  function illoSlot(i) {
    const x = XS[i] - 60;
    const y = Y_PATH - 118;
    const slot = D.stageIllustrations[i];
    const w = 120;
    const h = 88;
    if (slot.image) {
      return `<image class="illo ink-illu" href="${esc(slot.image)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
    }
    return `<g class="illo-slot" data-stage="${i}">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="7 5" rx="8" opacity="0.5"/>
    </g>`;
  }

  function buildMap() {
    let s = `<svg class="map" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}">`;

    s += `<defs>
      <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
        <path d="M0,0 L6,3 L0,6 Z" fill="${STROKE}"/>
      </marker>
      <linearGradient id="leg" x1="0" x2="1">
        <stop offset="0" stop-color="#d4d6b0"/><stop offset="1" stop-color="#75080e"/>
      </linearGradient>
    </defs>`;

    s += `<line x1="${XS[0] - 40}" y1="${Y_TL + 8}" x2="${XS[4] + 40}" y2="${
      Y_TL + 8
    }" stroke="${STROKE}" stroke-width="1" opacity="0.35"/>`;
    D.timeline.forEach((label, i) => {
      const x = i < 5 ? XS[i] : X_LATE[i - 5];
      const faint = i >= 5 ? ' class="faint"' : "";
      const fill = i < 5 ? INK : "#fef0d5";
      s += `<g${faint}><circle cx="${x}" cy="${Y_TL + 8}" r="5" fill="${fill}" stroke="${STROKE}" stroke-width="1.5"/>`;
      if (i < 5) {
        s += `<text x="${x}" y="${Y_TL + 32}" text-anchor="middle" font-size="11">${esc(
          label
        )}</text>`;
      }
      s += `</g>`;
    });

    const xm = (XS[2] + XS[3]) / 2;
    s += `<g class="first-step-mark">
      <path d="M${xm} ${Y_TL + 42} l6 10 h-12 z" fill="${INK}"/>
      <text x="${xm}" y="${Y_TL + 64}" text-anchor="middle" font-size="11" font-weight="700">${esc(
      D.firstStep.label
    )}</text>
    </g>`;

    s += sticky(X_LATE[1] - 20, Y_TL + 2, 128, D.stickies[3].lines, 1);

    for (let i = 0; i < 4; i++) {
      s += `<line x1="${XS[i]}" y1="${Y_PATH}" x2="${XS[i + 1]}" y2="${Y_PATH}" stroke="${STROKE}" stroke-width="2" marker-end="url(#arr)"/>`;
    }
    s += `<line class="faint" x1="${XS[4]}" y1="${Y_PATH}" x2="${X_LATE[0]}" y2="${Y_PATH}" stroke="${STROKE}" stroke-width="1.5" stroke-dasharray="6 6" marker-end="url(#arr)"/>`;
    s += `<line class="faint" x1="${X_LATE[0]}" y1="${Y_PATH}" x2="${X_LATE[1]}" y2="${Y_PATH}" stroke="${STROKE}" stroke-width="1.5" stroke-dasharray="6 6" marker-end="url(#arr)"/>`;
    s += `<line class="faint" x1="${X_LATE[1]}" y1="${Y_PATH}" x2="${X_LATE[2]}" y2="${Y_PATH}" stroke="${STROKE}" stroke-width="1.5" stroke-dasharray="6 6" marker-end="url(#arr)"/>`;

    D.zoomStages.forEach((_title, i) => {
      s += `<g class="node" data-stage="${i}">
        <circle class="stage-dot" cx="${XS[i]}" cy="${Y_PATH}" r="14" fill="#fef0d5" stroke="${STROKE}" stroke-width="2.5"/>
        <text x="${XS[i]}" y="${Y_PATH + 36}" text-anchor="middle" class="label-sm" font-size="11">${esc(
        D.artefacts[i].main
      )}</text>
      </g>`;
    });

    s += `<image class="ink-illu" href="./${D.complainant.image}" x="44" y="${
      ZC.t + 10
    }" width="88" height="88" preserveAspectRatio="xMidYMid meet"/>`;
    s += `<image class="ink-illu" href="./${D.accused.image}" x="44" y="${
      ZA.t + 10
    }" width="88" height="88" preserveAspectRatio="xMidYMid meet"/>`;

    const chipX = 140;
    let chipsY = ZC.t + 12;
    D.complainant.allies.forEach((a) => {
      const w = Math.min(132, 14 + a.label.length * 6.2);
      s += `<g><rect x="${chipX}" y="${chipsY}" width="${w}" height="22" rx="11" fill="#efe3a8" stroke="${STROKE}" stroke-width="1"/>
      <text x="${chipX + 10}" y="${chipsY + 15}" font-size="10" font-weight="600">${esc(a.label)}</text></g>`;
      chipsY += 26;
    });

    chipsY = ZA.t + 12;
    D.accused.allies.forEach((a) => {
      const w = Math.min(132, 14 + a.label.length * 6.2);
      s += `<g><rect x="${chipX}" y="${chipsY}" width="${w}" height="22" rx="11" fill="#e2d0d4" stroke="${STROKE}" stroke-width="1"/>
      <text x="${chipX + 10}" y="${chipsY + 15}" font-size="10" font-weight="600">${esc(a.label)}</text></g>`;
      chipsY += 26;
    });

    let nx = 556;
    const ny = Y_PATH + 28;
    D.neutral.forEach((n) => {
      const w = Math.min(124, 12 + n.label.length * 6.2);
      s += `<g><rect x="${nx}" y="${ny}" width="${w}" height="22" rx="11" fill="#d4d6b0" stroke="${STROKE}" stroke-width="1"/>
      <text x="${nx + w / 2}" y="${ny + 15}" text-anchor="middle" font-size="10" font-weight="600">${esc(
        n.label
      )}</text></g>`;
      nx += w + 10;
    });

    s += frustrationPath("c");
    s += frustrationPath("a");

    for (let i = 0; i < 5; i++) {
      s += illoSlot(i);
      s += quoteCard(XS[i] - 86, ZC.b + 44, 172, 40, D.complainant.quotes[i]);
      s += quoteCard(XS[i] - 86, ZA.b + 44, 172, 40, D.accused.quotes[i]);
    }

    s += sticky(XS[2] - 128, ZC.t + 2, 96, D.stickies[0].lines, -2.5);
    s += sticky(XS[1] + 96, Y_PATH + 34, 100, D.stickies[2].lines, 1.2);
    s += sticky(XS[4] - 126, ZC.t + 2, 112, D.stickies[1].lines, 2.2);

    s += `<g class="legend" transform="translate(2520, ${MAP_H - 64})">
      <text font-size="11" font-weight="600" fill="${MUTE}">Frustration</text>
      <rect x="0" y="14" width="132" height="7" fill="url(#leg)" stroke="${STROKE}" stroke-width="1"/>
      <text y="36" font-size="10" fill="${MUTE}">Calm</text>
      <text x="132" y="36" text-anchor="end" font-size="10" fill="${MUTE}">High</text>
    </g>`;

    s += "</svg>";
    return s;
  }

  const CAM = {
    overview: { x: 0, y: MAP_PAD_Y, w: MAP_W, h: MAP_H - MAP_PAD_Y * 2 },
    zoom: { x: 180, y: MAP_PAD_Y, w: 2520, h: MAP_H - MAP_PAD_Y * 2 },
    personas: { x: 0, y: MAP_PAD_Y, w: 1100, h: MAP_H - MAP_PAD_Y * 2 },
    stage: (i) => ({
      x: XS[i] - 320,
      y: MAP_PAD_Y,
      w: 780,
      h: MAP_H - MAP_PAD_Y * 2,
    }),
    firstStep: { x: XS[1] - 80, y: MAP_PAD_Y, w: 1320, h: MAP_H - MAP_PAD_Y * 2 },
    finale: { x: 0, y: MAP_PAD_Y, w: MAP_W, h: MAP_H - MAP_PAD_Y * 2 },
  };

  function frRevealForStep(step) {
    if (step.id === "overview") return 0.4;
    if (step.id === "zoom") return 1.1;
    if (step.id === "personas") return 1.3;
    if (step.id === "finale") return 6;
    if (step.id === "first-step") return 3.6;
    if (step.stage != null) return step.stage + 1.85;
    return 6;
  }

  function tourShot(step) {
    if (step.id === "overview") {
      return { box: CAM.overview, pad: 16, ms: 860, solo: false };
    }
    if (step.id === "zoom") {
      return {
        box: { x: 200, y: MAP_PAD_Y, w: 2520, h: MAP_H - MAP_PAD_Y * 2 },
        pad: 40,
        ms: 860,
        solo: false,
      };
    }
    if (step.id === "personas") {
      return { box: CAM.personas, pad: 52, ms: 860, solo: false };
    }
    if (step.id === "first-step") {
      return {
        box: CAM.firstStep,
        pad: 44,
        ms: 900,
        solo: true,
      };
    }
    if (step.id === "finale") {
      return { box: CAM.overview, pad: 16, ms: 960, solo: false };
    }
    if (step.stage != null) {
      return {
        box: CAM.stage(step.stage),
        pad: 48,
        ms: step.stage === 0 ? 860 : 760,
        solo: true,
      };
    }
    return { box: CAM.overview, pad: 40, ms: 860, solo: false };
  }

  const viewport = document.getElementById("viewport");
  const worldWrap = document.getElementById("world-wrap");
  worldWrap.style.width = `${MAP_W}px`;
  worldWrap.style.height = `${MAP_H}px`;

  const camera = window.JourneyCamera(
    viewport,
    worldWrap,
    { w: MAP_W, h: MAP_H },
    { left: 12, top: 12, right: 12, bottom: 12 }
  );

  let stepIndex = 0;
  let freeExplore = false;
  let frReveal = 0;
  let drag = null;

  function applyFrReveal(value) {
    frReveal = value;
    worldWrap.querySelectorAll(".fr-seg").forEach((el) => {
      const idx = +el.dataset.idx;
      const len = +el.dataset.len;
      const vis = Math.min(1, Math.max(0, value - idx));
      el.setAttribute("stroke-dasharray", `${len * vis} ${len}`);
    });
  }

  function renderMap() {
    worldWrap.innerHTML = buildMap();
    worldWrap.querySelectorAll(".node").forEach((n) => {
      n.addEventListener("click", (e) => {
        e.stopPropagation();
        focusStage(+n.dataset.stage);
      });
    });
    applyFrReveal(frReveal);
  }

  function highlightStepUi(step) {
    document.getElementById("step-title").textContent = step.title;
    const hintEl = document.getElementById("step-hint");
    if (step.hint) {
      hintEl.hidden = false;
      hintEl.textContent = step.hint;
    } else {
      hintEl.hidden = true;
      hintEl.textContent = "";
    }
    document.getElementById("progress").textContent = `${stepIndex + 1} / ${D.presentation.length}`;
    document.getElementById("btn-back").disabled = stepIndex === 0;
    document.getElementById("btn-next").disabled =
      stepIndex === D.presentation.length - 1;
    document.getElementById("free-tag").classList.toggle("show", freeExplore);
    worldWrap.querySelector(".first-step-mark")?.classList.toggle(
      "pulse",
      !!step.highlightFirstStep
    );
    const st =
      step.stage ?? (step.highlightFirstStep ? 2 : -1);
    worldWrap.querySelectorAll(".stage-dot").forEach((c, j) => {
      const on = st >= 0 && j === st;
      c.setAttribute("stroke-width", on ? "4" : "2.5");
      c.setAttribute("stroke", on ? INK : STROKE);
    });
  }

  function goStep(i, userNav) {
    stepIndex = Math.max(0, Math.min(D.presentation.length - 1, i));
    if (userNav) freeExplore = false;
    camera.stop();
    const step = D.presentation[stepIndex];
    const shot = tourShot(step);
    const frFrom = frReveal;
    const frTo = frRevealForStep(step);
    const { box, pad, ms, solo } = shot;
    camera.flyToBox(box, pad, ms, solo, (e) => {
      applyFrReveal(frFrom + (frTo - frFrom) * e);
    });
    applyFrReveal(frFrom);
    highlightStepUi(step);
  }

  function focusStage(stage) {
    freeExplore = true;
    goStep(3 + stage, false);
    freeExplore = true;
    document.getElementById("free-tag").classList.add("show");
    document.getElementById("step-hint").hidden = true;
  }

  document.getElementById("btn-back").addEventListener("click", () => goStep(stepIndex - 1, true));
  document.getElementById("btn-next").addEventListener("click", () => goStep(stepIndex + 1, true));
  document.getElementById("btn-start").addEventListener("click", () => goStep(0, true));

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      if (stepIndex < D.presentation.length - 1) goStep(stepIndex + 1, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (stepIndex > 0) goStep(stepIndex - 1, true);
    }
  });

  viewport.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      camera.stop();
      const r = viewport.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      const a = camera.getState();
      const zoom = Math.exp(
        -Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode === 1 ? 33 : 1))) * 0.002
      );
      const k = Math.max(0.04, Math.min(1.35, a.k * zoom));
      camera.setState({
        k,
        x: mx - (mx - a.x) * (k / a.k),
        y: my - (my - a.y) * (k / a.k),
      });
      freeExplore = true;
      document.getElementById("free-tag").classList.add("show");
    },
    { passive: false }
  );

  viewport.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".node")) return;
    camera.stop();
    const a = camera.getState();
    drag = { x: e.clientX, y: e.clientY, tx: a.x, ty: a.y };
    worldWrap.classList.add("dragging");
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
    worldWrap.classList.remove("dragging");
    try {
      viewport.releasePointerCapture(e.pointerId);
    } catch (_) {}
  }
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);
  window.addEventListener("resize", () => camera.resize());

  renderMap();
  const jumpStep = parseInt(new URLSearchParams(window.location.search).get("step"), 10);
  if (Number.isFinite(jumpStep) && jumpStep >= 1 && jumpStep <= D.presentation.length) {
    goStep(jumpStep - 1, false);
  } else {
    camera.flyToBox(tourShot(D.presentation[0]).box, 16, 0, false);
    applyFrReveal(0);
    highlightStepUi(D.presentation[0]);
  }
})();