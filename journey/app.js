(function () {
  const D = window.JOURNEY_DATA;
  const STROKE = "#470008";
  const INK = "#75080e";
  const MUTE = "#5b5e29";

  const MAP_W = 3280;
  const MAP_H = 1040;
  const XS = [300, 820, 1340, 1860, 2380];
  const X_LATE = [2720, 2940, 3160];
  const Y_PATH = 520;
  const Y_TL = 72;
  const ZC = { t: 250, b: 370 };
  const ZA = { t: 710, b: 830 };
  const TOK_X = 148;

  const V0 = {
    c: D.frustrationLine.complainantStart,
    a: D.frustrationLine.accusedStart,
  };
  const VEND = D.frustrationLine.endLevel;
  const END_X = XS[4] + 200;

  function ramp(v) {
    const t = Math.max(0, Math.min(1, v));
    if (t < 0.25) return mix("#d4d6b0", "#efe3a8", t / 0.25);
    if (t < 0.5) return mix("#efe3a8", "#f3d5b0", (t - 0.25) / 0.25);
    if (t < 0.75) return mix("#f3d5b0", "#e8c8c4", (t - 0.5) / 0.25);
    return mix("#e8c8c4", "#75080e", (t - 0.75) / 0.25);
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
    return zone.b - v * (zone.b - zone.t);
  }

  function lanePts(key) {
    const zone = key === "c" ? ZC : ZA;
    const vals = key === "c" ? D.complainant.frustration : D.accused.frustration;
    const pts = [[TOK_X, yLane(zone, V0[key])]];
    vals.forEach((v, i) => pts.push([XS[i], yLane(zone, v)]));
    pts.push([END_X, yLane(zone, VEND)]);
    return pts;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function frustrationPath(key) {
    const pts = lanePts(key);
    const vals = key === "c" ? D.complainant.frustration : D.accused.frustration;
    let segs = "";
    for (let i = 0; i < pts.length - 1; i++) {
      const v0 = i === 0 ? V0[key] : vals[i - 1];
      const v1 = i === 0 ? vals[0] : vals[i];
      const col = ramp((v0 + v1) / 2);
      const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segs += `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[i + 1][0]}" y2="${
        pts[i + 1][1]
      }" stroke="${col}" stroke-width="10" stroke-linecap="round" class="fr-seg fr-${key}" data-idx="${i}" data-len="${len}" stroke-dasharray="0 ${len}"/>`;
    }
    const slot = `<path d="M ${pts
      .map((p) => p.join(" "))
      .join(" L ")}" fill="none" stroke="${STROKE}" stroke-width="9" opacity="0.2"/>`;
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

  function quoteCard(x, y, w, h, q, who) {
    const dash = q.kind === "first-step" ? ' stroke-dasharray="5 3"' : "";
    return `<g class="quote" data-stage="">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fef0d5" stroke="${STROKE}" stroke-width="1.2" rx="6"${dash}/>
      <text x="${x + 10}" y="${y + 16}" class="label-sm" font-size="10" font-weight="700" fill="${MUTE}">${esc(
      who
    )}</text>
      <text x="${x + 10}" y="${y + 36}" font-size="12" font-style="italic" fill="${MUTE}">${esc(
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
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="7 5" rx="8" opacity="0.75"/>
      <text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="10" fill="${MUTE}">${esc(
      slot.label || "Illustration"
    )}</text>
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
    s += `<text x="${(XS[0] + XS[4]) / 2}" y="${Y_TL - 14}" text-anchor="middle" font-size="12" fill="${MUTE}">The part we zoom into</text>`;

    D.timeline.forEach((label, i) => {
      const x = i < 5 ? XS[i] : X_LATE[i - 5];
      const faint = i >= 5 ? ' class="faint"' : "";
      const fill = i < 5 ? INK : "#fef0d5";
      s += `<g${faint}><circle cx="${x}" cy="${Y_TL + 8}" r="5" fill="${fill}" stroke="${STROKE}" stroke-width="1.5"/>`;
      s += `<text x="${x}" y="${Y_TL + 32}" text-anchor="middle" font-size="11">${esc(
        label
      )}</text></g>`;
    });

    const xm = (XS[2] + XS[3]) / 2;
    s += `<g class="first-step-mark">
      <path d="M${xm} ${Y_TL + 42} l6 10 h-12 z" fill="${INK}"/>
      <text x="${xm}" y="${Y_TL + 64}" text-anchor="middle" font-size="11" font-weight="700">${esc(
      D.firstStep.label
    )}</text>
    </g>`;

    s += sticky(2850, 28, 130, ["Hearing dates keep moving"], 1.2);

    for (let i = 0; i < 4; i++) {
      s += `<line x1="${XS[i]}" y1="${Y_PATH}" x2="${XS[i + 1]}" y2="${Y_PATH}" stroke="${STROKE}" stroke-width="2" marker-end="url(#arr)"/>`;
    }
    s += `<line class="faint" x1="${XS[4]}" y1="${Y_PATH}" x2="${X_LATE[0]}" y2="${Y_PATH}" stroke="${STROKE}" stroke-width="1.5" stroke-dasharray="6 6" marker-end="url(#arr)"/>`;
    s += `<line class="faint" x1="${X_LATE[0]}" y1="${Y_PATH}" x2="${X_LATE[1]}" y2="${Y_PATH}" stroke="${STROKE}" stroke-width="1.5" stroke-dasharray="6 6" marker-end="url(#arr)"/>`;
    s += `<line class="faint" x1="${X_LATE[1]}" y1="${Y_PATH}" x2="${X_LATE[2]}" y2="${Y_PATH}" stroke="${STROKE}" stroke-width="1.5" stroke-dasharray="6 6" marker-end="url(#arr)"/>`;

    D.zoomStages.forEach((title, i) => {
      s += `<g class="node" data-stage="${i}">
        <circle class="stage-dot" cx="${XS[i]}" cy="${Y_PATH}" r="14" fill="#fef0d5" stroke="${STROKE}" stroke-width="2.5"/>
        <text x="${XS[i]}" y="${Y_PATH + 38}" text-anchor="middle" class="label-head" font-size="13">${esc(
        title
      )}</text>
        <text x="${XS[i]}" y="${Y_PATH + 56}" text-anchor="middle" class="label-sm" font-size="10">${esc(
        D.artefacts[i].main
      )}</text>
        <text x="${XS[i]}" y="${Y_PATH + 70}" text-anchor="middle" class="label-sm" font-size="10">${esc(
        D.artefacts[i].secondary
      )}</text>
      </g>`;
    });

    s += `<text x="118" y="${ZC.t - 24}" class="label-head" font-size="14">${esc(
      D.complainant.title
    )}</text>`;
    s += `<text x="118" y="${ZA.t - 24}" class="label-head" font-size="14">${esc(
      D.accused.title
    )}</text>`;

    s += `<image class="ink-illu" href="./${D.complainant.image}" x="52" y="${
      ZC.t + 10
    }" width="88" height="88" preserveAspectRatio="xMidYMid meet"/>`;
    s += `<image class="ink-illu" href="./${D.accused.image}" x="52" y="${
      ZA.t + 10
    }" width="88" height="88" preserveAspectRatio="xMidYMid meet"/>`;

    let chipsY = 398;
    D.complainant.allies.forEach((a) => {
      s += `<g><rect x="108" y="${chipsY}" width="${Math.min(
        148,
        10 + a.label.length * 6.5
      )}" height="22" rx="11" fill="#efe3a8" stroke="${STROKE}" stroke-width="1"/>
      <text x="118" y="${chipsY + 15}" font-size="10" font-weight="600">${esc(a.label)}</text></g>`;
      chipsY += 26;
    });

    chipsY = 858;
    D.accused.allies.forEach((a) => {
      s += `<g><rect x="108" y="${chipsY}" width="${Math.min(
        148,
        10 + a.label.length * 6.5
      )}" height="22" rx="11" fill="#e2d0d4" stroke="${STROKE}" stroke-width="1"/>
      <text x="118" y="${chipsY + 15}" font-size="10" font-weight="600">${esc(a.label)}</text></g>`;
      chipsY += 26;
    });

    let ny = 468;
    s += `<text x="${TOK_X}" y="${ny - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="${MUTE}">In the middle</text>`;
    D.neutral.forEach((n) => {
      const w = 10 + n.label.length * 6.2;
      s += `<g><rect x="${TOK_X - w / 2}" y="${ny}" width="${w}" height="22" rx="11" fill="#d4d6b0" stroke="${STROKE}" stroke-width="1"/>
      <text x="${TOK_X}" y="${ny + 15}" text-anchor="middle" font-size="10" font-weight="600">${esc(
        n.label
      )}</text></g>`;
      ny += 26;
    });

    s += frustrationPath("c");
    s += frustrationPath("a");

    D.complainant.actions.forEach((act, i) => {
      s += `<text x="${XS[i]}" y="${ZC.b + 36}" text-anchor="middle" font-size="11">${esc(
        act
      )}</text>`;
    });
    D.accused.actions.forEach((act, i) => {
      s += `<text x="${XS[i]}" y="${ZA.b + 36}" text-anchor="middle" font-size="11">${esc(
        act
      )}</text>`;
    });

    for (let i = 0; i < 5; i++) {
      s += illoSlot(i);
      s += quoteCard(
        XS[i] - 86,
        ZC.b + 48,
        172,
        52,
        D.complainant.quotes[i],
        D.complainant.title
      );
      s += quoteCard(
        XS[i] - 86,
        ZA.b + 48,
        172,
        52,
        D.accused.quotes[i],
        D.accused.title
      );
    }

    s += sticky(XS[2] - 50, 430, 100, D.stickies[0].lines, -2);
    s += sticky(XS[1] - 40, 640, 108, D.stickies[2].lines, -1.5);
    s += sticky(XS[4] - 60, 430, 120, D.stickies[1].lines, 2);

    s += `<g class="legend" transform="translate(2480, 900)">
      <text font-size="12" font-weight="700">Frustration</text>
      <rect x="0" y="12" width="140" height="8" fill="url(#leg)" stroke="${STROKE}" stroke-width="1"/>
      <text y="34" font-size="10" fill="${MUTE}">Calm</text>
      <text x="140" y="34" text-anchor="end" font-size="10" fill="${MUTE}">Very frustrated</text>
      <text y="52" font-size="10" fill="${MUTE}">Illustrative, not measured</text>
    </g>`;

    s += "</svg>";
    return s;
  }

  const CAM = {
    overview: { x: 0, y: 0, w: MAP_W, h: MAP_H },
    zoom: { x: 180, y: 0, w: 2400, h: MAP_H },
    personas: { x: 0, y: 180, w: 1100, h: 720 },
    stage: (i) => ({ x: XS[i] - 320, y: 120, w: 780, h: 860 }),
    firstStep: { x: XS[1] - 200, y: 80, w: 1200, h: 900 },
    finale: { x: 0, y: 0, w: MAP_W, h: MAP_H },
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
      return { box: CAM.overview, pad: 32, ms: 860, solo: false };
    }
    if (step.id === "zoom") {
      return { box: { x: 200, y: 0, w: 2520, h: MAP_H }, pad: 48, ms: 860, solo: false };
    }
    if (step.id === "personas") {
      return { box: CAM.personas, pad: 52, ms: 860, solo: false };
    }
    if (step.id === "first-step") {
      return {
        box: { x: XS[1] - 80, y: 40, w: 1320, h: 900 },
        pad: 44,
        ms: 900,
        solo: true,
      };
    }
    if (step.id === "finale") {
      return { box: CAM.overview, pad: 28, ms: 960, solo: false };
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
    document.getElementById("step-hint").textContent = step.hint || "";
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
    document.getElementById("step-hint").textContent =
      "Exploring freely. Next continues the guided path.";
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
  camera.flyToBox(tourShot(D.presentation[0]).box, 32, 0, false);
  applyFrReveal(0);
  highlightStepUi(D.presentation[0]);
})();